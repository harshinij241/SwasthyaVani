// SwasthyaVani — Settings / About Screen

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Switch,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Colors } from '../theme/colors';
import { Typography, FontSize, FontWeight } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { useAppContext } from '../context/AppContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const { isOnline, setIsOnline, isDemoMode, setIsDemoMode } = useAppContext();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings & About</Text>
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer}>

        {/* App Info */}
        <View style={styles.appCard}>
          <Text style={styles.appIcon}>🏥</Text>
          <Text style={styles.appName}>SwasthyaVani</Text>
          <Text style={styles.appSubtitle}>ஸ்வாஸ்த்யவாணி</Text>
          <Text style={styles.appVersion}>Hackathon Prototype v1.0</Text>
          <Text style={styles.appTagline}>
            "Your voice. Your language. Better access to care."
          </Text>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>

          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Demo Mode</Text>
              <Text style={styles.settingHint}>Uses Mock AI & Speech services</Text>
            </View>
            <Switch
              value={isDemoMode}
              onValueChange={setIsDemoMode}
              trackColor={{ true: Colors.primary, false: Colors.border }}
              thumbColor={Colors.surface}
            />
          </View>

          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Simulate Online Mode</Text>
              <Text style={styles.settingHint}>For testing online features</Text>
            </View>
            <Switch
              value={isOnline}
              onValueChange={setIsOnline}
              trackColor={{ true: Colors.online, false: Colors.border }}
              thumbColor={Colors.surface}
            />
          </View>
        </View>

        {/* Supported Languages */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Supported Languages</Text>
          {[
            { code: 'ta', name: 'Tamil', native: 'தமிழ்', status: 'Primary', color: Colors.success },
            { code: 'hi', name: 'Hindi', native: 'हिंदी', status: 'Available', color: Colors.primary },
            { code: 'en', name: 'English', native: 'English', status: 'Available', color: Colors.primary },
            { code: 'te', name: 'Telugu', native: 'తెలుగు', status: 'Coming soon', color: Colors.disabled },
            { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', status: 'Coming soon', color: Colors.disabled },
          ].map((lang) => (
            <View key={lang.code} style={styles.langRow}>
              <Text style={styles.langName}>{lang.native}</Text>
              <Text style={styles.langEnglish}>{lang.name}</Text>
              <View style={[styles.statusBadge, { backgroundColor: lang.color + '20' }]}>
                <Text style={[styles.statusBadgeText, { color: lang.color }]}>{lang.status}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Offline Mode Explanation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔌 Offline Mode</Text>
          <Text style={styles.bodyText}>
            SwasthyaVani is designed to work without internet. When offline:
          </Text>
          {[
            '✓ Complete consultation flow works',
            '✓ Speech recognition works (with local Whisper model)',
            '✓ AI Brain works (with local Qwen3 model)',
            '✓ Question Engine & Triage Engine work',
            '✓ Consultations are saved to your device',
            '⏳ Sync will happen when internet returns',
          ].map((item, i) => (
            <Text key={i} style={styles.bulletText}>{item}</Text>
          ))}
        </View>

        {/* Technical Stack */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Technical Architecture</Text>
          <View style={styles.techStack}>
            {[
              { label: 'Speech', value: 'Whisper.cpp (offline)', icon: '🎙️' },
              { label: 'AI Brain', value: 'Qwen3-1.7B / llama.cpp', icon: '🧠' },
              { label: 'Translation', value: 'IndicTrans2 (offline)', icon: '🌐' },
              { label: 'Database', value: 'SQLite (local)', icon: '💾' },
              { label: 'Framework', value: 'React Native + Expo', icon: '📱' },
              { label: 'Demo Mode', value: 'Mock Services Active', icon: '🔬' },
            ].map((item) => (
              <View key={item.label} style={styles.techRow}>
                <Text style={styles.techIcon}>{item.icon}</Text>
                <Text style={styles.techLabel}>{item.label}:</Text>
                <Text style={styles.techValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Safety Disclaimer */}
        <View style={styles.disclaimerSection}>
          <Text style={styles.disclaimerTitle}>⚠️ SAFETY DISCLAIMER</Text>
          <Text style={styles.disclaimerText}>
            SwasthyaVani provides preliminary triage assistance ONLY.
          </Text>
          <Text style={styles.disclaimerText}>SwasthyaVani will NEVER:</Text>
          {[
            '• Diagnose diseases',
            '• Prescribe medication',
            '• Give medication dosage',
            '• Claim certainty',
            '• Replace emergency services',
          ].map((item, i) => (
            <Text key={i} style={styles.disclaimerBullet}>{item}</Text>
          ))}
          <Text style={styles.disclaimerText}>
            For emergencies, always call 108 (India Emergency Ambulance) immediately.
          </Text>
        </View>

        {/* Credits */}
        <View style={styles.credits}>
          <Text style={styles.creditsText}>
            Built for rural/last-mile healthcare access in India
          </Text>
          <Text style={styles.creditsText}>
            Hackathon Prototype · Demo Mode Active
          </Text>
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
  contentContainer: {
    padding: Spacing.xl,
    gap: Spacing.lg,
    paddingBottom: 40,
  },
  appCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing['2xl'],
    alignItems: 'center',
    gap: Spacing.xs,
    ...Shadow.md,
  },
  appIcon: { fontSize: 52, marginBottom: Spacing.sm },
  appName: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
  appSubtitle: {
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.65)',
  },
  appVersion: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  appTagline: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: Spacing.sm,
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
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingBottom: Spacing.sm,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  settingLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  settingHint: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: Spacing.sm,
  },
  langName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
    width: 80,
  },
  langEnglish: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
  },
  bodyText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  bulletText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    paddingLeft: Spacing.sm,
  },
  techStack: { gap: Spacing.sm },
  techRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  techIcon: { fontSize: 16, width: 24 },
  techLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textSecondary,
    width: 80,
  },
  techValue: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    flex: 1,
  },
  disclaimerSection: {
    backgroundColor: '#FFF8E1',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.warning + '60',
  },
  disclaimerTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.extraBold,
    color: '#B45309',
    letterSpacing: 0.5,
  },
  disclaimerText: {
    fontSize: FontSize.sm,
    color: '#6B4C00',
    lineHeight: 20,
  },
  disclaimerBullet: {
    fontSize: FontSize.sm,
    color: '#B45309',
    lineHeight: 20,
    paddingLeft: Spacing.sm,
    fontWeight: FontWeight.medium,
  },
  credits: {
    alignItems: 'center',
    paddingVertical: Spacing.base,
    gap: 4,
  },
  creditsText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
});
