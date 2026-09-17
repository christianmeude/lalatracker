import { addEntry, addWalletMovement, getDb, type NewEntry } from '@/db/client';
// Generated locally by `node scripts/export-seed.cjs` — git-ignored.
import seedData from '../../seed/seed.json';

interface SeedShape {
  entries: {
    date: string | null;
    payment: number;
    net: number;
    tip: number;
    transactionType: string | null;
    tipDestination: string | null;
    deduction: number;
    deleted: boolean;
  }[];
  wallet: { amount: number; date: string }[];
}

function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/**
 * Imports the phone-backup seed once, on first launch. Idempotent:
 * skips when tables already hold rows.
 */
export function seedIfEmpty(): void {
  const db = getDb();
  const entryCount = db.getFirstSync<{ c: number }>(
    `SELECT COUNT(*) AS c FROM delivery_entries`
  )?.c;
  const walletCount = db.getFirstSync<{ c: number }>(`SELECT COUNT(*) AS c FROM wallet`)?.c;

  const seed = seedData as SeedShape;
  if (!entryCount) {
    for (const e of seed.entries) {
      const entry: NewEntry = {
        date: e.date ?? nowStamp(),
        payment: e.payment,
        net: e.net,
        tip: e.tip,
        transactionType: e.transactionType,
        tipDestination: e.tipDestination,
        deduction: e.deduction,
      };
      addEntry(entry);
      if (e.deleted) {
        const row = db.getFirstSync<{ id: number }>(
          `SELECT _id AS id FROM delivery_entries ORDER BY _id DESC LIMIT 1`
        );
        if (row) db.runSync(`UPDATE delivery_entries SET is_deleted = 1 WHERE _id = ?`, [row.id]);
      }
    }
  }
  if (!walletCount) {
    for (const w of seed.wallet) addWalletMovement(w.amount, w.date);
  }
}
