import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addWalletMovement, getWalletBalance, listWallet, type WalletRow } from '@/db/client';
import { nowStamp, peso } from '@/lib/format';

function num(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export default function WalletScreen() {
  const [rows, setRows] = useState<WalletRow[]>([]);
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState('');

  const reload = useCallback(() => {
    setRows(listWallet());
    setBalance(getWalletBalance());
  }, []);
  useFocusEffect(reload);

  const add = (sign: 1 | -1) => {
    const v = num(amount) * sign;
    if (!v) {
      Alert.alert('Nothing to add', 'Enter an amount first. Use − for payouts.');
      return;
    }
    addWalletMovement(v, nowStamp());
    setAmount('');
    reload();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.balance}>
        <Text style={styles.balanceLabel}>Wallet balance</Text>
        <Text style={styles.balanceValue}>{peso(balance)}</Text>
      </View>

      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="Amount (₱)"
          value={amount}
          onChangeText={setAmount}
        />
        <Pressable style={styles.addBtn} onPress={() => add(1)}>
          <Text style={styles.addText}>+ Add</Text>
        </Pressable>
        <Pressable style={styles.addBtn} onPress={() => add(-1)}>
          <Text style={styles.addText}>− Out</Text>
        </Pressable>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No wallet movements yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={[styles.rowAmount, item.amount < 0 && styles.negative]}>
              {peso(item.amount)}
            </Text>
            <Text style={styles.rowDate}>{item.date_string}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  balance: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e5e5' },
  balanceLabel: { fontSize: 13, color: '#666' },
  balanceValue: { fontSize: 28, fontWeight: '700' },
  addRow: { flexDirection: 'row', gap: 8, padding: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
  },
  addBtn: { backgroundColor: '#111', borderRadius: 8, paddingHorizontal: 14, justifyContent: 'center' },
  addText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  list: { padding: 12, gap: 8 },
  empty: { textAlign: 'center', marginTop: 32, color: '#888' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 10,
    padding: 12,
  },
  rowAmount: { fontSize: 16, fontWeight: '600' },
  negative: { color: '#c00' },
  rowDate: { fontSize: 13, color: '#666' },
});
