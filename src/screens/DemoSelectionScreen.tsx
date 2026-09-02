// SwasthyaVani — Demo Selection Screen
// Quick access to 3 predefined scenarios

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Colors } from '../theme/colors';
import { Typography, FontSize, FontWeight } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { useAppContext } from '../context/AppContext';
import { DEMO_SCENARIOS, DemoScenario } from '../demo/demoScenarios';

type Props = NativeStackScreenProps<RootStackParamList, 'DemoSelection'>;

const LEVEL_COLORS = {
  RED: Colors.triageRed,
  ORANGE: Colors.triageOrange,
  YELLOW: Colors.triageYellow,
  GREEN: Colors.triageGreen,
};

export default function DemoSelectionScreen({ navigation }: Props) {
  const { startNewConsultation, setSelectedLanguage } = useAppContext();

  const launchScenario = (scenario: DemoScenario) => {
    Alert.alert(
      `Launch ${scenario.title}`,
      `This will start a demo consultation:\n\nLanguage: ${scenario.language.toUpperCase()}\nAge: ${scenario.age}\nExpected result: ${scenario.expectedTriageLevel}\n\n"${scenario.initialTranscript}"`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start Demo',
          onPress: () => {
            setSelectedLanguage(scenario.language);
            startNewConsultation(
              scenario.age,
              scenario.language,
              scenario.chiefComplaint,
              scenario.gender
            );
            navigation.navigate('VoiceConversation');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Demo Scenarios</Text>
        <Text style={styles.headerSubtitle}>
          Predefined Tamil scenarios demonstrating the full pipeline
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.infoBanner}>
          <Text style={styles.infoText}>
            🔬 These scenarios use real PatientState → QuestionEngine → TriageEngine → SQLite.
            Nothing is bypassed.
          </Text>
        </View>

        {DEMO_SCENARIOS.map((scenario) => {
          const levelColor = LEVEL_COLORS[scenario.expectedTriageLevel];
          return (
            <TouchableOpacity
              key={scenario.id}
              style={[styles.scenarioCard, { borderTopColor: levelColor }]}
              onPress={() => launchScenario(scenario)}
              activeOpacity={0.85}
            >
              <View style={styles.scenarioHeader}>
                <Text style={styles.scenarioIcon}>{scenario.icon}</Text>
                <View style={styles.scenarioTitles}>
                  <Text style={styles.scenarioTitle}>{scenario.title}</Text>
                  <Text style={styles.scenarioDescription}>{scenario.description}</Text>
                </View>
                <View
                  style={[
                    styles.levelBadge,
                    { backgroundColor: levelColor + '15', borderColor: levelColor },
                  ]}
                >
                  <Text style={[styles.levelBadgeText, { color: levelColor }]}>
                    {scenario.expectedTriageLevel}
                  </Text>
                </View>
              </View>

              <View style={styles.transcriptBox}>
                <Text style={styles.transcriptLabel}>Input (Tamil):</Text>
                <Text style={styles.transcriptText}>
                  "{scenario.initialTranscript}"
                </Text>
              </View>

              <View style={styles.scenarioMeta}>
                <Text style={styles.metaText}>
                  Age {scenario.age} · {scenario.language.toUpperCase()} · {scenario.gender}
                </Text>
                <Text style={styles.startText}>Tap to start →</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={styles.customSection}>
          <Text style={styles.customTitle}>Or Start Custom Consultation</Text>
          <TouchableOpacity
            style={styles.customButton}
            onPress={() => navigation.navigate('PatientIntake')}
          >
            <Text style={styles.customButtonText}>🎙️ Custom Consultation</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 56,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  backText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.md,
  },
  headerTitle: { ...Typography.h2, color: Colors.textOnPrimary },
  headerSubtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  contentContainer: {
    padding: Spacing.xl,
    gap: Spacing.lg,
    paddingBottom: 40,
  },
  infoBanner: {
    backgroundColor: Colors.secondarySurface,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: Colors.secondary,
  },
  infoText: {
    fontSize: FontSize.sm,
    color: Colors.secondaryDark,
    lineHeight: 20,
  },
  scenarioCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
    borderTopWidth: 4,
    ...Shadow.md,
  },
  scenarioHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  scenarioIcon: { fontSize: 32 },
  scenarioTitles: { flex: 1, gap: 4 },
  scenarioTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  scenarioDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  levelBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
  },
  levelBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  transcriptBox: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: 4,
  },
  transcriptLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  transcriptText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  scenarioMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  metaText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  startText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  customSection: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.base,
  },
  customTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semiBold,
    color: Colors.textSecondary,
  },
  customButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing['2xl'],
    ...Shadow.md,
  },
  customButtonText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
});
