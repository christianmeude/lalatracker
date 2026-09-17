import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addEntry } from '@/db/client';
import { nowStamp } from '@/lib/format';

const TYPES = ['CASH', 'WALLET'] as const;

function num(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export default function AddEntryModal() {
  const router = useRouter();
  const [net, setNet] = useState('');
  const [tip, setTip] = useState('');
  const [payment, setPayment] = useState('');
  const [deduction, setDeduction] = useState('');
  const [type, setType] = useState<string | null>(null);
  const [tipDest, setTipDest] = useState<string | null>(null);

  const save = () => {
    const netV = num(net);
    const tipV = num(tip);
    if (!netV && !tipV) {
      Alert.alert('Nothing to save', 'Enter at least a net fare or a tip.');
      return;
    }
    addEntry({
      date: nowStamp(),
      payment: num(payment),
      net: netV,
      tip: tipV,
      transactionType: type,
      tipDestination: tipDest,
      deduction: num(deduction),
    });
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.form}>
        <Text style={styles.label}>Net Fare (₱)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={net}
          onChangeText={setNet}
          placeholder="0.00"
        />
        <Text style={styles.label}>Tip (₱)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={tip}
          onChangeText={setTip}
          placeholder="0.00"
        />
        <Text style={styles.label}>Payment value (₱)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={payment}
          onChangeText={setPayment}
          placeholder="0.00"
        />
        <Text style={styles.label}>Transaction type</Text>
        <View style={styles.chips}>
          {TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(type === t ? null : t)}
              style={[styles.chip, type === t && styles.chipActive]}>
              <Text style={[styles.chipText, type === t && styles.chipTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Tip destination</Text>
        <View style={styles.chips}>
          {TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => setTipDest(tipDest === t ? null : t)}
              style={[styles.chip, tipDest === t && styles.chipActive]}>
              <Text style={[styles.chipText, tipDest === t && styles.chipTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Deduction (₱)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={deduction}
          onChangeText={setDeduction}
          placeholder="0.00"
        />
        <Pressable style={styles.save} onPress={save}>
          <Text style={styles.saveText}>Save entry</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  form: { padding: 16, gap: 4, paddingBottom: 32 },
  label: { fontSize: 13, color: '#666', marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginTop: 4,
  },
  chips: { flexDirection: 'row', gap: 8, marginTop: 6 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#ccc' },
  chipActive: { backgroundColor: '#111', borderColor: '#111' },
  chipText: { fontSize: 14 },
  chipTextActive: { color: '#fff' },
  save: { backgroundColor: '#111', borderRadius: 10, paddingVertical: 14, marginTop: 20, alignItems: 'center' },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
