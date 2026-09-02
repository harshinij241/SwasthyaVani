// SwasthyaVani — Home Screen

import React, { useEffect, useState } from 'react';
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
import { getAllConsultations, ConsultationRecord } from '../database/sqlite';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const LANG_LABELS: Record<string, string> = {
  ta: 'தமிழ் (Tamil)',
  hi: 'हिंदी (Hindi)',
  en: 'English',
};

const TRIAGE_COLORS: Record<string, string> = {
  RED: Colors.triageRed,
  ORANGE: Colors.triageOrange,
  YELLOW: Colors.triageYellow,
  GREEN: Colors.triageGreen,
};

export default function HomeScreen({ navigation }: Props) {
  const { selectedLanguage, isOnline, isDemoMode } = useAppContext();
  const [recentConsultations, setRecentConsultations] = useState<ConsultationRecord[]>([]);

  useEffect(() => {
    loadRecentConsultations();
  }, []);

  const loadRecentConsultations = async () => {
    try {
      const all = await getAllConsultations();
      setRecentConsultations(all.slice(0, 3));
    } catch {
      // DB not ready yet, ignore
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>SwasthyaVani</Text>
            <Text style={styles.headerSubtitle}>ஸ்வாஸ்த்யவாணி</Text>
          </View>
          <View style={styles.headerRight}>
            {/* Online/Offline Indicator */}
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: isOnline ? Colors.online : Colors.offline },
                ]}
              />
              <Text style={styles.statusText}>
                {isOnline ? 'Online' : 'Offline'}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.headerTagline}>
          Your voice. Your language. Better access to care.
        </Text>

        {/* Language selector chip */}
        <TouchableOpacity
          style={styles.languageChip}
          onPress={() => navigation.navigate('LanguageSelection', { fromHome: true })}
          activeOpacity={0.7}
        >
          <Text style={styles.languageChipText}>
            🌐 {LANG_LABELS[selectedLanguage] ?? selectedLanguage}
          </Text>
          <Text style={styles.languageChipArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Demo Mode Banner */}
        {isDemoMode && (
          <View style={styles.demoBanner}>
            <Text style={styles.demoBannerIcon}>🔬</Text>
            <Text style={styles.demoBannerText}>
              Demo Mode — Mock AI & Speech Services Active
            </Text>
          </View>
        )}

        {/* Main CTA */}
        <TouchableOpacity
          style={styles.startButton}
          onPress={() => navigation.navigate('PatientIntake')}
          activeOpacity={0.85}
        >
          <View style={styles.startButtonInner}>
            <Text style={styles.startButtonIcon}>🎙️</Text>
            <Text style={styles.startButtonTitle}>Start Consultation</Text>
            <Text style={styles.startButtonSubtitle}>
              Speak or type your symptoms
            </Text>
          </View>
          <View style={styles.startButtonArrow}>
            <Text style={styles.startButtonArrowText}>›</Text>
          </View>
        </TouchableOpacity>

        {/* Quick Demo Access */}
        <TouchableOpacity
          style={styles.demoButton}
          onPress={() => navigation.navigate('DemoSelection')}
          activeOpacity={0.8}
        >
          <Text style={styles.demoButtonIcon}>▶</Text>
          <Text style={styles.demoButtonText}>Try Demo Scenarios</Text>
        </TouchableOpacity>

        {/* Safety Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerIcon}>⚠️</Text>
          <Text style={styles.disclaimerText}>
            SwasthyaVani provides preliminary triage assistance only. It does
            NOT replace professional medical diagnosis or emergency care. For
            emergencies, call 108 immediately.
          </Text>
        </View>

        {/* Recent Consultations */}
        {recentConsultations.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Consultations</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('ConsultationHistory')}
              >
                <Text style={styles.sectionLink}>View all ›</Text>
              </TouchableOpacity>
            </View>

            {recentConsultations.map((c) => (
              <View key={c.id} style={styles.consultationCard}>
                <View style={styles.consultationCardLeft}>
                  <View
                    style={[
                      styles.triageDot,
                      {
                        backgroundColor:
                          TRIAGE_COLORS[c.triage_level ?? ''] ?? Colors.disabled,
                      },
                    ]}
                  />
                  <View>
                    <Text style={styles.consultationComplaint} numberOfLines={1}>
                      {c.chief_complaint || 'Unknown complaint'}
                    </Text>
                    <Text style={styles.consultationMeta}>
                      Age {c.age ?? '?'} ·{' '}
                      {LANG_LABELS[c.language] ?? c.language} ·{' '}
                      {formatDate(c.created_at)}
                    </Text>
                  </View>
                </View>
                {c.triage_level && (
                  <View
                    style={[
                      styles.triageBadge,
                      {
                        backgroundColor:
                          TRIAGE_COLORS[c.triage_level] + '20',
                        borderColor: TRIAGE_COLORS[c.triage_level],
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.triageBadgeText,
                        { color: TRIAGE_COLORS[c.triage_level] },
                      ]}
                    >
                      {c.triage_level}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Secondary Actions */}
        <View style={styles.secondaryActions}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('ConsultationHistory')}
          >
            <Text style={styles.secondaryButtonIcon}>📋</Text>
            <Text style={styles.secondaryButtonText}>History</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.secondaryButtonIcon}>⚙️</Text>
            <Text style={styles.secondaryButtonText}>Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Offline info */}
        {!isOnline && (
          <View style={styles.offlineInfo}>
            <Text style={styles.offlineInfoText}>
              ● Offline Mode — All core features work without internet
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  headerTitle: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: FontSize.xs,
    color: Colors.textOnPrimary,
    fontWeight: FontWeight.medium,
  },
  headerTagline: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  languageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  languageChipText: {
    fontSize: FontSize.sm,
    color: Colors.textOnPrimary,
    fontWeight: FontWeight.medium,
  },
  languageChipArrow: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.7)',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.xl,
    paddingBottom: 40,
    gap: Spacing.base,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondarySurface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.secondary,
  },
  demoBannerIcon: {
    fontSize: 16,
  },
  demoBannerText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.secondaryDark,
    fontWeight: FontWeight.medium,
  },
  startButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadow.lg,
  },
  startButtonInner: {
    flex: 1,
  },
  startButtonIcon: {
    fontSize: 36,
    marginBottom: Spacing.sm,
  },
  startButtonTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
    marginBottom: 4,
  },
  startButtonSubtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.75)',
  },
  startButtonArrow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonArrowText: {
    fontSize: 28,
    color: Colors.textOnPrimary,
    lineHeight: 32,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    ...Shadow.sm,
  },
  demoButtonIcon: {
    fontSize: 16,
    color: Colors.primary,
  },
  demoButtonText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semiBold,
    color: Colors.primary,
  },
  disclaimer: {
    flexDirection: 'row',
    backgroundColor: '#FFF8E1',
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    gap: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.warning,
  },
  disclaimerIcon: {
    fontSize: 18,
    marginTop: 1,
  },
  disclaimerText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: '#6B4C00',
    lineHeight: 20,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  sectionLink: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  consultationCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadow.sm,
  },
  consultationCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  triageDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    flexShrink: 0,
  },
  consultationComplaint: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
    textTransform: 'capitalize',
  },
  consultationMeta: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  triageBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  triageBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    alignItems: 'center',
    gap: Spacing.xs,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  secondaryButtonIcon: {
    fontSize: 24,
  },
  secondaryButtonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  offlineInfo: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  offlineInfoText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
});
