# Delivery Tracker — data inventory (pulled 2026-09-17, phone untouched)

Method: `adb exec-out run-as com.example.deliverytracker cat …` per file,
binary-safe stream copy to `backup/`. First attempt via PowerShell `>`
redirection produced UTF-16-mangled copies — detected via header check,
re-pulled, verified `SQLite format 3` magic on all three DBs. Phone was
only read from: no backup/restore, no clears, no reinstalls. The planned
`adb backup` was skipped as redundant — `run-as` achieved full coverage
(all 572 K of app data) and a backup would have needed a phone tap for
zero additional bytes.

Device totals: `du -sh /data/data/com.example.deliverytracker` = 572 K.

## Databases (all in `backup/`, git-ignored — real earnings data)

| File | Table | Rows | Era |
| ---- | ----- | ---- | --- |
| `databases__deliveries.db` (24,576 B) | `entries` | 29 | gen 1: `ID, NET, TIP, GROSS, DATE, DELETED, NET_SOURCE, TIP_SOURCE, PAYMENT, TRANSACTION_TYPE, TIP_DESTINATION, DEDUCTION_AMOUNT` |
| `databases__deliveries.db` | `wallet` | 23 | gen 1: `ID, AMOUNT, DATE` (negative amounts = payouts) |
| `databases__deliveryEntries.db` (20,480 B) | `entries` | 19 | gen 2: `_id, date, net, tip, gross, payment_amount, transaction_type, tip_destination, deduction_amount, is_deleted` |
| `databases__delivery_tracker_room.db` (32,768 B + 432,632 B WAL) | `delivery_entries_table` | 150 | gen 3 (current, Room): `_id, date_string, payment_value, net_amount, tip_amount, transaction_type, tip_destination, deduction_value, is_deleted_flag` |

- Three schema generations = the app was rewritten twice (SQLiteOpenHelper
  → SQLiteOpenHelper v2 → Room). Old DBs were left behind, not migrated.
- `is_deleted` / `is_deleted_flag` / `DELETED` columns power the Recycle Bin
  (soft delete). Observed `transaction_type` values: `CASH`, `WALLET`.
- Date range in samples: 2025-06-29 → 2025-08-31 (WAL date). Currency: ₱.
- Full schemas + row counts: `notes/inspect-dbs.cjs` (re-runnable;
  reads the local copies read-only).

## Other files

- `files__rList` (123 B), `files__profileInstalled` (24 B) — framework
  install markers, no user data.
- `shared_prefs__android.app.ActivityThread.IDS.xml` — framework process
  ID map (`IDSCount=10`), no user data.
- `no_backup/` empty. Journals are 0 B.

## Correction to earlier belief

The app was described as having "no database" — it has three. All
user data is SQLite (plus Room WAL). Nothing lives in shared_prefs.

## Expo rebuild: storage decision (from this inventory)

**expo-sqlite**, not AsyncStorage: relational rows (150 + history),
numeric aggregation (totals header), soft-delete flags, date-range
filtering — all SQL-shaped. Seed script imports the Room table
(`delivery_entries_table`, `is_deleted_flag = 0` rows) as v0 content;
gen-1/gen-2 DBs stay as local reference only.
