import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTotals, listEntries, softDelete, type DeliveryEntry } from '@/db/client';
import { daysAgoPrefix, isDay, peso } from '@/lib/format';

type Preset = 'all' | '7d' | '30d' | 'custom';

export default function LedgerScreen() {
  const router = useRouter();
  const [preset, setPreset] = useState<Preset>('all');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [entries, setEntries] = useState<DeliveryEntry[]>([]);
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
    setEntries(listEntries(range.start, range.end));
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
      <View style={styles.totals}>
        <Text style={styles.totalsText}>
          Net Total: {peso(totals.net)} | Tips: {peso(totals.tips)} | Gross: {peso(totals.gross)}
        </Text>
      </View>

      <View style={styles.chips}>
        {(['all', '7d', '30d', 'custom'] as Preset[]).map((p) => (
          <Pressable
            key={p}
            onPress={() => setPreset(p)}
            style={[styles.chip, preset === p && styles.chipActive]}>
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
            value={start}
            onChangeText={setStart}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="End YYYY-MM-DD"
            value={end}
            onChangeText={setEnd}
            autoCapitalize="none"
          />
        </View>
      )}

      <FlatList
        data={entries}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No entries in this range.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowMain}>
              <Text style={styles.rowDate}>{item.date_string}</Text>
              <Text style={styles.rowDetail}>
                Net {peso(item.net_amount)} · Tip {peso(item.tip_amount)} · Gross{' '}
                {peso(item.net_amount + item.tip_amount)}
              </Text>
              <Text style={styles.rowMeta}>
                {[item.transaction_type, item.tip_destination && `tip → ${item.tip_destination}`]
                  .filter(Boolean)
                  .join(' · ')}
                {item.payment_value ? ` · paid ${peso(item.payment_value)}` : ''}
                {item.deduction_value ? ` · deduction ${peso(item.deduction_value)}` : ''}
              </Text>
            </View>
            <Pressable onPress={() => confirmDelete(item._id)} style={styles.deleteBtn}>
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
  safe: { flex: 1, backgroundColor: '#fff' },
  totals: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e5e5' },
  totalsText: { fontSize: 15, fontWeight: '600' },
  chips: { flexDirection: 'row', gap: 8, padding: 12 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  chipActive: { backgroundColor: '#111', borderColor: '#111' },
  chipText: { fontSize: 14 },
  chipTextActive: { color: '#fff' },
  rangeRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingBottom: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  list: { padding: 12, gap: 8, paddingBottom: 96 },
  empty: { textAlign: 'center', marginTop: 32, color: '#888' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  rowMain: { flex: 1, gap: 2 },
  rowDate: { fontSize: 13, color: '#666' },
  rowDetail: { fontSize: 15, fontWeight: '600' },
  rowMeta: { fontSize: 13, color: '#666' },
  deleteBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  deleteText: { color: '#c00', fontSize: 14 },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    backgroundColor: '#111',
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 14,
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
