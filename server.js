import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { one, run, getSetting, isSeeded, resetData } from './src/db.js';
import { seed } from './src/seed.js';
import { verifyPassword, hashPassword, signSession, readSession } from './src/auth.js';
import * as q from './src/queries.js';
import { translator, resolveLang, pick } from './src/i18n.js';
import { esc, confirmPage, pager } from './src/ui.js';
import { landingPage } from './src/views/landing.js';
import { errorPage } from './src/views/error.js';
import { refsFor } from './src/constraints.js';
import { loginPage } from './src/views/login.js';
import * as app from './src/views/app.js';
import { salesAppPage } from './src/views/mobile.js';


function nfPage(t) {
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${t('nf.title')} · ${t('brand.name')}</title>
<link rel="stylesheet" href="/styles.css" /></head>
<body><main style="max-width:520px;margin:14vh auto;padding:0 20px;text-align:center">
<h1 style="font-size:26px;margin:0 0 10px">${t('nf.title')}</h1>
<p style="color:#64748b;margin:0 0 22px">${t('nf.sub')}</p>
<a class="btn" href="/">${t('nf.back')}</a>
</main></body></html>`;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

if (!isSeeded()) { resetData(); seed(); console.log('seeded demo database'); }

const MIME = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8' };

function cookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function currentUser(req) {
  const session = readSession(cookies(req.headers.cookie || '').crm_session);
  return session ? one('SELECT * FROM users WHERE id = ?', session.uid) || null : null;
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on('end', () => resolve(new URLSearchParams(raw)));
    req.on('error', reject);
  });
}
const sendHtml = (res, html, status = 200) => { res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html); };
const redirect = (res, location, headers = {}) => { res.writeHead(302, { Location: location, ...headers }); res.end(); };
function flashUrl(base, key, params = {}) {
  const s = new URLSearchParams({ msg: key });
  for (const [k, v] of Object.entries(params)) s.set(k, v);
  return `${base}?${s.toString()}`;
}
function serveStatic(res, pathname) {
  const file = path.join(PUBLIC_DIR, pathname.replace(/^\/+/, ''));
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const body = fs.readFileSync(file);
  const ext = path.extname(file);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'no-cache', 'Content-Length': body.length });
  res.end(body);
  return true;
}
const ROLE_HOME = { admin: '/app', merchant: '/m/sales', staff: '/m/sales' };
const homeFor = (u) => (!u ? '/login' : ROLE_HOME[u.role] || '/login');
const safeNext = (next) => (next && next.startsWith('/') && !next.startsWith('//') ? next : '');
// The one place that decides whether a request may proceed. Every guarded route
// calls this: no route checks a session on its own, so a new route cannot ship
// with a weaker check than its neighbours.
function allow(res, user, roles, pathname) {
  if (!user) { redirect(res, `/login?next=${encodeURIComponent(pathname)}`); return false; }
  if (roles && !roles.includes(user.role)) { redirect(res, homeFor(user)); return false; }
  return true;
}
const setSession = (u) => `crm_session=${signSession({ uid: u.id, exp: Date.now() + 604800000 })}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`;
const langCookie = (l) => `lang=${l}; Path=/; SameSite=Lax; Max-Age=31536000`;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);
  const lang = resolveLang(url, req.headers.cookie || '');
  const t = translator(lang);
  const dir = t.dir;

  if (url.searchParams.has('lang')) {
    const clean = new URL(url.toString());
    clean.searchParams.delete('lang');
    return redirect(res, encodeURI(clean.pathname + (clean.search || '')), { 'Set-Cookie': langCookie(lang) });
  }
  if (pathname === '/api/health' || pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, companies: one('SELECT count(*) AS n FROM companies').n }));
    return;
  }
  if (serveStatic(res, pathname)) return;

  const user = currentUser(req);
  const msg = url.searchParams.get('msg') || '';
  const errKey = url.searchParams.get('err') || '';
  const flash = msg ? t(msg, { name: url.searchParams.get('name') || '' }) : '';
  const error = errKey ? t(errKey) : '';

  try {
    if (pathname === '/' && req.method === 'GET') {
      sendHtml(res, landingPage({ t, lang, dir, path: pathname, kpis: q.kpis(), series: q.dailySeries(14), stages: q.stageMix(), companies: q.companies() }));
      return;
    }
    if (pathname === '/login' && req.method === 'GET') {
      if (user) return redirect(res, homeFor(user));
      sendHtml(res, loginPage({ t, lang, dir, path: pathname, kpis: q.kpis() }));
      return;
    }
    if (pathname === '/login' && req.method === 'POST') {
      const body = await readBody(req);
      const email = String(body.get('email') || '').trim().toLowerCase();
      const found = one('SELECT * FROM users WHERE lower(email) = ?', email);
      if (!found || !verifyPassword(String(body.get('password') || ''), found.password_hash)) {
        sendHtml(res, loginPage({ t, lang, dir, path: pathname, kpis: q.kpis(), error: t('login.bad'), email }), 401);
        return;
      }
      redirect(res, safeNext(url.searchParams.get('next')) || homeFor(found), { 'Set-Cookie': setSession(found) });
      return;
    }
    if (pathname.startsWith('/login/demo/') && req.method === 'GET') {
      const role = pathname.split('/').pop();
      const mail = { admin: 'admin@smartcrm.app', staff: 'staff@smartcrm.app', merchant: 'merchant@smartcrm.app' }[role];
      const found = mail ? one('SELECT * FROM users WHERE email = ?', mail) : null;
      if (!found) return redirect(res, '/login');
      const next = url.searchParams.get('next') || '';
      return redirect(res, encodeURI(next.startsWith('/') && !next.startsWith('//') ? next : homeFor(found)), { 'Set-Cookie': setSession(found) });
    }
    if (pathname === '/logout') return redirect(res, '/login', { 'Set-Cookie': 'crm_session=; Path=/; Max-Age=0' });

    if (pathname === '/m/sales') {
      if (!allow(res, user, ['admin', 'merchant', 'staff'], pathname)) return;
      const salesUser = user;
      sendHtml(res, salesAppPage({ t, lang, dir, path: pathname, user: salesUser, stats: q.salesStatsFor(salesUser.id), tasks: q.upcomingTasks(4).filter((x) => Number(x.owner_id) === Number(salesUser.id)).slice(0, 3), deals: q.pipeline().filter((d) => Number(d.owner_id) === Number(salesUser.id)).slice(0, 4), loggedIn: Boolean(user) }));
      return;
    }

    if (pathname === '/app' || pathname.startsWith('/app/')) {
      if (!allow(res, user, ['admin'], pathname)) return;
      const adminOnly = pathname.startsWith('/app/team') || pathname === '/app/settings';
      if (adminOnly && user.role !== 'admin') return redirect(res, '/app?err=' + encodeURIComponent('team.err.role'));
      const base = { t, lang, dir, user, path: req.url, flash, error };

      if (pathname === '/app') {
        sendHtml(res, app.dashboardPage({ ...base, kpis: q.kpis(), series: q.dailySeries(14), stages: q.stageMix(), recent: q.recentDeals(6), tasks: q.upcomingTasks(5), target: Number(getSetting('target_month', '1500000')) }));
        return;
      }

      if (pathname === '/app/companies' && req.method === 'GET') {
        const qq = url.searchParams.get('q') || '';
        const industry = url.searchParams.get('industry') || '';
        const problem = q.filterProblem({ industry });
        const pageSize = 25;
        const total = q.countCompanies({ q: qq, industry });
        const pages = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.min(Math.max(1, Number(url.searchParams.get('page') || 1) || 1), pages);
        sendHtml(res, app.companiesPage({ ...base, rows: q.companies({ q: qq, industry, limit: pageSize, offset: (page - 1) * pageSize }), industries: q.industries(), q: qq, industry,
          total,
          pagerHtml: pager({ t, path: req.url, page, pageSize, total }),
          error: problem ? t('filter.unknown', { value: industry }) : error }));
        return;
      }
      if (pathname === '/app/companies/new' && req.method === 'GET') {
        sendHtml(res, app.companyFormPage({ ...base, owners: q.teamOptions() }));
        return;
      }
      if (pathname === '/app/companies' && req.method === 'POST') {
        const body = await readBody(req);
        const values = {
          name: String(body.get('name') || '').trim(),
          name_en: String(body.get('name_en') || '').trim(),
          industry: String(body.get('industry') || '').trim(),
          city: String(body.get('city') || '').trim(),
          phone: String(body.get('phone') || '').trim(),
          site: String(body.get('site') || '').trim(),
          size: String(body.get('size') || 'medium'),
          owner_id: Number(body.get('owner_id') || 1),
        };
        let errKey = '';
        if (!values.name) errKey = 'co.err.name';
        else if (!values.industry) errKey = 'co.err.industry';
        if (errKey) {
          sendHtml(res, app.companyFormPage({ ...base, owners: q.teamOptions(), values, error: t(errKey) }), 400);
          return;
        }
        q.createCompany({ name: values.name, nameEn: values.name_en, industry: values.industry, industryEn: '', city: values.city, cityEn: '', phone: values.phone, site: values.site, size: values.size, ownerId: values.owner_id });
        return redirect(res, flashUrl('/app/companies', 'co.added', { name: values.name }));
      }

      const delCo = pathname.match(/^\/app\/companies\/(\d+)\/delete$/);
      if (delCo) {
        const company = q.companyById(Number(delCo[1]));
        if (!company) return redirect(res, `/app/companies?err=` + encodeURIComponent(t('del.notfound')));
        if (req.method === 'GET') {
          sendHtml(res, confirmPage({ t, lang, dir, title: t('co.title'), name: pick(lang, company, 'name'), action: pathname, backHref: '/app/companies' }));
          return;
        }
        if (req.method === 'POST') {
          const del = q.deleteCompany(company.id);
          if (!del.ok) return redirect(res, `/app/companies?err=` + encodeURIComponent(t('del.blocked', { name: pick(lang, company, 'name'), refs: String(del.refs) })));
          return redirect(res, flashUrl('/app/companies', 'co.deleted', { name: pick(lang, company, 'name') }));
        }
      }

      const coMatch = pathname.match(/^\/app\/company\/(\d+)$/);
      if (coMatch) {
        const company = q.companyById(Number(coMatch[1]));
        if (!company) return sendHtml(res, nfPage(t), 404);
        sendHtml(res, app.companyPage({ ...base, company, deals: q.companyDeals(company.id), contacts: q.companyContacts(company.id) }));
        return;
      }

      if (pathname === '/app/leads') {
        const convert = pathname.match(/^\/app\/leads\/(\d+)\/convert$/);
        if (req.method === 'POST') {
          q.convertLead(Number(pathname.split('/')[3]));
          return redirect(res, flashUrl('/app/leads', 'lead.converted'));
        }
        sendHtml(res, app.leadsPage({ ...base, rows: q.leads() }));
        return;
      }
      if (pathname === '/app/pipeline') {
        sendHtml(res, app.pipelinePage({ ...base, rows: q.pipeline() }));
        return;
      }
      if (pathname === '/app/tasks') {
        if (req.method === 'POST') {
          q.completeTask(Number(pathname.split('/')[3]));
          return redirect(res, flashUrl('/app/tasks', 'c.saved'));
        }
        sendHtml(res, app.tasksPage({ ...base, rows: q.tasks() }));
        return;
      }
      if (pathname === '/app/reports') {
        sendHtml(res, app.reportsPage({ ...base, stats: q.winStats(), byStage: q.stageMix(), byOwnerRows: q.byOwner() }));
        return;
      }
      if (pathname === '/app/team' && req.method === 'GET') {
        sendHtml(res, app.teamPage({ ...base, rows: q.teamMembers() }));
        return;
      }
      if (pathname === '/app/team/new' && req.method === 'GET') {
        sendHtml(res, app.teamFormPage({ ...base }));
        return;
      }
      if (pathname === '/app/team' && req.method === 'POST') {
        const body = await readBody(req);
        const values = {
          name: String(body.get('name') || '').trim(),
          name_en: String(body.get('name_en') || '').trim(),
          email: String(body.get('email') || '').trim().toLowerCase(),
          password: String(body.get('password') || ''),
          role: String(body.get('role') || 'staff'),
          phone: String(body.get('phone') || '').trim(),
        };
        let errKey = '';
        if (!values.name) errKey = 'team.err.name';
        else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)) errKey = 'team.err.email';
        else if (q.emailTaken(values.email)) errKey = 'team.err.email.taken';
        else if (values.password.length < 8) errKey = 'team.err.password';
        else if (!['admin', 'staff', 'merchant'].includes(values.role)) errKey = 'team.err.role';
        if (errKey) {
          sendHtml(res, app.teamFormPage({ ...base, values, error: t(errKey) }), 400);
          return;
        }
        q.createStaff({ name: values.name, nameEn: values.name_en, email: values.email, passwordHash: hashPassword(values.password), role: values.role, phone: values.phone, jobTitle: values.role === 'admin' ? 'مدير النظام' : 'مندوب المبيعات', jobTitleEn: values.role === 'admin' ? 'Administrator' : 'Sales rep' });
        return redirect(res, flashUrl('/app/team', 'team.added', { name: values.name }));
      }
      const delTeam = pathname.match(/^\/app\/team\/(\d+)\/delete$/);
      if (delTeam) {
        const target = q.userById(Number(delTeam[1]));
        if (!target) return redirect(res, '/app/team');
        let blockKey = '';
        if (Number(target.id) === Number(user.id)) blockKey = 'team.err.self';
        else if (target.role === 'admin' && q.adminCount() <= 1) blockKey = 'team.err.last';
        if (blockKey) return redirect(res, '/app/team?err=' + encodeURIComponent(blockKey));
        if (req.method === 'GET') {
          sendHtml(res, confirmPage({ t, lang, dir, title: t('team.title'), name: pick(lang, target, 'name'), action: pathname, backHref: '/app/team' }));
          return;
        }
        if (req.method === 'POST') {
          q.deleteStaff(target.id);
          return redirect(res, flashUrl('/app/team', 'team.deleted', { name: pick(lang, target, 'name') }));
        }
      }
      if (pathname === '/app/settings') {
        const set = (k, v) => run('INSERT INTO settings (key, value, value_en) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', k, String(v), String(v));
        if (req.method === 'POST') {
          const body = await readBody(req);
          set('team_name', body.get('team_name') || '');
          set('target_month', body.get('target_month') || '0');
          set('phone', body.get('phone') || '');
          set('address', body.get('address') || '');
          return redirect(res, flashUrl('/app/settings', 'set.saved'));
        }
        sendHtml(res, app.settingsPage({ ...base, stats: q.winStats(), settings: { team_name: getSetting('team_name'), target_month: getSetting('target_month', '1500000'), phone: getSetting('phone'), address: getSetting('address') } }));
        return;
      }
      sendHtml(res, nfPage(t), 404);
      return;
    }
    sendHtml(res, nfPage(t), 404);
  } catch (e) {
    // Logged, never printed: a database message is not a sentence a person can act on.
    // One line carries what an operator needs to find it again: method, URL, message.
    console.error('[route error]', req.method, req.url, String((e && e.message) || e));
    if (e && e.stack) console.error(e.stack);
    const raw = String((e && e.message) || '');
    const lang2 = (() => { try { return resolveLang(url, req.headers.cookie || ''); } catch { return 'ar'; } })();
    const t2 = translator(lang2);
    const dir2 = lang2 === 'en' ? 'ltr' : 'rtl';
    const ROUTE_TABLES = { 'companies': 'companies', 'team': 'users', 'leads': 'leads' };
    const delMatch2 = pathname.match(/^\/app\/([a-z-]+)\/(\d+)\/delete$/);
    const linked = delMatch2 && ROUTE_TABLES[delMatch2[1]]
      ? refsFor(ROUTE_TABLES[delMatch2[1]], Number(delMatch2[2]))
      : [];
    const constraint = /constraint failed|FOREIGN KEY/i.test(raw);
    if (constraint) {
      const status = 409;
      const body = linked.length
        ? errorPage({ t: t2, lang: lang2, dir: dir2, status, title: t2('err.linked.title'), body: t2('err.linked.body'), refs: linked, backHref: '/app' })
        : errorPage({ t: t2, lang: lang2, dir: dir2, status, title: t2('err.conflict.title'), body: t2('err.conflict.body'), backHref: '/app' });
      res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(body);
      return;
    }
    const body = errorPage({ t: t2, lang: lang2, dir: dir2, status: 500, backHref: '/' });
    res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(body);
  }
});

// A process that dies without a log line tells the next person nothing. Node
// treats an unhandled rejection as fatal by default, so a single rejected
// promise inside a route can take the whole service down with a silent exit.
// These log the reason and keep the process up; the request that caused it
// still gets its own error page from the route handler.
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason && (reason.stack || reason.message || reason));
});
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err && (err.stack || err.message || err));
});

server.listen(PORT, () => console.log(`Smart CRM on http://localhost:${PORT}`));
