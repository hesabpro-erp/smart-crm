import { getSetting } from './db.js';
import { pick } from './i18n.js';
import { dayMonth, plural } from './format.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const P = {
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3 12h18"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  box: '<path d="M12 3l8 4v10l-8 4-8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.3"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="5" width="3" height="12"/>',
  star: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h11l-1.5 4L16 12H5z"/>',
  users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5.2a3.4 3.4 0 0 1 0 6.6M17.5 20a6.6 6.6 0 0 0-2-4.7"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.4-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.6a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  arrow: '<path d="M14 6l-6 6 6 6"/>',
  arrowRight: '<path d="M10 6l6 6-6 6"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10.5 20a2 2 0 0 0 3 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 5h3"/><path d="M11 18.5h2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  pencil: '<path d="M4 20l4-1 10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 15.5z"/><path d="M14 6l4 4"/>',
  send: '<path d="M4 12l16-8-6 16-3-6z"/>',
  filter: '<path d="M4 5h16l-6 8v6l-4 2v-8z"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M4 17h15"/>',
  brush: '<path d="M4 20c3 0 4-2 4-4 0-1.6-1.3-3-3-3s-3 1.4-3 3c0 2-1 3-2 4z"/><path d="M11 14L20 5a2 2 0 0 0-3-3l-9 9"/>',
  code: '<path d="M9 7l-5 5 5 5"/><path d="M15 7l5 5-5 5"/>',
  pen: '<path d="M4 20l4-1 10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 15.5z"/><path d="M14 6l4 4"/>',
  wrench: '<path d="M15 3a5 5 0 0 0-4.6 7L4 16.4V20h3.6l6.4-6.4A5 5 0 1 0 15 3z"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="3.6"/><path d="M8 7l1.5-3h5L16 7"/>',
  calc: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8"/><path d="M8 12h2M14 12h2M8 16h2M14 16h2"/>',
  home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3M8 21h8"/>',
  translate: '<path d="M4 6h8M8 6v2c0 3-2 5-4 6"/><path d="M6 11c1.5 2 3 3 5 3.5"/><path d="M13 20l4-9 4 9"/><path d="M14.5 17h5"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>',
};

export function icon(name, size = 18) {
  return `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || P.spark}</svg>`;
}

export function catIcon(id, size = 16) {
  const map = { 1: 'brush', 2: 'code', 3: 'pen', 4: 'wrench', 5: 'chart', 6: 'camera', 7: 'book', 8: 'calc', 9: 'home', 10: 'translate', 11: 'mic', 12: 'grid', 13: 'phone' };
  return icon(map[id] || 'spark', size);
}

export function brandLockup(lang, { size = 34, light = false, tag = false } = {}) {
  const name = lang === 'en' ? 'Smart CRM' : 'سمارت سي آر إم';
  const tagline = lang === 'en' ? 'Sales pipeline platform' : 'منصة إدارة المبيعات';
  return `<span class="logo-lockup${light ? ' is-light' : ''}">
    <svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="${light ? 'rgba(255,255,255,.16)' : 'var(--accent)'}"/>
      <rect x="13" y="27" width="6" height="10" rx="1.6" fill="#fff" opacity=".85"/>
      <rect x="21" y="20" width="6" height="17" rx="1.6" fill="#fff"/>
      <rect x="29" y="14" width="6" height="23" rx="1.6" fill="${light ? '#fff' : 'var(--accent-2)'}"/>
    </svg>
    <span class="logo-type"><span class="logo-word">${esc(name)}</span>${tag ? `<span class="logo-tag">${esc(tagline)}</span>` : ''}</span>
  </span>`;
}

export function doc({ lang, dir, title, description = '', body, bodyClass = '', head = '' }) {
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="preload" href="/fonts/Tajawal-700.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/styles.css" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
${head}
</head>
<body class="${esc(bodyClass)}">
${body}
<script src="/ui.js" defer></script>
</body>
</html>`;
}

// ------------------------------------------------------------------ pieces
export function langSwitch(t, path) {
  const target = t.other;
  const sep = path.includes('?') ? '&' : '?';
  return `<a class="lang-switch" href="${esc(path)}${sep}lang=${target}" aria-label="${esc(t('lang.label'))}" data-lang="${target}">
    ${icon('globe', 15)}<span>${esc(t('lang.switch'))}</span>
  </a>`;
}

export function badge(t, status) {
  const key = `st.${String(status || '').toLowerCase()}`;
  const map = { 'st.open': 'ok', 'st.new': 'info', 'st.in_progress': 'warn', 'st.completed': 'ok', 'st.paid': 'ok', 'st.accepted': 'ok', 'st.review': 'warn', 'st.cancelled': 'muted', 'st.rejected': 'bad', 'st.closed': 'muted', 'st.active': 'ok', 'st.paused': 'muted' };
  const cls = map[key] || 'muted';
  return `<span class="badge badge-${cls}">${esc(t(key))}</span>`;
}

export function kpi({ label, value, hint = '', iconName = 'chart', tone = '' }) {
  return `<div class="kpi${tone ? ' kpi-' + tone : ''}">
    <div class="kpi-top"><span class="kpi-ico">${icon(iconName, 17)}</span><span class="kpi-label">${esc(label)}</span></div>
    <div class="kpi-value">${esc(value)}</div>
    ${hint ? `<div class="kpi-hint">${esc(hint)}</div>` : ''}
  </div>`;
}

export function card({ title = '', sub = '', actions = '', body = '', cls = '' }) {
  return `<section class="card ${cls}">
    ${title || actions ? `<header class="card-head"><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${actions ? `<div class="card-actions">${actions}</div>` : ''}</header>` : ''}
    ${body}
  </section>`;
}

// Wide tables become stacked cards under 720px: each cell carries its label.
export function table({ t, head, rows, empty = '', cls = '', pager = '' }) {
  if (!rows.length) return (empty || `<div class="empty">${icon('layers', 22)}<p>${esc(t('c.none'))}</p><span>${esc(t('c.none.hint'))}</span></div>`) + (pager || '');
  return `<div class="table-wrap ${cls}"><table class="table">
    <thead><tr>${head.map((h) => `<th${h.align ? ` class="ta-${h.align}"` : ''}>${esc(h.label)}</th>`).join('')}</tr></thead>
    <tbody>${rows.join('')}</tbody>
  </table></div>${pager || ''}`;
}

// Every list that can run past its page size gets a pager under it: previous and
// next, the page you are on and how many there are, with every current filter and
// the language carried through the links. An out-of-range page lands on the last
// page and zero or negative on the first.
export function pager({ t, path, page, pageSize, total }) {
  const pages = Math.max(1, Math.ceil(Number(total) / Math.max(1, Number(pageSize))));
  if (pages <= 1) return '';
  const cur = Math.min(Math.max(1, Number(page) || 1), pages);
  const href = (n) => {
    const [base, qs = ''] = String(path || '/').split('?');
    const params = new URLSearchParams(qs);
    params.set('page', String(n));
    // the language travels in the link too, not only in the cookie, so a reader
    // paging through a list stays in the language they were reading
    if (t.lang) params.set('lang', t.lang);
    return `${base}?${params.toString()}`;
  };
  const back = icon('arrow', 15).replace('class="i"', 'class="i i-back"');
  const off = 'btn btn-outline btn-sm is-disabled';
  const prev = cur > 1
    ? `<a class="btn btn-outline btn-sm" href="${esc(href(cur - 1))}" rel="prev">${back} ${esc(t('pg.prev'))}</a>`
    : `<span class="${off}" aria-disabled="true">${back} ${esc(t('pg.prev'))}</span>`;
  const fwd = icon('arrow', 15).replace('class="i"', 'class="i i-fwd"');
  const next = cur < pages
    ? `<a class="btn btn-outline btn-sm" href="${esc(href(cur + 1))}" rel="next">${esc(t('pg.next'))} ${fwd}</a>`
    : `<span class="${off}" aria-disabled="true">${esc(t('pg.next'))} ${fwd}</span>`;
  return `<nav class="pager" aria-label="${esc(t('pg.label'))}">${prev}<span class="pager-count">${esc(t('pg.page', { page: String(cur), pages: String(pages) }))}</span>${next}</nav>`;
}

export function field({ t, label, name, type = 'text', value = '', required = false, placeholder = '', hint = '', options = null, ltr = false, min = '', step = '', textarea = false, rows = 3 }) {
  const id = `f-${name}`;
  const common = `id="${id}" name="${name}"${required ? ' required' : ''}${placeholder ? ` placeholder="${esc(placeholder)}"` : ''}${ltr ? ' dir="ltr"' : ''}`;
  let control;
  if (options) {
    control = `<select ${common}>${options.map((o) => `<option value="${esc(o.value)}"${String(o.value) === String(value) ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
  } else if (textarea) {
    control = `<textarea ${common} rows="${rows}">${esc(value)}</textarea>`;
  } else {
    control = `<input type="${type}" ${common} value="${esc(value)}"${min !== '' ? ` min="${min}"` : ''}${step !== '' ? ` step="${step}"` : ''} />`;
  }
  return `<div class="field">
    <label for="${id}">${esc(label)}${required ? ' <span class="req">*</span>' : ''}</label>
    ${control}
    ${hint ? `<small>${esc(hint)}</small>` : ''}
  </div>`;
}

export function alert(kind, text) {
  if (!text) return '';
  return `<div class="alert alert-${kind}" role="status">${icon(kind === 'ok' ? 'check' : 'x', 16)}<span>${esc(text)}</span></div>`;
}

export function confirmPage({ t, lang, dir, title, name, action, backHref }) {
  const body = `<div class="confirm-wrap">
    <div class="confirm-card">
      <span class="confirm-ico">${icon('trash', 22)}</span>
      <h1>${esc(t('c.confirm.title'))}</h1>
      <p>${esc(t('c.confirm.body', { name }))}</p>
      <div class="confirm-actions">
        <form method="post" action="${esc(action)}"><button class="btn btn-danger" type="submit">${esc(t('c.confirm.yes'))}</button></form>
        <a class="btn btn-outline" href="${esc(backHref)}">${esc(t('c.confirm.no'))}</a>
      </div>
    </div>
  </div>`;
  return doc({ lang, dir, title: `${title} · ${t('c.confirm.title')}`, body });
}

// ------------------------------------------------------------------ shell
const NAV_GROUPS = [
  ['side.group.sales', [['/app', 'side.overview', 'spark'], ['/app/leads', 'side.leads', 'user'], ['/app/companies', 'side.companies', 'briefcase'], ['/app/pipeline', 'side.pipeline', 'layers'], ['/app/tasks', 'side.tasks', 'check'], ['/app/reports', 'side.reports', 'chart']]],
  ['side.group.admin', [['/app/team', 'side.team', 'users'], ['/app/settings', 'side.settings', 'settings']]],
];

export function appShell({ t, lang, dir, user, title, subtitle = '', active, content, flash = '', error = '', path }) {
  const allowed = (href) => (user.role === 'admin' ? true : href !== '/app/team' && href !== '/app/settings');
  const nav = NAV_GROUPS.map(([group, items]) => {
    const visible = items.filter(([href]) => allowed(href));
    if (!visible.length) return '';
    return `<div class="nav-group">
      <div class="nav-group-label">${esc(t(group))}</div>
      ${visible.map(([href, key, ic]) => `<a class="nav-item${href === active ? ' active' : ''}" href="${href}">${icon(ic, 18)}<span>${esc(t(key))}</span></a>`).join('')}
    </div>`;
  }).join('');

  const body = `<div class="shell" data-shell>
    <div class="drawer-scrim" data-drawer-close hidden></div>
    <aside class="sidebar" data-sidebar>
      <div class="side-head">
        <a class="side-brand" href="/app">${brandLockup(lang, { size: 32 })}</a>
        <button class="icon-btn drawer-close" type="button" data-drawer-close aria-label="${esc(t('nav.close'))}">${icon('x', 18)}</button>
      </div>
      <nav class="side-nav">${nav}</nav>
      <div class="side-foot">
        <div class="who"><span class="avatar">${esc(pick(lang, user, 'name').trim().charAt(0))}</span><span><b>${esc(pick(lang, user, 'name'))}</b><small>${esc(t('role.' + user.role))}</small></span></div>
        <div class="side-tools">
          ${langSwitch(t, path)}
          <form method="post" action="/logout"><button class="btn btn-outline btn-sm btn-block" type="submit">${icon('logout', 15)}<span>${esc(t('top.logout'))}</span></button></form>
        </div>
      </div>
    </aside>
    <div class="main">
      <header class="topbar">
        <button class="icon-btn drawer-btn" type="button" data-drawer-open aria-label="${esc(t('top.openmenu'))}">${icon('menu', 20)}</button>
        <div class="topbar-title"><h1>${esc(title)}</h1>${subtitle ? `<span>${esc(subtitle)}</span>` : ''}</div>
        <div class="topbar-actions">
          ${langSwitch(t, path)}
          <span class="user-chip"><span class="avatar sm">${esc(pick(lang, user, 'name').trim().charAt(0))}</span>${esc(pick(lang, user, 'name'))}</span>
        </div>
      </header>
      <div class="content">
        ${alert('ok', flash)}
        ${alert('error', error)}
        ${content}
      </div>
    </div>
  </div>`;
  return doc({ lang, dir, title: `${title} · ${t('brand.name')}`, description: subtitle || title, body });
}

export function pageHead({ t, title, sub = '', actions = '' }) {
  return `<div class="page-head"><div>${sub ? `<p class="page-sub">${esc(sub)}</p>` : ''}</div>${actions ? `<div class="page-actions">${actions}</div>` : ''}</div>`;
}

export function statBar(lang, series, t) {
  if (!series || !series.length) return '';
  const max = Math.max(...series.map((s) => s.orders), 1);
  const first = series[0];
  const mid = series[Math.floor((series.length - 1) / 2)];
  const last = series[series.length - 1];
  const tip = (s) => `${dayMonth(lang, s.day)} · ${plural(lang, s.orders, 'ov.chart.legend', t)}`;
  return `<div class="chart-wrap">
    <div class="chart-legend"><span class="chart-swatch" aria-hidden="true"></span><span>${esc(t('ov.chart.legend'))}</span></div>
    <div class="chart" role="img" aria-label="${esc(t('ov.chart.title'))}">
      ${series.map((s) => {
        const h = Math.max(6, Math.round((s.orders / max) * 100));
        return `<div class="chart-col" title="${esc(tip(s))}"><div class="chart-bar" style="height:${h}%"></div></div>`;
      }).join('')}
    </div>
    <div class="mini-axis"><span>${esc(dayMonth(lang, first.day))}</span><span>${esc(dayMonth(lang, mid.day))}</span><span>${esc(dayMonth(lang, last.day))}</span></div>
  </div>`;
}
