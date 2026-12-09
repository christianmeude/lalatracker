import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addEntry } from '@/db/client';
import { nowStamp } from '@/lib/format';
import { Fonts, Paper, Radius, Type } from '@/constants/theme';

const TYPES = ['CASH', 'GCASH', 'WALLET'] as const;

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
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Net Fare (₱)</Text>
        <TextInput
          style={styles.bigInput}
          keyboardType="decimal-pad"
          value={net}
          onChangeText={setNet}
          placeholder="0.00"
          placeholderTextColor={Paper.textSecondary}
        />
        <Text style={styles.label}>Tip (₱)</Text>
        <TextInput
          style={styles.bigInput}
          keyboardType="decimal-pad"
          value={tip}
          onChangeText={setTip}
          placeholder="0.00"
          placeholderTextColor={Paper.textSecondary}
        />
        <Text style={styles.label}>Transaction type</Text>
        <View style={styles.chips}>
          {TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(type === t ? null : t)}
              style={[styles.chip, type === t && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: type === t }}>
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
              style={[styles.chip, tipDest === t && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: tipDest === t }}>
              <Text style={[styles.chipText, tipDest === t && styles.chipTextActive]}>
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Payment value (₱)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={payment}
          onChangeText={setPayment}
          placeholder="0.00"
          placeholderTextColor={Paper.textSecondary}
        />
        <Text style={styles.label}>Deduction (₱)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={deduction}
          onChangeText={setDeduction}
          placeholder="0.00"
          placeholderTextColor={Paper.textSecondary}
        />
        <Pressable style={styles.save} onPress={save} accessibilityRole="button">
          <Text style={styles.saveText}>Save entry</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Paper.slip },
  form: { padding: 16, paddingBottom: 32 },
  label: { ...Type.meta, color: Paper.textSecondary, marginTop: 16, marginBottom: 4 },
  bigInput: {
    fontFamily: Fonts.displayHeavy,
    fontSize: 32,
    lineHeight: 38,
    color: Paper.text,
    backgroundColor: Paper.background,
    borderWidth: 1,
    borderColor: Paper.rule,
    borderRadius: Radius.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 64,
  },
  input: {
    fontFamily: Fonts.monoMedium,
    fontSize: 18,
    lineHeight: 24,
    color: Paper.text,
    backgroundColor: Paper.background,
    borderWidth: 1,
    borderColor: Paper.rule,
    borderRadius: Radius.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 56,
  },
  chips: { flexDirection: 'row', gap: 8, marginTop: 4 },
  chip: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Paper.rule,
    backgroundColor: Paper.background,
  },
  chipActive: { backgroundColor: Paper.backgroundSelected, borderColor: Paper.backgroundSelected },
  chipText: { ...Type.chip, color: Paper.text },
  chipTextActive: { color: Paper.onInk },
  save: {
    backgroundColor: Paper.backgroundSelected,
    borderRadius: Radius.card,
    minHeight: 60,
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { color: Paper.onInk, fontSize: 17, fontWeight: '700' },
});
