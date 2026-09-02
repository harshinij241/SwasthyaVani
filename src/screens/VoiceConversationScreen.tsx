// SwasthyaVani — Voice Conversation Screen
// THE MAIN SCREEN — Guided healthcare interview interface
// NOT a generic AI chatbot

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Animated,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Colors } from '../theme/colors';
import { Typography, FontSize, FontWeight } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { useAppContext } from '../context/AppContext';
import { PatientState, ConversationMessage } from '../brain/patientState';
import { processBrainInput, recordAnswer } from '../brain/brainController';
import { runTriageEngine } from '../triage/triageEngine';
import { generateDoctorSummary } from '../utils/doctorSummary';
import { saveFullConsultation } from '../database/sqlite';
import { getQuestionText } from '../brain/questionEngine';

type Props = NativeStackScreenProps<RootStackParamList, 'VoiceConversation'>;

type ConversationPhase =
  | 'initial' // Waiting for first input
  | 'transcribing' // Processing speech
  | 'confirming' // Showing transcription for confirmation
  | 'processing' // AI Brain processing
  | 'asking_followup' // Showing follow-up question
  | 'awaiting_answer' // Waiting for answer to follow-up
  | 'ready_for_triage'; // All info gathered

interface DisplayMessage {
  id: string;
  role: 'patient' | 'assistant' | 'system';
  text: string;
  isProcessing?: boolean;
  timestamp: string;
}

export default function VoiceConversationScreen({ navigation }: Props) {
  const {
    patientState,
    setPatientState,
    aiService,
    speechService,
    selectedLanguage,
    setTriageResult,
    setDoctorSummary,
    isDemoMode,
  } = useAppContext();

  const [phase, setPhase] = useState<ConversationPhase>('initial');
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [pendingTranscript, setPendingTranscript] = useState('');
  const [currentQuestionId, setCurrentQuestionId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [localState, setLocalState] = useState<PatientState | null>(patientState);

  const scrollViewRef = useRef<ScrollView>(null);
  const recordingAnim = useRef(new Animated.Value(1)).current;
  const processingAnim = useRef(new Animated.Value(0)).current;

  // Recording pulse animation
  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(recordingAnim, {
            toValue: 1.3,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(recordingAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      recordingAnim.setValue(1);
    }
  }, [isRecording]);

  // Scroll to bottom when messages update
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  // Show initial prompt
  useEffect(() => {
    if (localState) {
      const greeting = getGreeting(localState.language);
      addAssistantMessage(greeting);
    }
  }, []);

  const addMessage = useCallback((msg: Omit<DisplayMessage, 'id' | 'timestamp'>) => {
    const newMsg: DisplayMessage = {
      ...msg,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMsg]);
    return newMsg;
  }, []);

  const addPatientMessage = useCallback((text: string) => {
    addMessage({ role: 'patient', text });
  }, [addMessage]);

  const addAssistantMessage = useCallback((text: string) => {
    addMessage({ role: 'assistant', text });
  }, [addMessage]);

  const handleMicPress = async () => {
    if (isRecording) {
      // Stop recording
      setIsRecording(false);
      setPhase('transcribing');
      try {
        const transcript = await speechService.stopRecording();
        setPendingTranscript(transcript);
        setPhase('confirming');
      } catch (error) {
        setPhase('initial');
        Alert.alert('Recording Error', 'Failed to process recording.');
      }
    } else {
      // Start recording
      setIsRecording(true);
      await speechService.startRecording();
    }
  };

  const handleSendText = () => {
    const text = inputText.trim();
    if (!text) return;
    setInputText('');

    if (phase === 'asking_followup' || phase === 'awaiting_answer') {
      handleFollowupAnswer(text);
    } else {
      // Initial input or continuation
      setPendingTranscript(text);
      setPhase('confirming');
    }
  };

  const handleConfirmTranscript = async () => {
    const transcript = pendingTranscript;
    addPatientMessage(transcript);
    setPhase('processing');

    if (!localState) return;

    try {
      // Show processing indicator
      const processingMsg = addMessage({
        role: 'assistant',
        text: 'Processing...',
        isProcessing: true,
      });

      const result = await processBrainInput(
        transcript,
        localState,
        aiService,
        localState.language
      );

      // Remove processing message
      setMessages((prev) => prev.filter((m) => m.id !== processingMsg.id));

      const newState = result.updatedState;
      setLocalState(newState);
      setPatientState(newState);

      if (result.readyForTriage) {
        setPhase('ready_for_triage');
        addAssistantMessage(
          getReadyForTriageMessage(localState.language)
        );
      } else if (result.nextQuestion) {
        setCurrentQuestionId(result.nextQuestion.id);
        setPhase('asking_followup');
        addAssistantMessage(result.nextQuestion.text);
      } else {
        setPhase('ready_for_triage');
        addAssistantMessage(getReadyForTriageMessage(localState.language));
      }
    } catch (error) {
      setPhase('initial');
      addAssistantMessage(
        'I encountered an error. Please try again or type your symptoms.'
      );
    }
  };

  const handleFollowupAnswer = async (answer: string) => {
    if (!localState || !currentQuestionId) return;

    addPatientMessage(answer);
    setPhase('processing');

    // Record the answer in patient state
    const stateWithAnswer = recordAnswer(localState, currentQuestionId, answer);
    setLocalState(stateWithAnswer);
    setPatientState(stateWithAnswer);

    // Process the answer through the brain
    const processingMsg = addMessage({
      role: 'assistant',
      text: 'Processing...',
      isProcessing: true,
    });

    try {
      const result = await processBrainInput(
        answer,
        stateWithAnswer,
        aiService,
        stateWithAnswer.language
      );

      setMessages((prev) => prev.filter((m) => m.id !== processingMsg.id));

      const newState = result.updatedState;
      setLocalState(newState);
      setPatientState(newState);

      if (result.readyForTriage || !result.nextQuestion) {
        setPhase('ready_for_triage');
        addAssistantMessage(getReadyForTriageMessage(newState.language));
      } else {
        setCurrentQuestionId(result.nextQuestion.id);
        setPhase('asking_followup');
        addAssistantMessage(result.nextQuestion.text);
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== processingMsg.id));
      setPhase('asking_followup');
    }
  };

  const handleRunTriage = async () => {
    if (!localState) return;
    setPhase('processing');

    const triage = runTriageEngine(localState);
    const finalState = {
      ...localState,
      triageLevel: triage.level,
      triageReasons: triage.reasons,
      triggeredRules: triage.triggeredRules,
      triageRecommendation: triage.recommendation,
      status: 'completed' as const,
    };

    const summary = generateDoctorSummary(finalState, triage);

    // Save to SQLite
    try {
      await saveFullConsultation(finalState, triage);
    } catch (err) {
      console.warn('SQLite save failed (continuing):', err);
    }

    setTriageResult(triage);
    setDoctorSummary(summary);
    setLocalState(finalState);
    setPatientState(finalState);

    navigation.navigate('TriageResult');
  };

  const handleEditTranscript = () => {
    setInputText(pendingTranscript);
    setPhase('initial');
  };

  const handleSpeakAgain = () => {
    setPendingTranscript('');
    setPhase('initial');
  };

  const handleDemoInput = (scenario: number) => {
    const DEMO_TRANSCRIPTS = [
      'நேற்று முதல் காய்ச்சல் இருக்கு. மூச்சு விட கஷ்டமா இருக்கு.',
      'எனக்கு fever இருக்கு. உடம்பு சோர்வா இருக்கு. தலைவலியும் இருக்கு.',
      'கொஞ்சம் இருமல் இருக்கு. மூக்கு ஒழுகுது.',
    ];
    const transcript = DEMO_TRANSCRIPTS[scenario] || DEMO_TRANSCRIPTS[0];
    setPendingTranscript(transcript);
    setPhase('confirming');
  };

  const renderPhaseUI = () => {
    switch (phase) {
      case 'initial':
        return (
          <View style={styles.inputArea}>
            {/* Demo quick input */}
            {isDemoMode && messages.length <= 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.demoChips}>
                {['Fever + Breathing', 'Fever + Fatigue', 'Mild Cough'].map((label, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.demoChip}
                    onPress={() => handleDemoInput(i)}
                  >
                    <Text style={styles.demoChipText}>Try: {label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <View style={styles.textInputRow}>
              <TextInput
                style={styles.messageInput}
                value={inputText}
                onChangeText={setInputText}
                placeholder={getPlaceholder(selectedLanguage)}
                placeholderTextColor={Colors.textTertiary}
                multiline
                maxLength={500}
                returnKeyType="send"
                onSubmitEditing={handleSendText}
              />
              <TouchableOpacity
                style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
                onPress={handleSendText}
                disabled={!inputText.trim()}
              >
                <Text style={styles.sendButtonText}>→</Text>
              </TouchableOpacity>
            </View>

            {/* Mic Button */}
            <TouchableOpacity
              style={styles.micButton}
              onLongPress={handleMicPress}
              onPressOut={() => { if (isRecording) handleMicPress(); }}
              activeOpacity={0.8}
            >
              <Text style={styles.micIcon}>🎙️</Text>
              <Text style={styles.micLabel}>Hold to speak</Text>
            </TouchableOpacity>
          </View>
        );

      case 'transcribing':
        return (
          <View style={styles.processingArea}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.processingText}>Transcribing speech...</Text>
          </View>
        );

      case 'confirming':
        return (
          <View style={styles.confirmArea}>
            <Text style={styles.confirmLabel}>You said:</Text>
            <View style={styles.confirmTextBox}>
              <Text style={styles.confirmText}>{pendingTranscript}</Text>
            </View>
            <Text style={styles.confirmQuestion}>Is this correct?</Text>
            <View style={styles.confirmButtons}>
              <TouchableOpacity
                style={styles.confirmYesButton}
                onPress={handleConfirmTranscript}
              >
                <Text style={styles.confirmYesText}>✓ Yes, continue</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmEditButton}
                onPress={handleEditTranscript}
              >
                <Text style={styles.confirmEditText}>✎ Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmRetryButton}
                onPress={handleSpeakAgain}
              >
                <Text style={styles.confirmRetryText}>🎙 Speak again</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'processing':
        return (
          <View style={styles.processingArea}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.processingText}>AI Brain is analyzing...</Text>
            <Text style={styles.processingSubtext}>
              Extracting symptoms · Identifying concerns
            </Text>
          </View>
        );

      case 'asking_followup':
      case 'awaiting_answer':
        return (
          <View style={styles.answerArea}>
            <View style={styles.answerButtons}>
              <TouchableOpacity
                style={styles.answerYesButton}
                onPress={() => handleFollowupAnswer('Yes (ஆம்)')}
              >
                <Text style={styles.answerYesText}>✓ Yes</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.answerNoButton}
                onPress={() => handleFollowupAnswer('No (இல்லை)')}
              >
                <Text style={styles.answerNoText}>✗ No</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.textInputRow}>
              <TextInput
                style={styles.messageInput}
                value={inputText}
                onChangeText={setInputText}
                placeholder="Or type your answer..."
                placeholderTextColor={Colors.textTertiary}
                returnKeyType="send"
                onSubmitEditing={handleSendText}
              />
              <TouchableOpacity
                style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
                onPress={handleSendText}
                disabled={!inputText.trim()}
              >
                <Text style={styles.sendButtonText}>→</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'ready_for_triage':
        return (
          <View style={styles.triageReadyArea}>
            <Text style={styles.triageReadyText}>
              I have gathered enough information to assess your situation.
            </Text>
            <TouchableOpacity
              style={styles.triageButton}
              onPress={handleRunTriage}
              activeOpacity={0.85}
            >
              <Text style={styles.triageButtonText}>View Triage Result →</Text>
            </TouchableOpacity>
          </View>
        );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => {
            Alert.alert('End Consultation', 'End this consultation?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'End', style: 'destructive', onPress: () => navigation.navigate('Home') },
            ]);
          }}>
            <Text style={styles.headerBack}>✕</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>SwasthyaVani</Text>
            <Text style={styles.headerSubtitle}>
              {localState?.language === 'ta' ? 'Tamil' : localState?.language === 'hi' ? 'Hindi' : 'English'} · Age {localState?.age ?? '?'}
            </Text>
          </View>
          <View style={styles.headerStepInfo}>
            <Text style={styles.stepText}>
              Q {localState?.questionsAsked.length ?? 0}
            </Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(
                  ((localState?.questionsAsked.length ?? 0) / 4) * 100,
                  phase === 'ready_for_triage' ? 100 : 90
                )}%`,
              },
            ]}
          />
        </View>
      </View>

      {/* Conversation */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.conversation}
        contentContainerStyle={styles.conversationContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {/* Detected symptoms chips */}
        {localState && localState.symptoms.length > 0 && (
          <View style={styles.symptomsDetected}>
            <Text style={styles.symptomsLabel}>Symptoms detected:</Text>
            <View style={styles.symptomsChips}>
              {localState.symptoms.map((s) => (
                <View key={s.name} style={styles.symptomChip}>
                  <Text style={styles.symptomChipText}>
                    {s.name.replace(/_/g, ' ')}
                    {s.severity ? ` · ${s.severity}` : ''}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Red flags warning */}
        {localState && localState.redFlags.length > 0 && (
          <View style={styles.redFlagAlert}>
            <Text style={styles.redFlagText}>
              ⚠️ Concern detected: {localState.redFlags.join(', ').replace(/_/g, ' ')}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Input Area */}
      <View style={styles.inputWrapper}>
        {renderPhaseUI()}
      </View>
    </KeyboardAvoidingView>
  );
}

function MessageBubble({ message }: { message: DisplayMessage }) {
  const isPatient = message.role === 'patient';
  const isProcessing = message.isProcessing;

  return (
    <View
      style={[
        styles.messageBubbleWrapper,
        isPatient ? styles.messageRight : styles.messageLeft,
      ]}
    >
      {!isPatient && (
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>🏥</Text>
        </View>
      )}
      <View
        style={[
          styles.messageBubble,
          isPatient ? styles.patientBubble : styles.assistantBubble,
        ]}
      >
        {isProcessing ? (
          <View style={styles.typingIndicator}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.typingText}>{message.text}</Text>
          </View>
        ) : (
          <Text
            style={[
              styles.messageText,
              isPatient ? styles.patientText : styles.assistantText,
            ]}
          >
            {message.text}
          </Text>
        )}
      </View>
    </View>
  );
}

function getGreeting(language: string): string {
  if (language === 'ta') {
    return 'வணக்கம்! நான் SwasthyaVani. உங்கள் உடல் நலம் பற்றி கொஞ்சம் கேட்கலாமா? உங்களுக்கு என்ன பிரச்சனை இருக்கிறது என்று சொல்லுங்கள்.\n\n(Hello! I\'m SwasthyaVani. Tell me what health problem you\'re experiencing.)';
  }
  if (language === 'hi') {
    return 'नमस्ते! मैं SwasthyaVani हूं। आपकी स्वास्थ्य समस्या के बारे में बताइए।\n\n(Hello! I\'m SwasthyaVani. Please tell me about your health problem.)';
  }
  return 'Hello! I\'m SwasthyaVani, your health triage assistant. Please tell me what health problems or symptoms you\'re experiencing today.';
}

function getReadyForTriageMessage(language: string): string {
  if (language === 'ta') {
    return 'நன்றி. உங்கள் அறிகுறிகளை நான் பதிவு செய்துவிட்டேன். இப்போது முன்னுரிமை மதிப்பீடு செய்கிறேன்.\n\n(Thank you. I\'ve recorded your symptoms. Now generating your triage assessment.)';
  }
  return 'Thank you. I\'ve gathered the information I need. Tap below to see your triage assessment.';
}

function getPlaceholder(language: string): string {
  if (language === 'ta') {
    return 'உங்கள் அறிகுறிகளை தமிழில் தட்டச்சு செய்யுங்கள்...';
  }
  if (language === 'hi') {
    return 'अपने लक्षण हिंदी में टाइप करें...';
  }
  return 'Type your symptoms here...';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 48,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  headerBack: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.8)',
    width: 36,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
  headerSubtitle: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 1,
  },
  headerStepInfo: {
    width: 36,
    alignItems: 'flex-end',
  },
  stepText: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: FontWeight.semiBold,
  },
  progressBar: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 2,
  },
  conversation: { flex: 1 },
  conversationContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  messageBubbleWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    marginVertical: 2,
  },
  messageLeft: { justifyContent: 'flex-start' },
  messageRight: { justifyContent: 'flex-end' },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: { fontSize: 16 },
  messageBubble: {
    maxWidth: '78%',
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    ...Shadow.sm,
  },
  patientBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  messageText: {
    fontSize: FontSize.base,
    lineHeight: 22,
  },
  patientText: {
    color: Colors.textOnPrimary,
  },
  assistantText: {
    color: Colors.textPrimary,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  typingText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  symptomsDetected: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  symptomsLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: Colors.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  symptomsChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  symptomChip: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  symptomChipText: {
    fontSize: FontSize.xs,
    color: Colors.textOnPrimary,
    fontWeight: FontWeight.medium,
    textTransform: 'capitalize',
  },
  redFlagAlert: {
    backgroundColor: Colors.triageRedBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.triageRed,
  },
  redFlagText: {
    fontSize: FontSize.sm,
    color: Colors.triageRed,
    fontWeight: FontWeight.semiBold,
    textTransform: 'capitalize',
  },
  inputWrapper: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    ...Shadow.sm,
  },
  inputArea: {
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  demoChips: {
    marginBottom: Spacing.xs,
  },
  demoChip: {
    backgroundColor: Colors.secondarySurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.secondary + '40',
  },
  demoChipText: {
    fontSize: FontSize.xs,
    color: Colors.secondaryDark,
    fontWeight: FontWeight.medium,
  },
  textInputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-end',
  },
  messageInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    borderWidth: 1.5,
    borderColor: Colors.border,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  sendButtonDisabled: {
    backgroundColor: Colors.disabled,
  },
  sendButtonText: {
    fontSize: 22,
    color: Colors.textOnPrimary,
    fontWeight: FontWeight.bold,
  },
  micButton: {
    alignItems: 'center',
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    gap: Spacing.xs,
  },
  micIcon: { fontSize: 28 },
  micLabel: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.semiBold,
  },
  processingArea: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  processingText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  processingSubtext: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  confirmArea: {
    padding: Spacing.base,
    gap: Spacing.md,
  },
  confirmLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  confirmTextBox: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  confirmText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    lineHeight: 24,
  },
  confirmQuestion: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  confirmButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  confirmYesButton: {
    flex: 2,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadow.sm,
  },
  confirmYesText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
  confirmEditButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  confirmEditText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textSecondary,
  },
  confirmRetryButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  confirmRetryText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textSecondary,
  },
  answerArea: {
    padding: Spacing.base,
    gap: Spacing.md,
  },
  answerButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  answerYesButton: {
    flex: 1,
    backgroundColor: Colors.triageGreen,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    ...Shadow.sm,
  },
  answerYesText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
  answerNoButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  answerNoText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textSecondary,
  },
  triageReadyArea: {
    padding: Spacing.base,
    gap: Spacing.md,
    alignItems: 'center',
  },
  triageReadyText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  triageButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    ...Shadow.md,
  },
  triageButtonText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
});
