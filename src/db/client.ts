import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

/** Singleton database, migrated on first open. */
export function getDb(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync('lalatracker.db');
    db.execSync(`
      CREATE TABLE IF NOT EXISTS delivery_entries (
        _id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        date_string TEXT,
        payment_value REAL NOT NULL DEFAULT 0.0,
        net_amount REAL NOT NULL,
        tip_amount REAL NOT NULL,
        transaction_type TEXT,
        tip_destination TEXT,
        deduction_value REAL NOT NULL DEFAULT 0.0,
        is_deleted INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS wallet (
        _id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        amount REAL NOT NULL,
        date_string TEXT NOT NULL
      );
    `);
  }
  return db;
}

export interface DeliveryEntry {
  _id: number;
  date_string: string | null;
  payment_value: number;
  net_amount: number;
  tip_amount: number;
  transaction_type: string | null;
  tip_destination: string | null;
  deduction_value: number;
  is_deleted: number;
}

export interface WalletRow {
  _id: number;
  amount: number;
  date_string: string;
}

export interface NewEntry {
  date: string;
  payment: number;
  net: number;
  tip: number;
  transactionType: string | null;
  tipDestination: string | null;
  deduction: number;
}

function rangeClause(start: string | null, end: string | null): { sql: string; params: string[] } {
  const parts: string[] = [];
  const params: string[] = [];
  if (start) {
    parts.push(`substr(date_string, 1, 10) >= ?`);
    params.push(start);
  }
  if (end) {
    parts.push(`substr(date_string, 1, 10) <= ?`);
    params.push(end);
  }
  return { sql: parts.length ? ` AND ${parts.join(' AND ')}` : '', params };
}

export function listEntries(start: string | null, end: string | null): DeliveryEntry[] {
  const { sql, params } = rangeClause(start, end);
  return getDb().getAllSync<DeliveryEntry>(
    `SELECT * FROM delivery_entries WHERE is_deleted = 0${sql} ORDER BY date_string DESC, _id DESC`,
    params
  );
}

export function listDeleted(): DeliveryEntry[] {
  return getDb().getAllSync<DeliveryEntry>(
    `SELECT * FROM delivery_entries WHERE is_deleted = 1 ORDER BY date_string DESC, _id DESC`
  );
}

export function getTotals(
  start: string | null,
  end: string | null
): { net: number; tips: number; gross: number } {
  const { sql, params } = rangeClause(start, end);
  const row = getDb().getFirstSync<{ net: number; tips: number; gross: number }>(
    `SELECT COALESCE(SUM(net_amount), 0) AS net,
            COALESCE(SUM(tip_amount), 0) AS tips,
            COALESCE(SUM(net_amount + tip_amount), 0) AS gross
       FROM delivery_entries WHERE is_deleted = 0${sql}`,
    params
  );
  return row ?? { net: 0, tips: 0, gross: 0 };
}

export function addEntry(e: NewEntry): void {
  getDb().runSync(
    `INSERT INTO delivery_entries
       (date_string, payment_value, net_amount, tip_amount, transaction_type, tip_destination, deduction_value, is_deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
    [e.date, e.payment, e.net, e.tip, e.transactionType, e.tipDestination, e.deduction]
  );
}

export function softDelete(id: number): void {
  getDb().runSync(`UPDATE delivery_entries SET is_deleted = 1 WHERE _id = ?`, [id]);
}

export function restoreEntry(id: number): void {
  getDb().runSync(`UPDATE delivery_entries SET is_deleted = 0 WHERE _id = ?`, [id]);
}

export function purgeEntry(id: number): void {
  getDb().runSync(`DELETE FROM delivery_entries WHERE _id = ?`, [id]);
}

export function listWallet(): WalletRow[] {
  return getDb().getAllSync<WalletRow>(
    `SELECT * FROM wallet ORDER BY date_string DESC, _id DESC`
  );
}

export function getWalletBalance(): number {
  const row = getDb().getFirstSync<{ balance: number }>(
    `SELECT COALESCE(SUM(amount), 0) AS balance FROM wallet`
  );
  return row?.balance ?? 0;
}

export function addWalletMovement(amount: number, date: string): void {
  getDb().runSync(`INSERT INTO wallet (amount, date_string) VALUES (?, ?)`, [amount, date]);
}
