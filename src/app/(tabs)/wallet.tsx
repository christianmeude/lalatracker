import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addWalletMovement, getWalletBalance, listWallet, type WalletRow } from '@/db/client';
import { nowStamp, peso } from '@/lib/format';
import { Fonts, Paper, Radius, Type } from '@/constants/theme';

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
      <View style={styles.hero}>
        <Text style={styles.balance}>{peso(balance)}</Text>
      </View>

      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="Amount (₱)"
          placeholderTextColor={Paper.textSecondary}
          value={amount}
          onChangeText={setAmount}
        />
        <Pressable style={styles.addBtn} onPress={() => add(1)} accessibilityRole="button">
          <Text style={styles.addText}>+ Add</Text>
        </Pressable>
        <Pressable style={styles.outBtn} onPress={() => add(-1)} accessibilityRole="button">
          <Text style={styles.outText}>− Out</Text>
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
  safe: { flex: 1, backgroundColor: Paper.walletStock },
  hero: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Paper.rule,
  },
  balance: { ...Type.hero, color: Paper.text },
  addRow: { flexDirection: 'row', gap: 8, padding: 12 },
  input: {
    flex: 1,
    minHeight: 56,
    fontFamily: Fonts.monoMedium,
    fontSize: 18,
    color: Paper.text,
    backgroundColor: Paper.slip,
    borderWidth: 1,
    borderColor: Paper.rule,
    borderRadius: Radius.input,
    paddingHorizontal: 14,
  },
  addBtn: {
    minHeight: 56,
    justifyContent: 'center',
    backgroundColor: Paper.backgroundSelected,
    borderRadius: Radius.input,
    paddingHorizontal: 18,
  },
  addText: { color: Paper.onInk, fontSize: 16, fontWeight: '700' },
  outBtn: {
    minHeight: 56,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Paper.stamp,
    borderRadius: Radius.input,
    paddingHorizontal: 18,
    backgroundColor: Paper.slip,
  },
  outText: { color: Paper.stamp, fontSize: 16, fontWeight: '700' },
  list: { padding: 12, gap: 8 },
  empty: { textAlign: 'center', marginTop: 32, color: Paper.textSecondary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderWidth: 1,
    borderColor: Paper.rule,
    backgroundColor: Paper.slip,
    borderRadius: Radius.card,
    padding: 12,
    minHeight: 56,
  },
  rowAmount: { ...Type.amount, fontSize: 19, color: Paper.text },
  negative: { color: Paper.stamp },
  rowDate: { ...Type.meta, color: Paper.textSecondary },
});
