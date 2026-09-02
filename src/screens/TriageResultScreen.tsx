// SwasthyaVani — Triage Result Screen
// Shows RED/ORANGE/YELLOW/GREEN result clearly

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Colors } from '../theme/colors';
import { Typography, FontSize, FontWeight } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { useAppContext } from '../context/AppContext';

type Props = NativeStackScreenProps<RootStackParamList, 'TriageResult'>;

const LEVEL_CONFIG = {
  RED: {
    bg: Colors.triageRedBg,
    border: Colors.triageRed,
    color: Colors.triageRed,
    bgDark: Colors.triageRed,
    emoji: '🔴',
    urgencyText: 'EMERGENCY',
    actionIcon: '🚨',
  },
  ORANGE: {
    bg: Colors.triageOrangeBg,
    border: Colors.triageOrange,
    color: Colors.triageOrange,
    bgDark: Colors.triageOrange,
    emoji: '🟠',
    urgencyText: 'URGENT',
    actionIcon: '🏥',
  },
  YELLOW: {
    bg: Colors.triageYellowBg,
    border: Colors.triageYellow,
    color: Colors.triageYellow,
    bgDark: Colors.triageYellow,
    emoji: '🟡',
    urgencyText: 'MODERATE',
    actionIcon: '👨‍⚕️',
  },
  GREEN: {
    bg: Colors.triageGreenBg,
    border: Colors.triageGreen,
    color: Colors.triageGreen,
    bgDark: Colors.triageGreen,
    emoji: '🟢',
    urgencyText: 'ROUTINE',
    actionIcon: '🏠',
  },
};

export default function TriageResultScreen({ navigation }: Props) {
  const { triageResult, patientState } = useAppContext();

  if (!triageResult || !patientState) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No triage result available.</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Text style={styles.errorLink}>Return Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const config = LEVEL_CONFIG[triageResult.level];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={config.bgDark} />

      {/* Triage Level Hero */}
      <View style={[styles.hero, { backgroundColor: config.bgDark }]}>
        <Text style={styles.heroEmoji}>{config.emoji}</Text>
        <Text style={styles.heroUrgency}>{config.urgencyText}</Text>
        <Text style={styles.heroTitle}>{triageResult.title}</Text>
        <Text style={styles.heroSubtitle}>{triageResult.subtitle}</Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Recommendation */}
        <View style={[styles.recommendationCard, { borderColor: config.border, borderLeftColor: config.color }]}>
          <Text style={styles.recommendationIcon}>{config.actionIcon}</Text>
          <View style={styles.recommendationContent}>
            <Text style={[styles.recommendationLabel, { color: config.color }]}>
              Recommended Action
            </Text>
            <Text style={styles.recommendationText}>{triageResult.recommendation}</Text>
          </View>
        </View>

        {/* EMERGENCY NOTE */}
        {triageResult.level === 'RED' && (
          <View style={styles.emergencyNote}>
            <Text style={styles.emergencyNoteTitle}>📞 Emergency: Call 108</Text>
            <Text style={styles.emergencyNoteText}>
              If you cannot reach a hospital, call 108 (National Emergency Ambulance) immediately.
            </Text>
          </View>
        )}

        {/* Detected Symptoms */}
        {patientState.symptoms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Symptoms Reported</Text>
            <View style={styles.symptomsGrid}>
              {patientState.symptoms.map((s) => (
                <View key={s.name} style={[styles.symptomTag, { borderColor: config.border }]}>
                  <Text style={[styles.symptomTagText, { color: config.color }]}>
                    {s.name.replace(/_/g, ' ')}
                    {s.severity ? ` · ${s.severity}` : ''}
                    {s.duration ? ` · ${s.duration}` : ''}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Red Flags */}
        {patientState.redFlags.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚠️ Concern Indicators</Text>
            {patientState.redFlags.map((flag) => (
              <View key={flag} style={styles.redFlagItem}>
                <Text style={styles.redFlagDot}>●</Text>
                <Text style={styles.redFlagItemText}>
                  {flag.replace(/_/g, ' ')}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Reasons for triage */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why This Result?</Text>
          {triageResult.reasons.map((reason, i) => (
            <View key={i} style={styles.reasonItem}>
              <Text style={[styles.reasonBullet, { color: config.color }]}>→</Text>
              <Text style={styles.reasonText}>{reason}</Text>
            </View>
          ))}
        </View>

        {/* Rules triggered */}
        <View style={styles.rulesBox}>
          <Text style={styles.rulesLabel}>Rules triggered:</Text>
          <Text style={styles.rulesText}>
            {triageResult.triggeredRules.join(', ') || 'None'}
          </Text>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            ⚠️ SwasthyaVani provides preliminary triage assistance only. This does
            NOT constitute a medical diagnosis. Please consult a qualified
            healthcare professional.
          </Text>
        </View>

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.primaryAction, { backgroundColor: config.bgDark }]}
            onPress={() => navigation.navigate('DoctorSummary')}
          >
            <Text style={styles.primaryActionText}>📄 View Doctor Summary</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryAction}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.secondaryActionText}>Return to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  hero: {
    paddingTop: 56,
    paddingBottom: Spacing['2xl'],
    alignItems: 'center',
    gap: Spacing.sm,
  },
  heroEmoji: { fontSize: 64, marginBottom: Spacing.sm },
  heroUrgency: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.extraBold,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  heroTitle: {
    ...Typography.h1,
    color: Colors.textOnPrimary,
  },
  heroSubtitle: {
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },
  content: { flex: 1 },
  contentContainer: {
    padding: Spacing.xl,
    gap: Spacing.lg,
    paddingBottom: 40,
  },
  recommendationCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.base,
    borderWidth: 1.5,
    borderLeftWidth: 4,
    ...Shadow.md,
  },
  recommendationIcon: { fontSize: 28, marginTop: 2 },
  recommendationContent: { flex: 1, gap: 6 },
  recommendationLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.extraBold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  recommendationText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  emergencyNote: {
    backgroundColor: Colors.triageRedBg,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.triageRed,
    gap: Spacing.sm,
  },
  emergencyNoteTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.triageRed,
  },
  emergencyNoteText: {
    fontSize: FontSize.sm,
    color: Colors.triageRed,
    lineHeight: 20,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadow.sm,
  },
  sectionTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  symptomsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  symptomTag: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    backgroundColor: Colors.background,
  },
  symptomTagText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    textTransform: 'capitalize',
  },
  redFlagItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  redFlagDot: {
    color: Colors.triageRed,
    fontSize: 14,
    marginTop: 2,
  },
  redFlagItemText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    flex: 1,
    textTransform: 'capitalize',
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  reasonBullet: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    marginTop: 2,
  },
  reasonText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
  rulesBox: {
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: 4,
  },
  rulesLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  rulesText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'monospace',
  },
  disclaimer: {
    backgroundColor: '#FFF8E1',
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: Colors.warning,
  },
  disclaimerText: {
    fontSize: FontSize.sm,
    color: '#6B4C00',
    lineHeight: 20,
  },
  actions: {
    gap: Spacing.md,
  },
  primaryAction: {
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    ...Shadow.md,
  },
  primaryActionText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
  secondaryAction: {
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.base,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  secondaryActionText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  errorText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 100,
  },
  errorLink: {
    fontSize: FontSize.base,
    color: Colors.primary,
    textAlign: 'center',
    marginTop: 20,
    fontWeight: FontWeight.semiBold,
  },
});
