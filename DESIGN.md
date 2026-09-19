---
name: Lalatracker
description: Offline-first delivery earnings ledger with a paper ledger-book visual world.
colors:
  ink: "#1F1B16"
  paper: "#FAF6EF"
  slip: "#FFFFFF"
  warm-gray: "#6B6257"
  stamp-red: "#B92B1F"
  ledger-rule: "#E3DACA"
  wallet-stock: "#EDF1E3"
  bin-stock: "#F8E9E2"
  on-ink: "#FAF6EF"
typography:
  display:
    fontFamily: "Bitter-ExtraBold"
    fontSize: "44px"
    fontWeight: 800
    lineHeight: 1.09
  title:
    fontFamily: "Bitter-Bold"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.17
  amount:
    fontFamily: "RobotoMono-Bold"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.18
  body:
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.5
  figure:
    fontFamily: "RobotoMono-Medium"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.43
  meta:
    fontFamily: "RobotoMono-Regular"
    fontSize: "13px"
    lineHeight: 1.38
  chip:
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.43
  stamp:
    fontFamily: "RobotoMono-Bold"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "1.5px"
rounded:
  pill: "20px"
  card: "10px"
  input: "8px"
  fab: "28px"
spacing:
  screen: "16px"
  list: "12px"
  gap: "8px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.card}"
    padding: "20px 16px"
    height: "60px"
  fab:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.fab}"
    padding: "14px 22px"
  chip:
    backgroundColor: "{colors.slip}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "12px 18px"
  chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.pill}"
    padding: "12px 18px"
  card-row:
    backgroundColor: "{colors.slip}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "12px"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.input}"
    padding: "12px 14px"
  big-input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.input}"
    padding: "12px 14px"
---

# Design System: Lalatracker

## Overview

**Creative North Star: "The Rider's Ledger"**

This is a working rider's account book, not a fintech dashboard. Warm cream paper grounds every surface, ink-black struck numerals carry the money, and a single stamp red handles destruction and voiding. The personality is warm and honest: proud of earned pesos, allergic to decoration that slows logging a delivery. Density is high where money is scanned (day-grouped till-tape rows) and calm where money is decided (hero sums with quiet beneath). Nothing may stand between the rider and the totals; the interface reads at arm's length, in daylight, with gloves on.

**Key Characteristics:**
- Paper stocks map territory: cream ledger, white slip, green-tint wallet, pink bin.
- Sums are struck, not decorated: heaviest weight, largest size, no label above.
- Every peso figure is tabular mono; every timestamp is small mono.
- Flat surfaces, hairline rules, one stamp red.

## Colors

Ledger-book palette: warm ink on cream paper, one red stamp, tints that name each sheet.

### Primary
- **Warm Ink** (#1F1B16): hero sums, struck chips, FAB, save stamp, primary buttons. The voice of money decided.
- **Cream Paper** (#FAF6EF): ledger ground and default screen stock.

### Secondary
- **Till White** (#FFFFFF): slip cards, rows, inputs, chips at rest. Content floats on paper, never shadowed.

### Tertiary
- **Stamp Red** (#B92B1F): deletes, negative wallet figures, voided stamps, the −Out outline. Destruction and outflow only.

### Neutral
- **Warm Gray** (#6B6257): secondary text, placeholders, meta. Always warm-tinted, never neutral gray.
- **Ledger Rule** (#E3DACA): hairlines, dividers, chip borders, input borders.
- **Money Sheet** (#EDF1E3): wallet stock, header included.
- **Voided Slip** (#F8E9E2): recycle bin stock, header included.
- **On-Ink Cream** (#FAF6EF): text on ink fills.

### Named Rules
**The Stamp Red Rule.** Stamp red marks destruction, outflow, and voiding. It never carries body text, brand, or success.
**The Stock Maps Territory Rule.** Ledger is cream, add-entry is white slip, wallet is green-tint, bin is pink. Headers wear the same stock as their content; no cream band floats over a tinted sheet.

## Typography

**Display Font:** Bitter ExtraBold / Bold (bundled offline, OFL)
**Body Font:** System sans (medium weight for values-adjacent copy)
**Label/Mono Font:** Roboto Mono Regular / Medium / Bold (bundled offline, OFL)

**Character:** Typewriter-ledger lineage. Bitter strikes the sums a rider checks; Roboto Mono tallies every figure and timestamp with true tabular alignment Android's system Roboto cannot guarantee.

### Hierarchy
- **Display** (800, 44px, 1.09): struck hero sums — ledger gross, wallet balance — plus nothing else.
- **Title** (700, 24px, 1.17): screen headers (Ledger, Wallet, Recycle Bin, Add Entry).
- **Amount** (mono 700, 22px, 1.18): hull-scale entry amounts, right-aligned in ledger rows.
- **Body** (500, 16px, 1.5): values-adjacent copy, FAB and save labels at 16–17px bold.
- **Figure** (mono 500, 14px, 1.43): Net/Tip subordinate lines, day labels.
- **Meta** (mono 400, 13px, 1.38): times, transaction meta, timestamps.
- **Chip** (600, 14px, 1.43): stamped tabs and filter labels.
- **Stamp** (mono 700, 12px, 1.5px tracking, uppercase): voided DELETED stamps.

### Named Rules
**The Struck Sum Rule.** The hero sum is the largest ink on the sheet at display scale. No label sits above it; subordinate Net/Tips figures sit beneath in small mono.
**The Tabular Figures Rule.** Every peso amount renders in Roboto Mono. Figures align down a list edge; system sans never carries money.

## Layout

Single-column ledger composition on every surface: hero band (display sum, bottom hairline rule), control row (stamped chips or twin stamps), then day-grouped or tape-ordered rows. Gutter is 16px screens, 12px lists, 8px gaps; more air above the hero (20px top) than below it (16px). Day groups head each section with a mono label trailed by a full-width rule. Portrait Android-first; the FAB docks bottom-right over the ledger list, which carries 96px bottom clearance.

## Elevation & Depth

Flat by default. Depth comes from stock changes (slip cards on paper ground) and 1px ledger rules, never shadows.

**The Flat-By-Default Rule.** Surfaces are flat at rest. The single exception is the ledger FAB, which carries Android `elevation: 4` so it floats over the tape; nothing else lifts.

## Shapes

Soft-paper geometry: pill tabs (20px) for filters and type selectors, slip cards (10px) for rows and the save stamp, small-radius fields (8px) for inputs, full capsule (28px) for the FAB. Voided stamps are near-square (4px) with a 1.5px stamp-red border, rotated −4deg out of register. Borders are always 1px ledger-rule, except the −Out stamp (1.5px stamp-red) and voided stamps.

## Components

### Buttons
- **Shape:** slip-card radius (10px), 60px tall save stamp, full width.
- **Primary:** ink fill, on-ink cream text at 17px bold.
- **−Out:** slip fill, 1.5px stamp-red border, stamp-red 16px bold text.
- **Restore:** ink fill, on-ink text at 14px bold; purge stays quiet red text beside it.

### Chips
- **Style:** slip fill, 1px rule border, pill radius, 48px minimum height, ink 14px semibold text.
- **State:** active chip is struck — ink fill, on-ink text, border to ink.

### Cards / Containers
- **Corner Style:** slip-card radius (10px).
- **Background:** till white on paper ground; wallet rows on money sheet, bin rows on voided slip.
- **Shadow Strategy:** none, per the Flat-By-Default Rule.
- **Border:** 1px ledger-rule.
- **Internal Padding:** 12px; rows breathe with 2px internal gaps.

### Inputs / Fields
- **Style:** paper fill, 1px rule border, 8px radius; entry-scale Net/Tip at 32px Bitter ExtraBold, footnote payment/deduction at 18px mono medium.
- **Focus:** system default focus on cream; no custom glow (flat world).
- **Placeholder:** warm gray mono at matching size.

### Navigation
- Text-only bottom tabs: mono 12px labels, ink active, warm gray inactive, on the screen's own stock with a top rule. Headers are Bitter 22px ink on the screen's stock with no shadow. The add-entry modal keeps the system back affordance and a Bitter title.

### Voided Stamp
- Stamp-red 1.5px bordered box, 4px radius, −4deg rotation, 10px tracked mono caps reading DELETED. Dimmed slip (85% opacity) behind it. Readable figures stay legible under the stamp.

## Do's and Don'ts

### Do:
- **Do** render every peso figure in Roboto Mono and every hero sum in Bitter ExtraBold at 44px.
- **Do** keep headers on the same stock as their screen (cream, money sheet, voided slip).
- **Do** reserve stamp red for delete, outflow, negatives, and voided stamps.
- **Do** hold 48dp minimum touch targets with 8dp separation.
- **Do** let sums reconcile visibly: gross struck, net plus tips beneath.

### Don't:
- **Don't** put a label or kicker above the hero sum — the number is the heading.
- **Don't** lift cards with shadows; the FAB's elevation is the only exception.
- **Don't** carry money in system sans or tabular figures in proportional type.
- **Don't** mix stocks: no cream header over a tinted sheet, no white modal chrome over paper without a rule.
- **Don't** invent testimonials, prices, or claims anywhere in the UI; seed copy is product truth only.
