# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Primary: solo PH delivery rider (successor to native "Delivery Tracker" user). Logs each delivery's earnings right after the job and checks totals by All / 7 days / 30 days / custom YYYY-MM-DD range. Also tracks wallet cash-in / cash-out balance as the same person.

## Product Purpose

Offline-first personal earnings ledger for delivery work. Rebuilds the side-loaded native Delivery Tracker (`com.example.deliverytracker`) as Expo Lalatracker (`com.christianmeude.lalatracker`) with parity of the daily workflow: fast entry, accurate peso totals header, date filtering, recycle bin, wallet ledger. Success is complete local history and trustworthy net / tips / gross sums with no backend, auth, or permissions.

## Positioning

A faithful rebuild that preserves real SQLite history (3 schema generations, ~150 current Room rows plus older generations as reference) with the rider-specific model generic trackers lack: net fare + tip (gross = net + tip), payment value, CASH/WALLET transaction type, tip destination, deduction value, and separate wallet ledger — all local via expo-sqlite.

## Operating Context

Workflows: add entry (net, tip, payment value, transaction type, tip destination, deduction) → list with totals header → filter by preset or custom range → soft-delete to Recycle Bin → restore or purge; wallet add / out with timestamp and balance.
Environments: Android-first, offline, no permissions; local `lalatracker.db` via expo-sqlite; iOS and static web are secondary Expo outputs, not the design target.
History: original APK installed 2025-06-28 via wireless debugging, never via Play Store; old DBs left behind unmigrated, seed imports Room `delivery_entries_table` where `is_deleted_flag = 0`.

## Capabilities and Constraints

Confirmed parity scope: entry list with peso totals header (net / tips / gross); add-entry form (net fare, tip, payment value, CASH/WALLET, tip destination, deduction); date-range filter; Recycle Bin (soft-delete, restore, permanent delete); wallet ledger (amounts in/out with timestamps); offline-first, no auth, no backend, no permissions required.
Terminology: Net, Tip, Gross (= net + tip), Payment value, Transaction type (CASH/WALLET), Tip destination, Deduction, Wallet balance, Recycle Bin.
Undecided: whether iOS and web outputs remain supported or Android becomes the sole target.

## Brand Commitments

Name: Lalatracker (slug/scheme `lalatracker`), successor to launcher label "Delivery Tracker". Existing assets in `assets/images/` (icon, adaptive icon, splash, favicon) are incumbent constraints. No confirmed voice, personality, or new identity direction.

## Evidence on Hand

Real data in git-ignored `backup/` (3 SQLite DBs + WAL, verified `SQLite format 3`): `databases__delivery_tracker_room.db` (150 rows, gen 3 current), `databases__deliveryEntries.db` (19 rows, gen 2), `databases__deliveries.db` (29 entries + 23 wallet rows, gen 1). Inventories: `notes/data-inventory.md`, `notes/apk-inventory.md`, `apk/base.apk` (11,552,362 B, SHA-256 `CCE4B214DFBA489C7D0768F3EFC9DA20024060674C83A33FEB121B91B944DA4D`). Seed: `src/db/seed.ts` imports Room table. No testimonials, customers, benchmarks, pricing, or press — future work must not fabricate them.

## Product Principles

1. Local truth first: history and totals live on-device and survive rewrites.
2. Entry speed over richness: log a delivery in seconds with decimal-pad inputs.
3. Sums must reconcile: net + tip = gross, wallet balance = sum of movements.
4. Soft-delete, never surprise-delete: recycle bin with restore before purge.
5. No backend creep: no auth, sync, permissions, or network dependency for core use.
