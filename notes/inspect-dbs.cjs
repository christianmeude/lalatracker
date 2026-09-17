const { DatabaseSync } = require('node:sqlite');

const files = [
  'databases__deliveries.db',
  'databases__deliveryEntries.db',
  'databases__delivery_tracker_room.db',
];

for (const f of files) {
  const db = new DatabaseSync(
    'C:/Users/Christian/Projects/lalatracker/backup/' + f,
    { readOnly: true }
  );
  console.log('=== ' + f + ' ===');
  const tables = db
    .prepare(
      "SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'room_%' AND name != 'android_metadata'"
    )
    .all();
  for (const t of tables) {
    console.log('-- ' + t.name);
    console.log(t.sql + ';');
    const q = '"' + t.name.replace(/"/g, '""') + '"';
    try {
      const c = db.prepare('SELECT COUNT(*) AS c FROM ' + q).get();
      console.log('rows: ' + c.c);
      const cols = db
        .prepare('PRAGMA table_info(' + q + ')')
        .all()
        .map((c) => c.name + ':' + c.type + (c.notnull ? ' NOTNULL' : '') + (c.pk ? ' PK' : ''))
        .join(', ');
      console.log('cols: ' + cols);
      if (c.c > 0) {
        const sample = db.prepare('SELECT * FROM ' + q + ' LIMIT 2').all();
        console.log('sample: ' + JSON.stringify(sample).slice(0, 1200));
      }
    } catch (e) {
      console.log('read-err: ' + e.message);
    }
  }
  db.close();
}
