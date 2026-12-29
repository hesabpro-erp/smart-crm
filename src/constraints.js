import { db } from './db.js';

// Which records point at this row, and how many. The delete routes guard the
// references they know about; this answers the same question for the ones they
// do not, so a constraint failure can still become a sentence naming what is
// linked instead of a database string.
export function refsFor(table, id) {
  const out = [];
  let tables = [];
  try {
    tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map((r) => r.name);
  } catch {
    return out;
  }
  for (const t of tables) {
    if (t === table) continue;
    let fks = [];
    try {
      fks = db.prepare(`PRAGMA foreign_key_list(${t})`).all();
    } catch {
      continue;
    }
    for (const fk of fks) {
      if (fk.table !== table) continue;
      try {
        const n = db.prepare(`SELECT count(*) AS n FROM ${t} WHERE ${fk.from} = ?`).get(id).n;
        if (n > 0) out.push({ table: t, column: fk.from, count: n });
      } catch {
        /* a table we cannot count is not a reason to fail the page */
      }
    }
  }
  return out;
}
