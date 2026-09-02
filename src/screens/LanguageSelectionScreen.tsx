// SwasthyaVani — Language Selection Screen

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Colors } from '../theme/colors';
import { Typography, FontSize, FontWeight } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { useAppContext } from '../context/AppContext';
import { SupportedLanguage } from '../brain/patientState';

type Props = NativeStackScreenProps<RootStackParamList, 'LanguageSelection'>;

interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  script: string;
  description: string;
  isPrimary?: boolean;
}

const LANGUAGES: LanguageOption[] = [
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    script: 'த',
    description: 'Primary demo language',
    isPrimary: true,
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी',
    script: 'ह',
    description: 'Available',
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    script: 'A',
    description: 'Available',
  },
];

export default function LanguageSelectionScreen({ navigation, route }: Props) {
  const { selectedLanguage, setSelectedLanguage } = useAppContext();
  const fromHome = route.params?.fromHome;

  const handleSelect = (lang: SupportedLanguage) => {
    setSelectedLanguage(lang);
    if (fromHome) {
      navigation.goBack();
    } else {
      navigation.navigate('PatientIntake');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Select Language</Text>
        <Text style={styles.headerSubtitle}>
          Choose the language you're most comfortable with
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionLabel}>Available Languages</Text>

        {LANGUAGES.map((lang) => {
          const isSelected = selectedLanguage === lang.code;
          return (
            <TouchableOpacity
              key={lang.code}
              style={[styles.langCard, isSelected && styles.langCardSelected]}
              onPress={() => handleSelect(lang.code)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.langScript,
                  isSelected && styles.langScriptSelected,
                ]}
              >
                <Text
                  style={[
                    styles.langScriptText,
                    isSelected && styles.langScriptTextSelected,
                  ]}
                >
                  {lang.script}
                </Text>
              </View>

              <View style={styles.langInfo}>
                <View style={styles.langNameRow}>
                  <Text
                    style={[
                      styles.langName,
                      isSelected && styles.langNameSelected,
                    ]}
                  >
                    {lang.nativeName}
                  </Text>
                  {lang.isPrimary && (
                    <View style={styles.primaryBadge}>
                      <Text style={styles.primaryBadgeText}>Primary</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.langEnglishName}>{lang.name}</Text>
                <Text style={styles.langDescription}>{lang.description}</Text>
              </View>

              <View style={styles.langCheck}>
                {isSelected ? (
                  <View style={styles.checkCircle}>
                    <Text style={styles.checkMark}>✓</Text>
                  </View>
                ) : (
                  <View style={styles.emptyCircle} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={styles.note}>
          <Text style={styles.noteText}>
            🌐 More languages (Telugu, Kannada, Marathi) coming soon.
          </Text>
        </View>
      </View>
    </View>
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
    lineHeight: 20,
  },
  content: {
    flex: 1,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.base,
    borderWidth: 2,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  langCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  langScript: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langScriptSelected: {
    backgroundColor: Colors.primary,
  },
  langScriptText: {
    fontSize: 26,
    fontWeight: FontWeight.bold,
    color: Colors.textSecondary,
  },
  langScriptTextSelected: {
    color: Colors.textOnPrimary,
  },
  langInfo: {
    flex: 1,
    gap: 2,
  },
  langNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  langName: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  langNameSelected: {
    color: Colors.primary,
  },
  primaryBadge: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  primaryBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
  langEnglishName: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  langDescription: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  langCheck: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: Colors.textOnPrimary,
    fontSize: 16,
    fontWeight: FontWeight.bold,
  },
  emptyCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  note: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    marginTop: Spacing.sm,
  },
  noteText: {
    fontSize: FontSize.sm,
    color: Colors.primaryDark,
    lineHeight: 20,
  },
});
