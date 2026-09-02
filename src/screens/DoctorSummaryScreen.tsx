// SwasthyaVani — Doctor Summary Screen
// Professional clinical intake summary for the treating physician

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Share,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Colors } from '../theme/colors';
import { Typography, FontSize, FontWeight } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { useAppContext } from '../context/AppContext';

type Props = NativeStackScreenProps<RootStackParamList, 'DoctorSummary'>;

const TRIAGE_COLORS: Record<string, string> = {
  RED: Colors.triageRed,
  ORANGE: Colors.triageOrange,
  YELLOW: Colors.triageYellow,
  GREEN: Colors.triageGreen,
};

export default function DoctorSummaryScreen({ navigation }: Props) {
  const { doctorSummary, triageResult } = useAppContext();

  if (!doctorSummary) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.emptyText}>No summary available.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.emptyLink}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const triageColor = TRIAGE_COLORS[doctorSummary.triageLevel] ?? Colors.primary;

  const handleShare = async () => {
    try {
      await Share.share({
        title: `SwasthyaVani Clinical Summary — ${doctorSummary.consultationId}`,
        message: doctorSummary.formattedText,
      });
    } catch {
      Alert.alert('Share failed', 'Unable to share the summary.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Doctor Summary</Text>
        <Text style={styles.headerSubtitle}>Clinical Intake Summary</Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header card */}
        <View style={styles.summaryHeader}>
          <View style={styles.summaryHeaderTop}>
            <Text style={styles.consultationId}>
              ID: {doctorSummary.consultationId.substring(0, 8).toUpperCase()}
            </Text>
            <View
              style={[
                styles.triageLevelBadge,
                { backgroundColor: triageColor + '15', borderColor: triageColor },
              ]}
            >
              <Text style={[styles.triageLevelText, { color: triageColor }]}>
                {doctorSummary.triageLevel} — {doctorSummary.triageTitle}
              </Text>
            </View>
          </View>
          <Text style={styles.generatedAt}>
            Generated: {formatDateTime(doctorSummary.generatedAt)}
          </Text>
        </View>

        {/* Patient Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patient Information</Text>
          <InfoRow label="Language" value={doctorSummary.patientLanguage} />
          <InfoRow label="Age" value={doctorSummary.age?.toString() ?? 'Not provided'} />
          {doctorSummary.gender && (
            <InfoRow label="Gender" value={capitalize(doctorSummary.gender)} />
          )}
        </View>

        {/* Chief Complaint */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chief Complaint</Text>
          <Text style={styles.chiefComplaint}>{doctorSummary.chiefComplaint || 'Not specified'}</Text>
        </View>

        {/* Original Statement */}
        {doctorSummary.originalStatement && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Original Patient Statement</Text>
            <View style={styles.quoteBox}>
              <Text style={styles.quoteText}>
                "{doctorSummary.originalStatement}"
              </Text>
              <Text style={styles.quoteLanguage}>— in {doctorSummary.patientLanguage}</Text>
            </View>
          </View>
        )}

        {/* Clinical Interpretation */}
        {doctorSummary.englishInterpretation && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Clinical Interpretation</Text>
            <Text style={styles.interpretationText}>{doctorSummary.englishInterpretation}</Text>
          </View>
        )}

        {/* Symptoms */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Symptoms Reported</Text>
          <View style={styles.infoGrid}>
            <InfoRow label="Duration" value={doctorSummary.duration} />
            <InfoRow label="Severity" value={doctorSummary.severity} />
          </View>
          {doctorSummary.symptoms.length > 0 ? (
            <View style={styles.symptomTable}>
              <View style={styles.symptomTableHeader}>
                <Text style={[styles.symptomTableCell, styles.symptomTableHead, { flex: 2 }]}>Symptom</Text>
                <Text style={[styles.symptomTableCell, styles.symptomTableHead]}>Duration</Text>
                <Text style={[styles.symptomTableCell, styles.symptomTableHead]}>Severity</Text>
              </View>
              {doctorSummary.symptoms.map((s, i) => (
                <View key={i} style={[styles.symptomTableRow, i % 2 === 0 && styles.symptomTableRowAlt]}>
                  <Text style={[styles.symptomTableCell, { flex: 2 }]}>{s.name}</Text>
                  <Text style={styles.symptomTableCell}>{s.duration ?? '—'}</Text>
                  <Text style={styles.symptomTableCell}>{s.severity ?? '—'}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyNote}>No specific symptoms recorded.</Text>
          )}
        </View>

        {/* Red Flags */}
        {doctorSummary.redFlags.length > 0 && (
          <View style={[styles.section, styles.redFlagSection]}>
            <Text style={[styles.sectionTitle, { color: Colors.triageRed }]}>
              ⚠️ Red Flag Indicators
            </Text>
            {doctorSummary.redFlags.map((flag, i) => (
              <View key={i} style={styles.redFlagItem}>
                <View style={styles.redFlagDot} />
                <Text style={styles.redFlagText}>{flag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Q&A */}
        {doctorSummary.questionsAndAnswers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Screening Questions & Answers</Text>
            {doctorSummary.questionsAndAnswers.map((item, i) => (
              <View key={i} style={styles.qnaItem}>
                <Text style={styles.qnaQ}>Q{i + 1}: {item.question}</Text>
                <Text style={styles.qnaA}>A: {item.answer}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Triage Summary */}
        <View style={[styles.section, { borderLeftWidth: 4, borderLeftColor: triageColor }]}>
          <Text style={styles.sectionTitle}>Triage Assessment</Text>
          <InfoRow
            label="Level"
            value={`${doctorSummary.triageLevel} — ${doctorSummary.triageTitle}`}
            valueColor={triageColor}
          />
          <Text style={styles.triageRecommendation}>{doctorSummary.triageRecommendation}</Text>
          <Text style={styles.reasonsLabel}>Reasons:</Text>
          {doctorSummary.triageReasons.map((r, i) => (
            <Text key={i} style={styles.reasonItem}>• {r}</Text>
          ))}
          <Text style={styles.rulesTriggered}>
            Rules: {doctorSummary.triggeredRules.join(', ') || 'None'}
          </Text>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerTitle}>CLINICAL DISCLAIMER</Text>
          <Text style={styles.disclaimerText}>
            SwasthyaVani provides preliminary triage assistance only. This summary does
            NOT constitute a medical diagnosis. Clinical judgment must be applied. All
            findings require professional medical evaluation.
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Text style={styles.shareButtonText}>📤 Share Summary</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.homeButtonText}>Return to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function InfoRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}:</Text>
      <Text style={[styles.infoValue, valueColor ? { color: valueColor, fontWeight: FontWeight.bold } : {}]}>
        {value}
      </Text>
    </View>
  );
}

function capitalize(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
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
  headerTitle: {
    ...Typography.h2,
    color: Colors.textOnPrimary,
  },
  headerSubtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  content: { flex: 1 },
  contentContainer: {
    padding: Spacing.xl,
    gap: Spacing.lg,
    paddingBottom: 40,
  },
  summaryHeader: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  summaryHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  consultationId: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    fontFamily: 'monospace',
  },
  triageLevelBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
  },
  triageLevelText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  generatedAt: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadow.sm,
  },
  redFlagSection: {
    borderColor: Colors.triageRedBorder,
    borderWidth: 1.5,
  },
  sectionTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingBottom: Spacing.sm,
  },
  chiefComplaint: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
    textTransform: 'capitalize',
  },
  quoteBox: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    gap: 6,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  quoteText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontStyle: 'italic',
    lineHeight: 24,
  },
  quoteLanguage: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'right',
  },
  interpretationText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  infoGrid: {
    gap: Spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  infoLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.semiBold,
    width: 90,
    flexShrink: 0,
  },
  infoValue: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    flex: 1,
    textTransform: 'capitalize',
  },
  symptomTable: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  symptomTableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  symptomTableHead: {
    fontWeight: FontWeight.bold,
    color: Colors.primaryDark,
  },
  symptomTableRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  symptomTableRowAlt: {
    backgroundColor: Colors.background,
  },
  symptomTableCell: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    flex: 1,
    textTransform: 'capitalize',
  },
  emptyNote: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    fontStyle: 'italic',
  },
  redFlagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  redFlagDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.triageRed,
    flexShrink: 0,
  },
  redFlagText: {
    fontSize: FontSize.base,
    color: Colors.triageRed,
    fontWeight: FontWeight.medium,
    textTransform: 'capitalize',
  },
  qnaItem: {
    gap: 4,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  qnaQ: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  qnaA: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    paddingLeft: Spacing.base,
  },
  triageRecommendation: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 22,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  reasonsLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  reasonItem: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    lineHeight: 22,
    paddingLeft: Spacing.sm,
  },
  rulesTriggered: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontFamily: 'monospace',
    marginTop: 4,
  },
  disclaimerBox: {
    backgroundColor: '#FFF8E1',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.warning + '50',
  },
  disclaimerTitle: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.extraBold,
    color: '#B45309',
    letterSpacing: 1,
  },
  disclaimerText: {
    fontSize: FontSize.sm,
    color: '#6B4C00',
    lineHeight: 20,
  },
  actions: {
    gap: Spacing.md,
  },
  shareButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    ...Shadow.md,
  },
  shareButtonText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
  homeButton: {
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.base,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  homeButtonText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  emptyText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  emptyLink: {
    fontSize: FontSize.base,
    color: Colors.primary,
    fontWeight: FontWeight.semiBold,
  },
});
