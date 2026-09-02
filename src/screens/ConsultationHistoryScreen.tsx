// SwasthyaVani — Consultation History Screen

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Colors } from '../theme/colors';
import { Typography, FontSize, FontWeight } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { getAllConsultations, ConsultationRecord } from '../database/sqlite';

type Props = NativeStackScreenProps<RootStackParamList, 'ConsultationHistory'>;

const TRIAGE_CONFIG: Record<string, { color: string; emoji: string }> = {
  RED: { color: Colors.triageRed, emoji: '🔴' },
  ORANGE: { color: Colors.triageOrange, emoji: '🟠' },
  YELLOW: { color: Colors.triageYellow, emoji: '🟡' },
  GREEN: { color: Colors.triageGreen, emoji: '🟢' },
};

const LANG_NAMES: Record<string, string> = {
  ta: 'Tamil',
  hi: 'Hindi',
  en: 'English',
};

export default function ConsultationHistoryScreen({ navigation }: Props) {
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const all = await getAllConsultations();
      setConsultations(all);
    } catch (err) {
      console.warn('Failed to load consultations:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, [load]);

  const renderItem = ({ item }: { item: ConsultationRecord }) => {
    const tc = item.triage_level ? TRIAGE_CONFIG[item.triage_level] : null;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardId}>
            <Text style={styles.cardIdText}>#{item.id.substring(0, 8)}</Text>
            <Text style={styles.cardDate}>{formatDate(item.created_at)}</Text>
          </View>
          {tc && (
            <View
              style={[
                styles.triageBadge,
                { borderColor: tc.color, backgroundColor: tc.color + '15' },
              ]}
            >
              <Text style={styles.triageBadgeEmoji}>{tc.emoji}</Text>
              <Text style={[styles.triageBadgeText, { color: tc.color }]}>
                {item.triage_level}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.complaint} numberOfLines={2}>
          {item.chief_complaint || 'No chief complaint recorded'}
        </Text>

        <View style={styles.cardMeta}>
          <Text style={styles.cardMetaText}>
            Age {item.age ?? '?'} · {LANG_NAMES[item.language] ?? item.language} · {capitalize(item.status)}
          </Text>
          {item.sync_status === 'pending' && (
            <View style={styles.syncPending}>
              <Text style={styles.syncPendingText}>⏳ Pending sync</Text>
            </View>
          )}
        </View>

        {item.english_summary ? (
          <Text style={styles.summaryPreview} numberOfLines={2}>
            {item.english_summary}
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Consultation History</Text>
        <Text style={styles.headerSubtitle}>
          {consultations.length} consultation{consultations.length !== 1 ? 's' : ''} stored locally
        </Text>
      </View>

      {loading ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Loading...</Text>
        </View>
      ) : consultations.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>No consultations yet</Text>
          <Text style={styles.emptyText}>
            Complete a consultation and it will appear here, stored locally on your device.
          </Text>
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => navigation.navigate('PatientIntake')}
          >
            <Text style={styles.startButtonText}>Start First Consultation</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={consultations}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
          ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        />
      )}
    </View>
  );
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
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
  listContent: {
    padding: Spacing.xl,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardId: { gap: 2 },
  cardIdText: {
    fontSize: FontSize.xs,
    fontFamily: 'monospace',
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
  cardDate: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  triageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
  },
  triageBadgeEmoji: { fontSize: 12 },
  triageBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  complaint: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
    textTransform: 'capitalize',
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardMetaText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  syncPending: {
    backgroundColor: Colors.secondarySurface,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  syncPendingText: {
    fontSize: FontSize.xs,
    color: Colors.secondaryDark,
    fontWeight: FontWeight.medium,
  },
  summaryPreview: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    fontStyle: 'italic',
    lineHeight: 18,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.sm,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing['3xl'],
    gap: Spacing.base,
  },
  emptyIcon: { fontSize: 56 },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  startButton: {
    marginTop: Spacing.base,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    ...Shadow.md,
  },
  startButtonText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
  },
});
