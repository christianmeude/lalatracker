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
