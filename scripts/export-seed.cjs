// Reads the phone-backup DBs (git-ignored, local only) and writes seed/seed.json
// (also git-ignored) for first-launch seeding of the Expo app.
// Usage: node scripts/export-seed.cjs
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const outDir = path.join(root, 'seed');
fs.mkdirSync(outDir, { recursive: true });

const room = new DatabaseSync(path.join(root, 'backup', 'databases__delivery_tracker_room.db'), {
  readOnly: true,
});
const entries = room
  .prepare(
    `SELECT _id, date_string, payment_value, net_amount, tip_amount,
            transaction_type, tip_destination, deduction_value, is_deleted_flag
       FROM delivery_entries_table ORDER BY _id`
  )
  .all();
room.close();

const gen1 = new DatabaseSync(path.join(root, 'backup', 'databases__deliveries.db'), {
  readOnly: true,
});
const wallet = gen1.prepare(`SELECT ID, AMOUNT, DATE FROM wallet ORDER BY ID`).all();
gen1.close();

const seed = {
  exportedAt: new Date().toISOString(),
  entries: entries.map((r) => ({
    date: r.date_string,
    payment: r.payment_value,
    net: r.net_amount,
    tip: r.tip_amount,
    transactionType: r.transaction_type,
    tipDestination: r.tip_destination,
    deduction: r.deduction_value,
    deleted: r.is_deleted_flag === 1,
  })),
  wallet: wallet.map((r) => ({ amount: r.AMOUNT, date: r.DATE })),
};

fs.writeFileSync(path.join(outDir, 'seed.json'), JSON.stringify(seed, null, 2));
console.log(`seed.json: ${seed.entries.length} entries, ${seed.wallet.length} wallet rows`);
