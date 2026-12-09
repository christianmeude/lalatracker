---
target: critique ledger screen
total_score: 21
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
target_identity: "file:C:\\Users\\Christian\\Projects\\lalatracker\\src\\app\\(tabs)\\index.tsx"
target_fingerprint: "sha256:b95b4f20aebb0766918da18199db9fb75e49a79efda58aabe0069f80e6de1515"
target_path: "C:\\Users\\Christian\\Projects\\lalatracker\\src\\app\\(tabs)\\index.tsx"
timestamp: 2026-09-19T16-45-11Z
slug: src-app-tabs-index-tsx
---
Method: degraded single-context (no sub-agent tool exposed)

## Design Health Score — ledger (`src/app/(tabs)/index.tsx`)

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Active chip + cell shown, but scrolled list never echoes which bucket is shown |
| 2 | Match System / Real World | 3 | Net/Tip/Gross + peso copy is fluent; GCASH appears in UI but not in PRODUCT terminology |
| 3 | User Control and Freedom | 3 | Delete confirms + bin restores, but no one-tap "back to today / clear bucket" |
| 4 | Consistency and Standards | 2 | Green/blue/brown method edges drift from DESIGN.md ledger palette |
| 5 | Error Prevention | 3 | Destructive action confirms; bucket fallback prevents empty selection |
| 6 | Recognition Rather Than Recall | 2 | Bucket labels (`Wk Aug 12`) force recall; no Today badge |
| 7 | Flexibility and Efficiency | 1 | One rigid path: linear carousel scan, no search or bulk |
| 8 | Aesthetic and Minimalist Design | 2 | Hero + chips + carousel + 3 subtotal cards stack before first entry |
| 9 | Error Recovery | 2 | `No entries in this bucket.` names state but offers no next step |
| 10 | Help and Documentation | 1 | No contextual help or empty-state guidance |
| **Total** | | **21/40** | **Acceptable** |

## Design Specificity Verdict

Ledger reads as the Rider's Ledger at the hero (Bitter struck gross, mono Net/Tips beneath, cream stock, hairline rule) — authored, not interchangeable. It drifts below the hero: method edge tints (green/blue/brown) and the carousel-cell strip are generic dashboard language, not ledger-book language. Missed character: no till-tape day grouping emphasis, no struck/active stamp language on the bucket strip beyond an ink fill.

**Deterministic scan:** `impeccable detect --json src/app/(tabs)/index.tsx` → 0 findings (exit 0); whole `(tabs)` dir → 0 findings. Detector caught nothing the eye missed; the clipping is a runtime layout/font-metric failure, not a static token violation.

**Visual overlays:** no browser automation is exposed in this session, so no live overlay was injected. No user-visible overlay exists. Assessment is source + token inspection only.

## Overall Impression

Computations are trustworthy (buckets, totals, by-method reconcile) but the screen spends ~420dp of vertical budget before the first entry, and peso Texts have no shrink/wrap guardrails — so on narrow phones and at font-scale 1.3 the exact thing the rider came for (amounts, bucket labels, row figures) is what clips. Biggest opportunity: collapse the pre-list stack and give every peso figure a clipping contract.

## What's Working

- **Struck hero with visible reconciliation.** Gross at display scale with `NET · TIPS` beneath obeys the Struck Sum rule; sums reconcile visibly.
- **Day-grouped tape with rules.** `dayLabel` + full-width rule gives scannable sections; FAB clearance (96px) and elevation follow the brief.
- **Safe destructive flow.** Delete confirms, bin restores — soft-delete, never surprise-delete holds.

## Priority Issues

- **[P1] Pre-list stack squeezes the SectionList into a clipped slot.** Hero (~100dp) + chips (~60dp) + carousel (~80dp) + 3 subtotal cards (~200dp+) are all fixed siblings above the list in one flex column. On a 640dp-usable phone the list gets ~200dp; at font-scale 1.3 the cards grow and the list slot clips. Why it matters: entries — the confirmation the job landed — fall below the fold or render half-visible. Fix: make hero + filters sticky header of the SectionList (ListHeaderComponent), collapse method subtotals into one expandable strip or horizontal chips. Suggested command: `/impeccable layout`
- **[P1] Hero gross has no overflow contract and a tight 44/48 Bitter line.** `peso()` at 44px ExtraBold with lineHeight 48 (1.09) clips descenders on Android (font padding) and long totals (`₱1,234,567.89`) overflow horizontally with no `adjustsFontSizeToFit`, `numberOfLines`, or `ellipsizeMode`. Why it matters: the screen's single most important number is the one that clips. Fix: `numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}`, `lineHeight` ≥ 52 on Android or `includeFontPadding:false`, right-align-safe. Suggested command: `/impeccable typeset`
- **[P1] Entry `rowTop` uses baseline alignment with no shrink on the amount.** `alignItems:'baseline'` + `space-between` + `rowAmount` (22px mono bold, no `flexShrink`/`numberOfLines`) vs `rowTime` means long amounts push the time out or clip on 320dp widths / font-scale 1.3; `subDetail` (`net ₱… · tip ₱…`) and `rowMeta` similarly have no single-line ellipsize, so they wrap and grow cards unpredictably. Why it matters: arm's-length daylight scan fails exactly when numbers get big. Fix: `alignItems:'center'`, `rowTime` fixed width, `rowAmount flexShrink:1 numberOfLines={1}`, `subDetail/rowMeta numberOfLines={1} ellipsizeMode="tail"`. Suggested command: `/impeccable adapt`
- **[P2] Bucket carousel is unbounded with no Today anchor.** Day granularity can emit 30+ cells; labels (`Aug 31`, `Wk Aug 12`) never badge Today/selected-range, and the scrolled list never repeats the bucket context. High working-memory + minimal-choices failure. Fix: badge current bucket, cap initial window with "see all", echo `Showing {label} — {gross}` above the list. Suggested command: `/impeccable clarify`
- **[P2] Method edge hues break the Stock/Stamp rules.** CASH green / GCASH blue / WALLET brown edges + tints are outside DESIGN.md (ink, paper, slip, warm gray, stamp red, ledger rule, wallet/bin stocks). Stamp red stays delete-only (good), but the new hues read as generic dashboard accents. Fix: replace edges with ink-weight or rule-weight coding, keep method identity in mono label only; reserve tint for wallet/bin screens. Suggested command: `/impeccable colorize`

## Persona Red Flags

- **Casey (Distracted Mobile User, one-handed, daylight, gloves):** primary actions are reachable (FAB bottom-right) but bucket strip + 3 subtotal cards demand precise horizontal scrolling and fine taps up top, outside the thumb zone; long peso strings clip at arm's length; no state echo after interruption ("which bucket was I in?").
- **Sam (Accessibility, font-scale / screen reader):** `fontScale 1.3` (per Android verification) grows hero/cards but list slot does not yield — clipping; touch targets pass (48dp chips/buttons) but bucket cells rely on color-fill selected state plus small mono labels with no `accessibilityHint`; baseline-aligned amounts may announce out of order.
- **Riley (Stress Tester):** empty bucket shows `No entries in this bucket.` with no recovery path; `UNKNOWN/UNTAGGED` row appears only when gross > 0 (layout shift); very large totals and long `tip → destination · paid · deduction` meta strings have no truncation contract — the reported clip.

## Minor Observations

- `gap` in `contentContainerStyle` + `marginRight:8` double-spaces carousel cells on some RN versions; pick one.
- `deleteBtn` is text-only red `Delete` — meets Stamp Red rule but sits 8dp from row edge with `hitSlop={12}`; consider explicit affordance at glove scale.
- GCASH exists in `METHOD_ORDER` but PRODUCT.md names only CASH/WALLET — confirm whether GCASH is parity or scope creep.

## Questions to Consider

- What if the hero + one expandable breakdown were the only pre-list content, and the carousel lived inside it?
- Does the rider need per-method subtotals on every visit, or only when methods differ in the active bucket?
- What would a confident Today-first version look like — open on today, with history one deliberate tap away?
