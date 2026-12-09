import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listEntries, softDelete, type DeliveryEntry } from '@/db/client';
import {
  bucketKey,
  bucketLabel,
  dayLabel,
  peso,
  todayPrefix,
  type Granularity,
} from '@/lib/format';
import { Method, methodOf, Paper, Radius, TipChip, Type } from '@/constants/theme';

interface DaySection {
  day: string;
  data: DeliveryEntry[];
}

interface Bucket {
  key: string;
  label: string;
  gross: number;
}

interface MethodTotal {
  net: number;
  tips: number;
  gross: number;
}

const METHOD_ORDER = ['CASH', 'GCASH', 'WALLET'] as const;

function emptyTotals(): MethodTotal {
  return { net: 0, tips: 0, gross: 0 };
}

export default function LedgerScreen() {
  const router = useRouter();
  const [granularity, setGranularity] = useState<Granularity>('day');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [rows, setRows] = useState<DeliveryEntry[]>([]);

  const reload = useCallback(() => {
    setRows(listEntries(null, null));
  }, []);

  useFocusEffect(reload);

  /** Carousel buckets for the active granularity, newest first. */
  const buckets: Bucket[] = useMemo(() => {
    const grouped = new Map<string, DeliveryEntry[]>();
    for (const row of rows) {
      const day = (row.date_string ?? '').slice(0, 10);
      if (!day) continue;
      const key = bucketKey(day, granularity);
      const bucket = grouped.get(key);
      if (bucket) bucket.push(row);
      else grouped.set(key, [row]);
    }
    return [...grouped.entries()]
      .map(([key, bucketRows]) => ({
        key,
        label: bucketLabel(key, granularity),
        gross: bucketRows.reduce((s, r) => s + r.net_amount + r.tip_amount, 0),
      }))
      .sort((a, b) => (a.key < b.key ? 1 : -1));
  }, [rows, granularity]);

  const activeKey = selectedKey && buckets.some((b) => b.key === selectedKey)
    ? selectedKey
    : (buckets[0]?.key ?? null);

  const activeBucket = buckets.find((b) => b.key === activeKey) ?? null;

  const todayKey = useMemo(() => bucketKey(todayPrefix(), granularity), [granularity]);

  const activeRows = useMemo(() => {
    if (!activeKey) return [];
    return rows.filter(
      (r) => bucketKey((r.date_string ?? '').slice(0, 10), granularity) === activeKey
    );
  }, [rows, activeKey, granularity]);

  const sections: DaySection[] = useMemo(() => {
    const grouped = new Map<string, DeliveryEntry[]>();
    for (const row of activeRows) {
      const day = (row.date_string ?? '').slice(0, 10);
      const bucket = grouped.get(day);
      if (bucket) bucket.push(row);
      else grouped.set(day, [row]);
    }
    return [...grouped.entries()]
      .sort(([a], [b]) => (a < b ? 1 : -1))
      .map(([day, data]) => ({ day, data }));
  }, [activeRows]);

  const totals = useMemo(() => {
    const t = emptyTotals();
    for (const r of activeRows) {
      t.net += r.net_amount;
      t.tips += r.tip_amount;
      t.gross += r.net_amount + r.tip_amount;
    }
    return t;
  }, [activeRows]);

  const byMethod = useMemo(() => {
    const m: Record<string, MethodTotal> = {
      CASH: emptyTotals(),
      GCASH: emptyTotals(),
      WALLET: emptyTotals(),
      UNKNOWN: emptyTotals(),
    };
    for (const r of activeRows) {
      const key =
        r.transaction_type === 'CASH' ||
        r.transaction_type === 'GCASH' ||
        r.transaction_type === 'WALLET'
          ? r.transaction_type
          : 'UNKNOWN';
      m[key].net += r.net_amount;
      m[key].tips += r.tip_amount;
      m[key].gross += r.net_amount + r.tip_amount;
    }
    return m;
  }, [activeRows]);

  const pickGranularity = (g: Granularity) => {
    setGranularity(g);
    setSelectedKey(null);
  };

  const confirmDelete = (id: number) => {
    Alert.alert('Move to Recycle Bin?', 'You can restore it later.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Move',
        style: 'destructive',
        onPress: () => {
          softDelete(id);
          reload();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.hero}>
              <Text
                style={styles.gross}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                ellipsizeMode="tail">
                {peso(totals.gross)}
              </Text>
              <Text style={styles.sub} numberOfLines={1} ellipsizeMode="tail">
                NET {peso(totals.net)} · TIPS {peso(totals.tips)}
              </Text>
            </View>

            <View style={styles.chips}>
              {(['day', 'week', 'month'] as Granularity[]).map((g) => (
                <Pressable
                  key={g}
                  onPress={() => pickGranularity(g)}
                  style={[styles.chip, granularity === g && styles.chipActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: granularity === g }}>
                  <Text style={[styles.chipText, granularity === g && styles.chipTextActive]}>
                    {g === 'day' ? 'Day' : g === 'week' ? 'Week' : 'Month'}
                  </Text>
                </Pressable>
              ))}
            </View>

            {buckets.length > 0 && (
              <FlatList
                data={buckets}
                keyExtractor={(b) => b.key}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.strip}
                renderItem={({ item }) => {
                  const active = item.key === activeKey;
                  const isToday = item.key === todayKey;
                  return (
                    <Pressable
                      onPress={() => setSelectedKey(item.key)}
                      style={[styles.cell, active && styles.cellActive]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}>
                      {isToday && (
                        <Text style={[styles.todayBadge, active && styles.todayBadgeActive]}>
                          TODAY
                        </Text>
                      )}
                      <Text
                        style={[styles.cellLabel, active && styles.cellLabelActive]}
                        numberOfLines={1}
                        ellipsizeMode="tail">
                        {item.label}
                      </Text>
                      <Text
                        style={[styles.cellGross, active && styles.cellGrossActive]}
                        numberOfLines={1}
                        ellipsizeMode="tail">
                        {peso(item.gross)}
                      </Text>
                    </Pressable>
                  );
                }}
              />
            )}

            <View style={styles.subtotals}>
              {METHOD_ORDER.map((m) => (
                <View
                  key={m}
                  style={[styles.subRow, { backgroundColor: Method[m].tint }]}>
                  <View style={[styles.edge, { backgroundColor: Method[m].edge }]} />
                  <Text style={styles.subLabel} numberOfLines={1} ellipsizeMode="tail">
                    {m}
                  </Text>
                  <View style={styles.subFigures}>
                    <Text style={styles.subGross} numberOfLines={1} ellipsizeMode="tail">
                      {peso(byMethod[m].gross)}
                    </Text>
                    <Text style={styles.subDetail} numberOfLines={1} ellipsizeMode="tail">
                      net {peso(byMethod[m].net)} · tip {peso(byMethod[m].tips)}
                    </Text>
                  </View>
                </View>
              ))}
              {byMethod.UNKNOWN.gross > 0 && (
                <View
                  style={[styles.subRow, { backgroundColor: Method.UNKNOWN.tint }]}>
                  <View style={[styles.edge, { backgroundColor: Method.UNKNOWN.edge }]} />
                  <Text style={styles.subLabel} numberOfLines={1} ellipsizeMode="tail">
                    UNTAGGED
                  </Text>
                  <View style={styles.subFigures}>
                    <Text style={styles.subGross} numberOfLines={1} ellipsizeMode="tail">
                      {peso(byMethod.UNKNOWN.gross)}
                    </Text>
                    <Text style={styles.subDetail} numberOfLines={1} ellipsizeMode="tail">
                      net {peso(byMethod.UNKNOWN.net)} · tip {peso(byMethod.UNKNOWN.tips)}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {activeBucket && (
              <Text style={styles.echo} numberOfLines={1} ellipsizeMode="tail">
                Showing {activeBucket.label} — {peso(activeBucket.gross)}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>Nothing here yet.</Text>
            <Text style={styles.emptyBody}>
              {rows.length === 0
                ? 'Tap + Add Entry below to log your first delivery.'
                : 'No entries in this bucket — pick another date.'}
            </Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.dayRow}>
            <Text style={styles.dayLabel} numberOfLines={1} ellipsizeMode="tail">
              {dayLabel(section.day)}
            </Text>
            <View style={styles.dayRule} />
          </View>
        )}
        renderItem={({ item }) => {
          const method = methodOf(item.transaction_type);
          return (
            <View style={styles.row}>
              <View style={[styles.edge, { backgroundColor: method.edge }]} />
              <View style={styles.rowMain}>
                <View style={styles.rowTop}>
                  <Text style={styles.rowTime} numberOfLines={1}>
                    {(item.date_string ?? '').slice(11, 16)}
                  </Text>
                  <Text style={styles.rowAmount} numberOfLines={1} ellipsizeMode="tail">
                    {peso(item.net_amount + item.tip_amount)}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.rowDetail} numberOfLines={1} ellipsizeMode="tail">
                    Net {peso(item.net_amount)} · Tip {peso(item.tip_amount)}
                  </Text>
                  {item.tip_amount > 0 && (
                    <View style={styles.tipChip}>
                      <Text style={styles.tipChipText} numberOfLines={1}>
                        TIP {peso(item.tip_amount)}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.rowMeta} numberOfLines={2} ellipsizeMode="tail">
                  {[item.transaction_type, item.tip_destination && `tip → ${item.tip_destination}`]
                    .filter(Boolean)
                    .join(' · ')}
                  {item.payment_value ? ` · paid ${peso(item.payment_value)}` : ''}
                  {item.deduction_value ? ` · deduction ${peso(item.deduction_value)}` : ''}
                </Text>
              </View>
              <Pressable
                onPress={() => confirmDelete(item._id)}
                style={styles.deleteBtn}
                hitSlop={12}>
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          );
        }}
      />

      <Pressable style={styles.fab} onPress={() => router.push('/add-entry')}>
        <Text style={styles.fabText}>+ Add Entry</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Paper.background },
  list: { paddingBottom: 96 },
  header: { gap: 0 },
  hero: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Paper.rule,
  },
  // Android-safe: Bitter ExtraBold at 44px needs headroom or the struck sum clips.
  gross: { ...Type.hero, lineHeight: 56, color: Paper.text },
  sub: { ...Type.figure, color: Paper.textSecondary, marginTop: 4 },
  chips: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 4 },
  chip: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Paper.rule,
    backgroundColor: Paper.slip,
  },
  chipActive: { backgroundColor: Paper.backgroundSelected, borderColor: Paper.backgroundSelected },
  chipText: { ...Type.chip, color: Paper.text },
  chipTextActive: { color: Paper.onInk },
  strip: { paddingHorizontal: 12, paddingVertical: 8 },
  cell: {
    minHeight: 64,
    minWidth: 96,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Paper.rule,
    backgroundColor: Paper.slip,
    marginRight: 8,
  },
  cellActive: { backgroundColor: Paper.backgroundSelected, borderColor: Paper.backgroundSelected },
  todayBadge: { ...Type.stampLabel, fontSize: 10, color: Paper.textSecondary },
  todayBadgeActive: { color: Paper.onInk },
  cellLabel: { ...Type.meta, color: Paper.textSecondary, flexShrink: 1 },
  cellLabelActive: { color: Paper.onInk },
  cellGross: { ...Type.figure, color: Paper.text, marginTop: 2, flexShrink: 1 },
  cellGrossActive: { color: Paper.onInk },
  subtotals: { paddingHorizontal: 12, paddingTop: 4, gap: 8 },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Paper.rule,
    borderRadius: Radius.card,
    padding: 12,
    gap: 10,
  },
  edge: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  subLabel: { ...Type.stampLabel, color: Paper.textSecondary, width: 72, flexShrink: 0 },
  subFigures: { flex: 1, alignItems: 'flex-end', minWidth: 0 },
  subGross: { ...Type.amount, color: Paper.text, flexShrink: 1 },
  subDetail: { ...Type.meta, color: Paper.textSecondary, marginTop: 2, flexShrink: 1 },
  echo: { ...Type.figure, color: Paper.textSecondary, paddingHorizontal: 16, paddingTop: 12 },
  emptyWrap: { paddingHorizontal: 24, marginTop: 32, gap: 4 },
  emptyTitle: { ...Type.title, color: Paper.text, textAlign: 'center', fontSize: 20 },
  emptyBody: { ...Type.figure, color: Paper.textSecondary, textAlign: 'center' },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingHorizontal: 12,
  },
  dayLabel: { ...Type.figure, color: Paper.textSecondary, flexShrink: 1 },
  dayRule: { flex: 1, height: 1, backgroundColor: Paper.rule },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Paper.rule,
    backgroundColor: Paper.slip,
    borderRadius: Radius.card,
    padding: 12,
    gap: 8,
    marginHorizontal: 12,
    marginTop: 8,
  },
  rowMain: { flex: 1, gap: 2, minWidth: 0 },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  rowTime: { ...Type.meta, color: Paper.textSecondary, width: 44, flexShrink: 0 },
  rowAmount: { ...Type.amount, color: Paper.text, flexShrink: 1, textAlign: 'right' },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  rowDetail: { ...Type.figure, color: Paper.text, flexShrink: 1 },
  tipChip: {
    backgroundColor: TipChip.background,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    flexShrink: 0,
  },
  tipChipText: { ...Type.meta, color: TipChip.text },
  rowMeta: { ...Type.meta, color: Paper.textSecondary, flexShrink: 1 },
  deleteBtn: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 10, flexShrink: 0 },
  deleteText: { color: Paper.stamp, fontSize: 14, fontWeight: '600' },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    minHeight: 56,
    justifyContent: 'center',
    backgroundColor: Paper.backgroundSelected,
    borderRadius: Radius.fab,
    paddingHorizontal: 22,
    elevation: 4,
  },
  fabText: { color: Paper.onInk, fontSize: 16, fontWeight: '700' },
});
