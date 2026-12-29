import { DatabaseSync } from 'node:sqlite';
import { cairoLocalToUtc } from './format.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
const DB_DIR = path.join(ROOT, 'data');
export const DB_PATH = process.env.CRM_DB || path.join(DB_DIR, 'crm.db');

fs.mkdirSync(DB_DIR, { recursive: true });
export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Every human-readable column carries an English twin so the English interface
// never falls back to Arabic copy.
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','staff','merchant')),
  job_title TEXT NOT NULL DEFAULT '',
  job_title_en TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS companies (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL DEFAULT '',
  industry TEXT NOT NULL,
  industry_en TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  city_en TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  site TEXT NOT NULL DEFAULT '',
  size TEXT NOT NULL DEFAULT 'medium' CHECK (size IN ('small','medium','large')),
  owner_id INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id),
  name TEXT NOT NULL,
  name_en TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS deals (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  company_id INTEGER NOT NULL REFERENCES companies(id),
  contact_id INTEGER REFERENCES contacts(id),
  value REAL NOT NULL DEFAULT 0,
  stage TEXT NOT NULL CHECK (stage IN ('qualified','meeting','proposal','negotiation','won','lost')),
  probability INTEGER NOT NULL DEFAULT 20,
  close_date TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT '',
  source_en TEXT NOT NULL DEFAULT '',
  owner_id INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT 'call',
  due_at TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','done')),
  owner_id INTEGER REFERENCES users(id),
  deal_id INTEGER REFERENCES deals(id),
  company_id INTEGER REFERENCES companies(id),
  notes TEXT NOT NULL DEFAULT '',
  notes_en TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY,
  company_name TEXT NOT NULL,
  company_name_en TEXT NOT NULL DEFAULT '',
  contact_name TEXT NOT NULL DEFAULT '',
  contact_name_en TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT '',
  source_en TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','converted')),
  created_at TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  value_en TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage);
CREATE INDEX IF NOT EXISTS idx_deals_company ON deals(company_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
`;

export const SCHEMA_VERSION = 'crm-2026-12-29-v2';

export function one(sql, ...params) { return db.prepare(sql).get(...params); }
export function all(sql, ...params) { return db.prepare(sql).all(...params); }
export function run(sql, ...params) { return db.prepare(sql).run(...params); }
export function getSetting(key, fallback = '') {
  const row = one('SELECT value FROM settings WHERE key = ?', key);
  return row ? row.value : fallback;
}
export function getSettingEn(key, fallback = '') {
  const row = one('SELECT value_en FROM settings WHERE key = ?', key);
  return row && row.value_en ? row.value_en : getSetting(key, fallback);
}
export function isSeeded() {
  const t = one("SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name='companies'");
  if (!t || t.n === 0) return false;
  const v = one("SELECT value FROM settings WHERE key = 'schema_version'");
  if (!v || v.value !== SCHEMA_VERSION) return false;
  return one('SELECT count(*) AS n FROM companies').n > 0;
}
export function resetData() {
  for (const t of ['tasks', 'deals', 'contacts', 'leads', 'companies', 'users', 'settings']) {
    try { db.exec(`DROP TABLE IF EXISTS ${t}`); } catch { /* ignore */ }
  }
  db.exec(SCHEMA);
}

// ---- timestamp shape migration -------------------------------------------
// Timestamps used to be stored as Cairo wall-clock strings ('YYYY-MM-DD HH:MM:SS').
// They are UTC instants now, so the stored value is a real moment and every
// reader formats it in the office timezone. Idempotent: it only rewrites values
// that still match the naive shape, so running it on every boot is safe.
// SAFETY: this migration is safe to run on every boot only because it matches
// one exact shape. If a writer ever produces a different naive format (a 'T'
// separator, a milliseconds suffix, a date without a time), those rows stop
// matching and are silently left behind. Change the matcher with the writer.
const NAIVE_STAMP = /^(\d{4}-\d{2}-\d{2})[ ](\d{2}:\d{2}:\d{2})$/;

export function migrateTimestamps({ log = true } = {}) {
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    .all();
  let moved = 0;
  let unparsed = 0;
  for (const { name } of tables) {
    const cols = db.prepare(`PRAGMA table_info(${name})`).all().filter((c) => /_at$/.test(c.name));
    for (const col of cols) {
      const rows = db.prepare(`SELECT rowid AS rid, ${col.name} AS v FROM ${name} WHERE ${col.name} IS NOT NULL`).all();
      for (const row of rows) {
        const value = String(row.v).trim();
        const m = NAIVE_STAMP.exec(value);
        if (!m) {
          // an ISO instant, a bare date, or something we do not recognise: leave it
          if (value && !/Z$|[+-]\d{2}:\d{2}$/.test(value) && /\d{2}:\d{2}/.test(value)) unparsed += 1;
          continue;
        }
        const iso = cairoLocalToUtc(`${m[1]} ${m[2]}`);
        if (!iso) { unparsed += 1; continue; }
        db.prepare(`UPDATE ${name} SET ${col.name} = ? WHERE rowid = ?`).run(iso, row.rid);
        moved += 1;
      }
    }
  }
  if (log) console.log(`[timestamps] rewrote ${moved} rows to UTC instants, left ${unparsed} unparsed`);
  return { moved, unparsed };
}

migrateTimestamps();
