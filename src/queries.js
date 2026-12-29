import { all, one, run } from './db.js';
import {  isoDay, nowInstant } from './format.js';

// Arabic is often written with diacritics and read without them. A reader who
// types what they see must find a row stored the other way round, so both the
// column and the term are compared with the marks stripped.
const MARKS = ['\u064B', '\u064C', '\u064D', '\u064E', '\u064F', '\u0650', '\u0651', '\u0652', '\u0653', '\u0654', '\u0655', '\u0670', '\u0640'];
export const normText = (value) => String(value == null ? '' : value).replace(/[\u064B-\u0655\u0670\u0640]/g, '').toLowerCase();
export const normSql = (col) => MARKS.reduce((acc, ch) => `REPLACE(${acc}, '${ch}', '')`, col);

export const STAGES = ['qualified', 'meeting', 'proposal', 'negotiation', 'won', 'lost'];

export function kpis() {
  const pipeline = one("SELECT coalesce(sum(value),0) AS v FROM deals WHERE stage NOT IN ('won','lost')").v;
  const wonMonth = one("SELECT coalesce(sum(value),0) AS v FROM deals WHERE stage = 'won' AND close_date >= date('now','start of month')").v;
  const openDeals = one("SELECT count(*) AS n FROM deals WHERE stage NOT IN ('won','lost')").n;
  const tasksToday = one("SELECT count(*) AS n FROM tasks WHERE status = 'open' AND date(due_at) <= date('now','localtime')").n;
  const companies = one('SELECT count(*) AS n FROM companies').n;
  return { pipeline, wonMonth, openDeals, tasksToday, companies };
}

export function dailySeries(days = 14) {
  const rows = all(
    `SELECT date(created_at) AS day, count(*) AS deals, coalesce(sum(value),0) AS value FROM deals
     WHERE date(created_at) >= date('now','localtime', ?) GROUP BY day`,
    `-${days - 1} days`
  );
  const map = new Map(rows.map((r) => [r.day, r]));
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = isoDay(-i);
    const hit = map.get(day);
    out.push({ day, orders: hit ? hit.deals : 0, value: hit ? hit.value : 0 });
  }
  return out;
}

export function stageMix() {
  return all('SELECT stage, count(*) AS n, coalesce(sum(value),0) AS value FROM deals GROUP BY stage');
}

export function recentDeals(limit = 6) {
  return all(
    `SELECT d.*, co.name AS company, co.name_en AS company_en, u.name AS owner, u.name_en AS owner_en
     FROM deals d JOIN companies co ON co.id = d.company_id LEFT JOIN users u ON u.id = d.owner_id
     ORDER BY d.created_at DESC, d.id DESC LIMIT ?`,
    limit
  );
}

export function upcomingTasks(limit = 6) {
  return all(
    `SELECT t.*, co.name AS company, co.name_en AS company_en, u.name AS owner, u.name_en AS owner_en
     FROM tasks t LEFT JOIN companies co ON co.id = t.company_id LEFT JOIN users u ON u.id = t.owner_id
     WHERE t.status = 'open' ORDER BY t.due_at LIMIT ?`,
    limit
  );
}

// The filter a list and its count must agree on: one where clause builds both,
// so a header can never count one set of rows and print another.
// null means the filter can never match, so the list is empty and the count 0.
function companyFilter({ q = '', industry = '' } = {}) {
  const where = ['1 = 1'];
  const params = [];
  // Whatever a row prints, the search must find it: the company, its industry
  // and its city in either language, and the owner's name.
  if (q) {
    const term = `%${normText(q)}%`;
    const cols = [normSql('co.name'), normSql('co.name_en'), normSql('co.industry'), normSql('co.industry_en'), normSql('co.city'), normSql('u.name'), normSql('u.name_en')];
    const clauses = cols.map((col) => `${col} LIKE ?`);
    for (let i = 0; i < cols.length; i++) params.push(term);
    where.push(`(${clauses.join(' OR ')})`);
  }
  // An industry nobody uses is a filter that matches nothing, not a filter
  // that quietly returns every company.
  if (industry) {
    const known = one('SELECT 1 AS ok FROM companies WHERE industry = ? LIMIT 1', industry);
    if (!known) return null;
    where.push('co.industry = ?');
    params.push(industry);
  }
  return { where: where.join(' AND '), params };
}

export function companies({ q = '', industry = '', limit = 25, offset = 0 } = {}) {
  const f = companyFilter({ q, industry });
  if (!f) return [];
  return all(
    `SELECT co.*, u.name AS owner, u.name_en AS owner_en,
      (SELECT count(*) FROM deals d WHERE d.company_id = co.id) AS deals,
      (SELECT count(*) FROM contacts c WHERE c.company_id = co.id) AS contacts,
      (SELECT coalesce(sum(value),0) FROM deals d WHERE d.company_id = co.id AND d.stage NOT IN ('won','lost')) AS pipeline
     FROM companies co LEFT JOIN users u ON u.id = co.owner_id
     WHERE ${f.where} ORDER BY co.id LIMIT ? OFFSET ?`,
    ...f.params, limit, offset
  );
}

export function countCompanies({ q = '', industry = '' } = {}) {
  const f = companyFilter({ q, industry });
  if (!f) return 0;
  return one(`SELECT count(*) AS n FROM companies co LEFT JOIN users u ON u.id = co.owner_id WHERE ${f.where}`, ...f.params).n;
}

// A filter value that matches no record is a mistake the page must name, not a
// filter that quietly produces an empty list the reader reads as "none exist".
export function filterProblem({ industry = '' } = {}) {
  if (industry && !one('SELECT 1 AS ok FROM companies WHERE industry = ? LIMIT 1', industry)) return 'industry';
  return '';
}

export function companyById(id) {
  return one(
    `SELECT co.*, u.name AS owner, u.name_en AS owner_en FROM companies co LEFT JOIN users u ON u.id = co.owner_id WHERE co.id = ?`,
    id
  );
}

export function companyDeals(id) {
  return all('SELECT * FROM deals WHERE company_id = ? ORDER BY value DESC', id);
}

export function companyContacts(id) {
  return all('SELECT * FROM contacts WHERE company_id = ? ORDER BY id', id);
}

export function industries() {
  return all('SELECT DISTINCT industry, industry_en FROM companies ORDER BY industry');
}

export function createCompany({ name, nameEn, industry, industryEn, city, cityEn, phone, site, size, ownerId }) {
  const stamp = nowInstant();
  const info = run(
    `INSERT INTO companies (name, name_en, industry, industry_en, city, city_en, phone, site, size, owner_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    name, nameEn || '', industry, industryEn || '', city || '', cityEn || '', phone || '', site || '', size, ownerId || 1, stamp
  );
  return Number(info.lastInsertRowid);
}

export function deleteCompany(id) {
  // a record other records point at is refused, never cascaded: a cascade
  // destroys rows the person deleting never saw
  const refs = one('SELECT count(*) AS n FROM deals WHERE company_id = ?', id).n +
    one('SELECT count(*) AS n FROM contacts WHERE company_id = ?', id).n +
    one('SELECT count(*) AS n FROM tasks WHERE company_id = ?', id).n;
  if (refs > 0) return { ok: false, refs };
  run('DELETE FROM companies WHERE id = ?', id);
  return { ok: true, refs: 0 };
}

export function pipeline() {
  return all(
    `SELECT d.*, co.name AS company, co.name_en AS company_en, u.name AS owner, u.name_en AS owner_en
     FROM deals d JOIN companies co ON co.id = d.company_id LEFT JOIN users u ON u.id = d.owner_id
     ORDER BY d.value DESC`
  );
}

export function leads() {
  return all('SELECT * FROM leads ORDER BY status = \'new\' DESC, id DESC');
}

export function convertLead(id) {
  run("UPDATE leads SET status = 'converted' WHERE id = ?", id);
}

export function tasks() {
  return all(
    `SELECT t.*, co.name AS company, co.name_en AS company_en, u.name AS owner, u.name_en AS owner_en, d.title AS deal, d.title_en AS deal_en
     FROM tasks t LEFT JOIN companies co ON co.id = t.company_id LEFT JOIN users u ON u.id = t.owner_id LEFT JOIN deals d ON d.id = t.deal_id
     ORDER BY t.status = 'open' DESC, t.due_at`
  );
}

export function completeTask(id) {
  run("UPDATE tasks SET status = 'done' WHERE id = ?", id);
}

export function byOwner() {
  return all(
    `SELECT u.id, u.name, u.name_en, count(d.id) AS deals, coalesce(sum(CASE WHEN d.stage = 'won' THEN d.value ELSE 0 END),0) AS won,
            coalesce(sum(CASE WHEN d.stage NOT IN ('won','lost') THEN d.value ELSE 0 END),0) AS pipeline
     FROM users u LEFT JOIN deals d ON d.owner_id = u.id GROUP BY u.id ORDER BY won DESC`
  );
}

export function winStats() {
  const won = one("SELECT count(*) AS n, coalesce(sum(value),0) AS v FROM deals WHERE stage = 'won'");
  const lost = one("SELECT count(*) AS n FROM deals WHERE stage = 'lost'");
  const open = one("SELECT count(*) AS n, coalesce(sum(value),0) AS v FROM deals WHERE stage NOT IN ('won','lost')");
  const total = won.n + lost.n;
  return { won: won.n, wonValue: won.v, lost: lost.n, open: open.n, openValue: open.v, winRate: total ? Math.round((won.n / total) * 100) : 0, avg: won.n ? Math.round(won.v / won.n) : 0 };
}

export function teamMembers() {
  return all('SELECT * FROM users ORDER BY role = \'admin\' DESC, id');
}

export function userById(id) {
  return one('SELECT * FROM users WHERE id = ?', id);
}

export function emailTaken(email) {
  return Boolean(one('SELECT id FROM users WHERE lower(email) = lower(?)', email));
}

export function createStaff({ name, nameEn, email, passwordHash, role, jobTitle, jobTitleEn, phone }) {
  const stamp = nowInstant();
  const info = run(
    'INSERT INTO users (name, name_en, email, password_hash, role, job_title, job_title_en, phone, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    name, nameEn || name, email.toLowerCase(), passwordHash, role, jobTitle || '', jobTitleEn || '', phone || '', stamp
  );
  return Number(info.lastInsertRowid);
}

export function deleteStaff(id) {
  run('DELETE FROM users WHERE id = ?', id);
}

export function adminCount() {
  return one("SELECT count(*) AS n FROM users WHERE role = 'admin'").n;
}

export function teamOptions() {
  return all('SELECT id, name, name_en FROM users ORDER BY id');
}

export function salesStatsFor(userId) {
  const won = one("SELECT coalesce(sum(value),0) AS v FROM deals WHERE owner_id = ? AND stage = 'won' AND close_date >= date('now','start of month')", userId).v;
  const pipeline = one("SELECT coalesce(sum(value),0) AS v FROM deals WHERE owner_id = ? AND stage NOT IN ('won','lost')", userId).v;
  const tasks = one("SELECT count(*) AS n FROM tasks WHERE owner_id = ? AND status = 'open'", userId).n;
  return { won, pipeline, tasks };
}
