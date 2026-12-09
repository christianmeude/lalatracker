/**
 * The Rider's Ledger — paper-world token source (single source of truth).
 *
 * Warm cream stocks, warm ink, one stamp red. Paper-first light scheme;
 * the dark scheme exists as a hook fallback only (screens render light).
 *
 * Fonts are bundled offline in `assets/fonts/` (OFL — see OFL-*.txt):
 * Bitter (slab, typewriter-ledger lineage) for struck display sums,
 * Roboto Mono (true tabular figures on Android) for all peso figures.
 */

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1F1B16',
    background: '#FAF6EF',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#1F1B16',
    textSecondary: '#6B6257',
    stamp: '#B92B1F',
    rule: '#E3DACA',
    slip: '#FFFFFF',
    walletStock: '#EDF1E3',
    binStock: '#F8E9E2',
    onInk: '#FAF6EF',
  },
  dark: {
    text: '#F5EFE3',
    background: '#171310',
    backgroundElement: '#221C15',
    backgroundSelected: '#F5EFE3',
    textSecondary: '#A89C88',
    stamp: '#E0654F',
    rule: '#3A322A',
    slip: '#221C15',
    walletStock: '#1C2118',
    binStock: '#251B18',
    onInk: '#171310',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export type Scheme = keyof typeof Colors;

export const Paper = Colors.light;

export const Fonts = {
  display: 'Bitter-Bold',
  displayHeavy: 'Bitter-ExtraBold',
  displaySemi: 'Bitter-SemiBold',
  mono: 'RobotoMono-Regular',
  monoMedium: 'RobotoMono-Medium',
  monoBold: 'RobotoMono-Bold',
} as const;

/** Material-mapped type roles. Peso figures always use a mono role. */
export const Type = {
  hero: { fontFamily: Fonts.displayHeavy, fontSize: 44, lineHeight: 48 },
  title: { fontFamily: Fonts.display, fontSize: 24, lineHeight: 28 },
  amount: { fontFamily: Fonts.monoBold, fontSize: 22, lineHeight: 26 },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '500' as const },
  figure: { fontFamily: Fonts.monoMedium, fontSize: 14, lineHeight: 20 },
  meta: { fontFamily: Fonts.mono, fontSize: 13, lineHeight: 18 },
  chip: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  stampLabel: {
    fontFamily: Fonts.monoBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.5,
  },
} as const;

export const Radius = {
  pill: 20,
  card: 10,
  input: 8,
  fab: 28,
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/**
 * Method routing colors — restored from the old version's identity
 * (each payment method owned a color), adapted to the ledger world:
 * used as a 4px card edge, carousel dot, and subtotal-row accent —
 * never as a full card fill. All hues avoid the stamp-red family,
 * which stays delete-only.
 */
export const Method = {
  CASH: { edge: '#4E7A44', tint: '#EBF0E2' },
  GCASH: { edge: '#2F6F9E', tint: '#E3EEF6' },
  WALLET: { edge: '#8A6D3B', tint: '#F3EBD8' },
  UNKNOWN: { edge: '#6B6257', tint: '#FFFFFF' },
} as const;

export type MethodKey = keyof typeof Method;

/** Resolve any stored transaction_type to a Method token entry. */
export function methodOf(t: string | null | undefined): (typeof Method)[MethodKey] {
  if (t === 'CASH' || t === 'GCASH' || t === 'WALLET') return Method[t];
  return Method.UNKNOWN;
}

/** Tip chip: ink pill so the tip reads as money with a different destination. */
export const TipChip = {
  background: '#1F1B16',
  text: '#FAF6EF',
} as const;
