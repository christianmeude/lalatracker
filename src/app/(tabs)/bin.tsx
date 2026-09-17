import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listDeleted, purgeEntry, restoreEntry, type DeliveryEntry } from '@/db/client';
import { peso } from '@/lib/format';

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
              <Text style={styles.rowDate}>{item.date_string}</Text>
              <Text style={styles.rowDetail}>
                Net {peso(item.net_amount)} · Tip {peso(item.tip_amount)}
              </Text>
            </View>
            <Pressable onPress={() => { restoreEntry(item._id); reload(); }} style={styles.btn}>
              <Text style={styles.restoreText}>Restore</Text>
            </Pressable>
            <Pressable onPress={() => confirmPurge(item._id)} style={styles.btn}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  list: { padding: 12, gap: 8 },
  empty: { textAlign: 'center', marginTop: 32, color: '#888' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  rowMain: { flex: 1, gap: 2 },
  rowDate: { fontSize: 13, color: '#666' },
  rowDetail: { fontSize: 15, fontWeight: '600' },
  btn: { paddingHorizontal: 8, paddingVertical: 6 },
  restoreText: { color: '#1a6fd4', fontSize: 14 },
  deleteText: { color: '#c00', fontSize: 14 },
});
