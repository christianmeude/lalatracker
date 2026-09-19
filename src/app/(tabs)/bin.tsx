import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listDeleted, purgeEntry, restoreEntry, type DeliveryEntry } from '@/db/client';
import { peso } from '@/lib/format';
import { Paper, Radius, Type } from '@/constants/theme';

export default function BinScreen() {
  const [rows, setRows] = useState<DeliveryEntry[]>([]);

  const reload = useCallback(() => setRows(listDeleted()), []);
  useFocusEffect(reload);

  const confirmPurge = (id: number) => {
    Alert.alert('Delete forever?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          purgeEntry(id);
          reload();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={rows}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>Recycle Bin is empty.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowMain}>
              <View style={styles.rowTop}>
                <Text style={styles.rowDate}>{item.date_string}</Text>
                <View style={styles.stampBox}>
                  <Text style={styles.stamp}>Deleted</Text>
                </View>
              </View>
              <Text style={styles.rowDetail}>
                Net {peso(item.net_amount)} · Tip {peso(item.tip_amount)}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                restoreEntry(item._id);
                reload();
              }}
              style={styles.restoreBtn}
              accessibilityRole="button">
              <Text style={styles.restoreText}>Restore</Text>
            </Pressable>
            <Pressable
              onPress={() => confirmPurge(item._id)}
              style={styles.purgeBtn}
              hitSlop={12}>
              <Text style={styles.purgeText}>Delete</Text>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Paper.binStock },
  list: { padding: 12, gap: 8 },
  empty: { textAlign: 'center', marginTop: 32, color: Paper.textSecondary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Paper.rule,
    backgroundColor: Paper.slip,
    opacity: 0.85,
    borderRadius: Radius.card,
    padding: 12,
    gap: 4,
  },
  rowMain: { flex: 1, gap: 2 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowDate: { ...Type.meta, color: Paper.textSecondary },
  stampBox: {
    borderWidth: 1.5,
    borderColor: Paper.stamp,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
    transform: [{ rotate: '-4deg' }],
  },
  stamp: {
    ...Type.stampLabel,
    fontSize: 10,
    color: Paper.stamp,
  },
  rowDetail: { ...Type.figure, color: Paper.text },
  restoreBtn: {
    minHeight: 48,
    justifyContent: 'center',
    backgroundColor: Paper.backgroundSelected,
    borderRadius: Radius.input,
    paddingHorizontal: 14,
  },
  restoreText: { color: Paper.onInk, fontSize: 14, fontWeight: '700' },
  purgeBtn: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 10 },
  purgeText: { color: Paper.stamp, fontSize: 14 },
});
