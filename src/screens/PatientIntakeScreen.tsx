// SwasthyaVani — Patient Intake Screen
// Collects: age, optional gender, chief complaint, language

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Colors } from '../theme/colors';
import { Typography, FontSize, FontWeight } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { useAppContext } from '../context/AppContext';
import { PatientState } from '../brain/patientState';

type Props = NativeStackScreenProps<RootStackParamList, 'PatientIntake'>;

const GENDER_OPTIONS: Array<{
  value: PatientState['gender'];
  label: string;
  icon: string;
}> = [
  { value: 'male', label: 'Male', icon: '♂' },
  { value: 'female', label: 'Female', icon: '♀' },
  { value: 'other', label: 'Other', icon: '⊕' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say', icon: '—' },
];

export default function PatientIntakeScreen({ navigation }: Props) {
  const { selectedLanguage, startNewConsultation } = useAppContext();
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<PatientState['gender']>(undefined);
  const [chiefComplaint, setChiefComplaint] = useState('');

  const handleContinue = () => {
    const ageNum = parseInt(age, 10);
    if (!age || isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      Alert.alert('Age Required', 'Please enter a valid age (1–120).');
      return;
    }

    startNewConsultation(ageNum, selectedLanguage, chiefComplaint, gender);
    navigation.navigate('VoiceConversation');
  };

  const isValid = age && parseInt(age, 10) > 0 && parseInt(age, 10) <= 120;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Patient Information</Text>
        <Text style={styles.headerSubtitle}>
          We need just a few details before we begin
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Age Input */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Age *</Text>
          <Text style={styles.fieldHint}>Patient's age in years</Text>
          <TextInput
            style={styles.textInput}
            value={age}
            onChangeText={setAge}
            keyboardType="numeric"
            maxLength={3}
            placeholder="Enter age"
            placeholderTextColor={Colors.textTertiary}
            returnKeyType="next"
          />
        </View>

        {/* Gender (Optional) */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Gender (Optional)</Text>
          <View style={styles.genderGrid}>
            {GENDER_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.genderOption,
                  gender === opt.value && styles.genderOptionSelected,
                ]}
                onPress={() =>
                  setGender(gender === opt.value ? undefined : opt.value)
                }
                activeOpacity={0.7}
              >
                <Text style={styles.genderIcon}>{opt.icon}</Text>
                <Text
                  style={[
                    styles.genderLabel,
                    gender === opt.value && styles.genderLabelSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Chief Complaint (Optional) */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>
            Main Problem (Optional)
          </Text>
          <Text style={styles.fieldHint}>
            You can also describe symptoms by voice on the next screen
          </Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={chiefComplaint}
            onChangeText={setChiefComplaint}
            multiline
            numberOfLines={3}
            placeholder="E.g., fever, stomach pain, difficulty breathing..."
            placeholderTextColor={Colors.textTertiary}
            textAlignVertical="top"
          />
        </View>

        {/* Language note */}
        <View style={styles.languageNote}>
          <Text style={styles.languageNoteText}>
            🌐 Consultation language:{' '}
            <Text style={styles.languageNoteHighlight}>
              {selectedLanguage === 'ta'
                ? 'Tamil (தமிழ்)'
                : selectedLanguage === 'hi'
                ? 'Hindi (हिंदी)'
                : 'English'}
            </Text>
          </Text>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.continueButton, !isValid && styles.continueButtonDisabled]}
          onPress={handleContinue}
          activeOpacity={0.85}
          disabled={!isValid}
        >
          <Text style={styles.continueButtonText}>
            Start Consultation 🎙️
          </Text>
        </TouchableOpacity>

        {/* Privacy note */}
        <Text style={styles.privacyNote}>
          🔒 All data is stored locally on your device. Nothing is uploaded without your permission.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 56,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  backButton: {
    marginBottom: Spacing.base,
  },
  backButtonText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
  },
  headerTitle: {
    ...Typography.h2,
    color: Colors.textOnPrimary,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.75)',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.xl,
    gap: Spacing.xl,
    paddingBottom: 40,
  },
  fieldGroup: {
    gap: Spacing.sm,
  },
  fieldLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  fieldHint: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: -4,
  },
  textInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    borderWidth: 1.5,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  textArea: {
    minHeight: 90,
    paddingTop: Spacing.md,
  },
  genderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  genderOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  genderIcon: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  genderLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  genderLabelSelected: {
    color: Colors.primary,
  },
  languageNote: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  languageNoteText: {
    fontSize: FontSize.sm,
    color: Colors.primaryDark,
  },
  languageNoteHighlight: {
    fontWeight: FontWeight.semiBold,
  },
  continueButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  continueButtonDisabled: {
    backgroundColor: Colors.disabled,
    ...Shadow.sm,
  },
  continueButtonText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
  privacyNote: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
