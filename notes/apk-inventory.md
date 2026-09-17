# Delivery Tracker — APK inventory (ground truth, pulled 2026-09-17)

Source APK: `apk/base.apk` pulled via `adb pull` from
`/data/app/~~klKt89gQukzbulLV-a6ZEQ==/com.example.deliverytracker-v7_F2bCs2baLYp3OTuheRQ==/base.apk`.

- Size: 11,552,362 bytes
- SHA-256: `CCE4B214DFBA489C7D0768F3EFC9DA20024060674C83A33FEB121B91B944DA4D`
- Full resource strings: `apk/strings.txt` (`aapt dump strings`).

## Manifest (`aapt dump badging` + `xmltree AndroidManifest.xml`)

- Package `com.example.deliverytracker`, versionCode 1, versionName 1.0.
- minSdk 24, targetSdk 34, compiled with SDK 34 (Android 14).
- Flags: `testOnly`, `debuggable`, `allowBackup` (no `fullBackupOnly`).
- Permissions: **none** beyond its own
  `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. No location, storage,
  camera, internet, notifications.
- Launcher label `Delivery Tracker` (resolved `0x7f10001d`).
- Default template icon (`mipmap-anydpi-v26/ic_launcher.xml`) — matches
  the default-android-icon seen on the phone.
- Installed 2025-06-28 via `com.android.shell` (wireless debugging),
  last updated 2025-08-11. Never went through the Play Store.

## Components (app classes only; androidx/profileinstaller omitted)

- `MainActivity` (LAUNCHER) — entry list + totals header.
- `RecycleBinActivity` — soft-deleted entries (restore/permanent delete).
- `WalletActivity` — wallet ledger (see `wallet` table).
- `androidx.room.MultiInstanceInvalidationService` — Room is the
  persistence layer (confirms the `delivery_tracker_room.db` lineage).

## UI vocabulary (app strings, `strings.txt` #4–#31)

- Title: `Delivery Tracker`. Totals header:
  `Net Total: ₱0.00 | Tips: ₱0.00 | Gross: ₱0.00` (peso — PH rider context).
- Form fields: `Net Fare`, `Tip`, `Gross`, `Value`.
- Actions: `Add Entry`, `Recycle Bin`.
- `Range start` / `Range end` — date-range filter (Material date-range picker).
- `Open/Close navigation` — navigation drawer hosting the three screens.
- Design system: Material3 (AppBar, bottom sheet, FAB transformation,
  chips, side sheet). System fonts.

## Parity spec for the Expo rebuild (v0)

1. Entry list with peso totals header (net / tips / gross).
2. Add-entry form: net fare, tip, gross, payment value, transaction type
   (CASH/WALLET observed), tip destination, deduction value.
3. Date-range filter on the list.
4. Recycle Bin: soft-delete, restore, permanent delete.
5. Wallet ledger: amounts in/out with timestamps.
6. Offline-first, no auth, no backend, no permissions required.
