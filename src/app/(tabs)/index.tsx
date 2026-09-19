import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTotals, listEntries, softDelete, type DeliveryEntry } from '@/db/client';
import { dayLabel, daysAgoPrefix, isDay, peso } from '@/lib/format';
import { Paper, Radius, Type } from '@/constants/theme';

type Preset = 'all' | '7d' | '30d' | 'custom';

interface DaySection {
  day: string;
  data: DeliveryEntry[];
}

export default function LedgerScreen() {
  const router = useRouter();
  const [preset, setPreset] = useState<Preset>('all');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [sections, setSections] = useState<DaySection[]>([]);
  const [totals, setTotals] = useState({ net: 0, tips: 0, gross: 0 });

  const range = useMemo<{ start: string | null; end: string | null }>(() => {
    if (preset === '7d') return { start: daysAgoPrefix(7), end: null };
    if (preset === '30d') return { start: daysAgoPrefix(30), end: null };
    if (preset === 'custom') {
      return {
        start: isDay(start.trim()) ? start.trim() : null,
        end: isDay(end.trim()) ? end.trim() : null,
      };
    }
    return { start: null, end: null };
  }, [preset, start, end]);

  const reload = useCallback(() => {
    const rows = listEntries(range.start, range.end);
    const grouped = new Map<string, DeliveryEntry[]>();
    for (const row of rows) {
      const day = (row.date_string ?? '').slice(0, 10);
      const bucket = grouped.get(day);
      if (bucket) bucket.push(row);
      else grouped.set(day, [row]);
    }
    setSections([...grouped.entries()].map(([day, data]) => ({ day, data })));
    setTotals(getTotals(range.start, range.end));
  }, [range]);

  useFocusEffect(reload);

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
      <View style={styles.hero}>
        <Text style={styles.gross}>{peso(totals.gross)}</Text>
        <Text style={styles.sub}>
          NET {peso(totals.net)} · TIPS {peso(totals.tips)}
        </Text>
      </View>

      <View style={styles.chips}>
        {(['all', '7d', '30d', 'custom'] as Preset[]).map((p) => (
          <Pressable
            key={p}
            onPress={() => setPreset(p)}
            style={[styles.chip, preset === p && styles.chipActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: preset === p }}>
            <Text style={[styles.chipText, preset === p && styles.chipTextActive]}>
              {p === 'all' ? 'All' : p === '7d' ? '7 days' : p === '30d' ? '30 days' : 'Range'}
            </Text>
          </Pressable>
        ))}
      </View>

      {preset === 'custom' && (
        <View style={styles.rangeRow}>
          <TextInput
            style={styles.input}
            placeholder="Start YYYY-MM-DD"
            placeholderTextColor={Paper.textSecondary}
            value={start}
            onChangeText={setStart}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="End YYYY-MM-DD"
            placeholderTextColor={Paper.textSecondary}
            value={end}
            onChangeText={setEnd}
            autoCapitalize="none"
          />
        </View>
      )}

      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No entries in this range.</Text>}
        renderSectionHeader={({ section }) => (
          <View style={styles.dayRow}>
            <Text style={styles.dayLabel}>{dayLabel(section.day)}</Text>
            <View style={styles.dayRule} />
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowMain}>
              <View style={styles.rowTop}>
                <Text style={styles.rowTime}>{(item.date_string ?? '').slice(11, 16)}</Text>
                <Text style={styles.rowAmount}>
                  {peso(item.net_amount + item.tip_amount)}
                </Text>
              </View>
              <Text style={styles.rowDetail}>
                Net {peso(item.net_amount)} · Tip {peso(item.tip_amount)}
              </Text>
              <Text style={styles.rowMeta}>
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
        )}
      />

      <Pressable style={styles.fab} onPress={() => router.push('/add-entry')}>
        <Text style={styles.fabText}>+ Add Entry</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Paper.background },
  hero: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Paper.rule,
  },
  gross: { ...Type.hero, color: Paper.text },
  sub: { ...Type.figure, color: Paper.textSecondary, marginTop: 4 },
  chips: { flexDirection: 'row', gap: 8, padding: 12 },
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
  rangeRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingBottom: 8 },
  input: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderColor: Paper.rule,
    backgroundColor: Paper.slip,
    borderRadius: Radius.input,
    paddingHorizontal: 12,
    fontSize: 16,
    color: Paper.text,
  },
  list: { padding: 12, gap: 8, paddingBottom: 96 },
  empty: { textAlign: 'center', marginTop: 32, color: Paper.textSecondary },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  dayLabel: { ...Type.figure, color: Paper.textSecondary },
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
  },
  rowMain: { flex: 1, gap: 2 },
  rowTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  rowTime: { ...Type.meta, color: Paper.textSecondary },
  rowAmount: { ...Type.amount, color: Paper.text },
  rowDetail: { ...Type.figure, color: Paper.text },
  rowMeta: { ...Type.meta, color: Paper.textSecondary },
  deleteBtn: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 10 },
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
