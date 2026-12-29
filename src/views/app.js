import { appShell, pageHead, card, table, kpi, badge, field, esc, icon, statBar } from '../ui.js';
import { pick } from '../i18n.js';
import { date, dateTime, dayMonth, dec, money, num, plural, statusKey } from '../format.js';

const td = (label, content, cls = '') => `<td data-label="${esc(label)}" class="${cls}">${content}</td>`;
const shell = ({ t, lang, dir, user, path }) => ({ t, lang, dir, user, path });

export function dashboardPage({ t, lang, dir, user, path, kpis, series, stages, recent, tasks, target, flash, error }) {
  const won = kpis.wonMonth || 0;
  const pctActual = target ? Math.round((won / target) * 100) : 0;
  const pct = Math.min(100, pctActual);
  const over = Math.max(0, won - target);
  const content = `
    <div class="page-head"><div><p class="page-sub">${esc(t('ov.sub'))}</p></div><div class="page-actions">
      <a class="btn btn-outline btn-sm" href="/app/pipeline">${icon('layers', 16)} ${esc(t('side.pipeline'))}</a>
      <a class="btn btn-sm" href="/app/companies/new">${icon('plus', 16)} ${esc(t('co.new'))}</a>
    </div></div>
    <div class="kpi-grid">
      ${kpi({ label: `${t('ov.kpi.pipeline')} (${t('c.currency')})`, value: num(kpis.pipeline), iconName: 'layers' })}
      ${kpi({ label: `${t('ov.kpi.won')} (${t('c.currency')})`, value: num(won), iconName: 'cash' })}
      ${kpi({ label: t('ov.kpi.deals'), value: num(kpis.openDeals), iconName: 'briefcase' })}
      ${kpi({ label: t('ov.kpi.tasks'), value: num(kpis.tasksToday), iconName: 'check' })}
      ${kpi({ label: t('ov.kpi.companies'), value: num(kpis.companies), iconName: 'users' })}
    </div>
    <div class="grid-2">
      ${card({ title: t('ov.chart.title'), sub: t('ov.chart.note'), body: `<div class="card-body">${statBar(lang, series, t)}</div>` })}
      ${card({ title: t('ov.target'), body: `<div class="card-body">
        <div class="meta-list">
          <div class="meta-row"><span>${esc(t('ov.kpi.won'))}</span><b>${esc(money(lang, won))}</b></div>
          <div class="meta-row"><span>${esc(t('ov.target.of'))}</span><b>${esc(money(lang, target))}</b></div>
          <div class="meta-row"><span>${esc(over > 0 ? t('ov.target.exceeded') : t('ov.target.left'))}</span><b>${esc(money(lang, over > 0 ? over : target - won))}</b></div>
        </div>
        <div class="progress" style="margin-top:14px"><span style="width:${pct}%"></span></div>
        <div class="cell-sub" style="margin-top:6px">${esc(String(pctActual))}% ${esc(t('ov.target.of'))} ${esc(money(lang, target))}</div>
      </div>` })}
    </div>
    ${card({
      title: t('ov.recent'),
      actions: `<a class="btn btn-outline btn-sm" href="/app/pipeline">${esc(t('side.pipeline'))}</a>`,
      body: table({ t, head: [{ label: t('c.deal') }, { label: t('c.company') }, { label: t('c.owner') }, { label: t('c.amount'), align: 'end' }, { label: t('c.stage') }],
        rows: recent.map((d) => `<tr>
          ${td(t('c.deal'), `<span class="cell-strong">${esc(pick(lang, d, 'title'))}</span><div class="cell-sub">${esc(dateTime(lang, d.created_at))}</div>`)}
          ${td(t('c.company'), esc(pick(lang, d, 'company')))}
          ${td(t('c.owner'), esc(pick(lang, d, 'owner')))}
          ${td(t('c.amount'), esc(money(lang, d.value)), 'ta-end')}
          ${td(t('c.stage'), badge(t, d.stage))}
        </tr>`) }),
    })}
    <div class="grid-2">
      ${card({ title: t('ov.stages'), body: `<div class="card-body meta-list">
        ${['qualified', 'meeting', 'proposal', 'negotiation', 'won', 'lost'].map((s) => {
          const hit = stages.find((x) => x.stage === s) || { n: 0, value: 0 };
          return `<div class="meta-row"><span>${esc(t('st.' + s))}</span><span><b>${esc(String(hit.n))}</b> · ${esc(money(lang, hit.value))}</span></div>`;
        }).join('')}
      </div>` })}
      ${card({ title: t('ov.tasks'), actions: `<a class="btn btn-outline btn-sm" href="/app/tasks">${esc(t('side.tasks'))}</a>`, body: table({ t,
        head: [{ label: t('c.task') }, { label: t('c.owner') }, { label: t('c.due') }],
        rows: tasks.map((x) => `<tr>
          ${td(t('c.task'), `<span class="cell-strong">${esc(pick(lang, x, 'title'))}</span><div class="cell-sub">${esc(t('task.types.' + x.type))}</div>`)}
          ${td(t('c.owner'), esc(pick(lang, x, 'owner')))}
          ${td(t('c.due'), esc(date(lang, x.due_at)))}
        </tr>`) }) })}
    </div>`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('ov.title'), subtitle: t('ov.sub'), content, flash, error, active: '/app' });
}

export function companiesPage({ t, lang, dir, user, path, rows, industries, q, industry, total, pagerHtml = '', flash, error }) {
  // X is the rows on this page, Y the count query's total.
  const countLine = rows.length < total ? `${num(rows.length)} ${t('c.of')} ${plural(lang, total, 'co.count', t)}` : plural(lang, total, 'co.count', t);
  const content = `
    ${pageHead({ t, title: t('co.title'), sub: '', actions: `<a class="btn btn-sm" href="/app/companies/new">${icon('plus', 16)} ${esc(t('co.new'))}</a>` })}
    ${card({ title: t('co.title'), sub: countLine,
      actions: `<form class="searchbar" method="get" action="/app/companies">
        <input type="search" name="q" value="${esc(q)}" placeholder="${esc(t('co.search'))}" />
        <select name="industry">${[{ value: '', label: t('c.all') }, ...industries.map((i) => ({ value: i.industry, label: pick(lang, i, 'industry') }))].map((o) => `<option value="${esc(o.value)}"${o.value === industry ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select>
        <button class="btn btn-outline btn-sm" type="submit">${icon('filter', 15)} ${esc(t('c.filter'))}</button>
      </form>`,
      body: table({ t, pager: pagerHtml,
        head: [{ label: t('c.company') }, { label: t('c.category') }, { label: t('c.city') }, { label: t('co.col.deals'), align: 'end' }, { label: t('co.col.value'), align: 'end' }, { label: t('c.owner') }, { label: t('c.actions'), align: 'end' }],
        rows: rows.map((c) => `<tr>
          ${td(t('c.company'), `<span class="cell-strong">${esc(pick(lang, c, 'name'))}</span><div class="cell-sub">${esc(c.site)}</div>`)}
          ${td(t('c.category'), esc(pick(lang, c, 'industry')))}
          ${td(t('c.city'), esc(pick(lang, c, 'city')))}
          ${td(t('co.col.deals'), esc(String(c.deals)), 'ta-end')}
          ${td(t('co.col.value'), esc(money(lang, c.pipeline)), 'ta-end')}
          ${td(t('c.owner'), esc(pick(lang, c, 'owner')))}
          ${td(t('c.actions'), `<div class="row-actions">
            <a class="btn btn-outline btn-sm" href="/app/company/${c.id}">${esc(t('co.detail'))}</a>
            <a class="btn btn-outline btn-sm btn-icon" href="/app/companies/${c.id}/delete" aria-label="${esc(t('c.delete'))}">${icon('trash', 15)}</a>
          </div>`, 'ta-end')}
        </tr>`) }),
    })}`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('co.title'), subtitle: countLine, content, flash, error, active: '/app/companies' });
}

export function companyFormPage({ t, lang, dir, user, path, owners, values = {}, error }) {
  const sizes = [['small', t('co.form.size') + ' — ' + (lang === 'en' ? 'small' : 'صغيرة')], ['medium', lang === 'en' ? 'Medium' : 'متوسطة'], ['large', lang === 'en' ? 'Large' : 'كبيرة']];
  const content = `
    ${pageHead({ t, title: t('co.form.title'), sub: t('co.form.sub'), actions: `<a class="btn btn-outline btn-sm" href="/app/companies">${icon('arrow', 15).replace('class="i"', 'class="i i-back"')} ${esc(t('c.back'))}</a>` })}
    ${card({ title: t('co.form.title'), body: `<div class="card-body"><form method="post" action="/app/companies">
      <div class="form-grid">
        ${field({ t, label: t('co.form.name'), name: 'name', value: values.name || '', required: true })}
        ${field({ t, label: t('co.form.name_en'), name: 'name_en', value: values.name_en || '', ltr: true, hint: t('co.form.name_en.hint') })}
        ${field({ t, label: t('co.form.industry'), name: 'industry', value: values.industry || '', required: true })}
        ${field({ t, label: t('co.form.city'), name: 'city', value: values.city || '' })}
        ${field({ t, label: t('co.form.size'), name: 'size', value: values.size || 'medium', options: sizes.map(([v, l]) => ({ value: v, label: l })) })}
        ${field({ t, label: t('c.owner'), name: 'owner_id', value: values.owner_id || (owners[0] && owners[0].id), options: owners.map((o) => ({ value: o.id, label: pick(lang, o, 'name') })) })}
        ${field({ t, label: t('co.form.phone'), name: 'phone', value: values.phone || '', ltr: true })}
        ${field({ t, label: t('co.form.site'), name: 'site', value: values.site || '', ltr: true })}
      </div>
      <div class="form-actions"><button class="btn" type="submit">${icon('check', 16)} ${esc(t('c.save'))}</button><a class="btn btn-outline" href="/app/companies">${esc(t('c.cancel'))}</a></div>
    </form></div>` })}`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('co.form.title'), content, error, active: '/app/companies' });
}

export function companyPage({ t, lang, dir, user, path, company, deals, contacts }) {
  const content = `
    ${pageHead({ t, title: pick(lang, company, 'name'), sub: `${pick(lang, company, 'industry')} · ${pick(lang, company, 'city')}`,
      actions: `<a class="btn btn-outline btn-sm" href="/app/companies">${icon('arrow', 15).replace('class="i"', 'class="i i-back"')} ${esc(t('c.back'))}</a>
        <a class="btn btn-outline btn-sm" href="/app/companies/${company.id}/delete">${icon('trash', 15)} ${esc(t('c.delete'))}</a>` })}
    <div class="detail-grid">
      ${card({ title: t('co.detail.deals'), body: table({ t, head: [{ label: t('c.deal') }, { label: t('c.amount'), align: 'end' }, { label: t('c.stage') }, { label: t('pipe.close') }],
        rows: deals.map((d) => `<tr>
          ${td(t('c.deal'), esc(pick(lang, d, 'title')))}
          ${td(t('c.amount'), esc(money(lang, d.value)), 'ta-end')}
          ${td(t('c.stage'), badge(t, d.stage))}
          ${td(t('pipe.close'), esc(date(lang, d.close_date)))}
        </tr>`) }) })}
      ${card({ title: t('co.detail.about'), body: `<div class="card-body meta-list">
        <div class="meta-row"><span>${esc(t('c.phone'))}</span><b dir="ltr">${esc(company.phone)}</b></div>
        <div class="meta-row"><span>${esc(t('co.form.site'))}</span><b dir="ltr">${esc(company.site)}</b></div>
        <div class="meta-row"><span>${esc(t('c.owner'))}</span><b>${esc(pick(lang, company, 'owner'))}</b></div>
        <div class="meta-row"><span>${esc(t('co.col.contacts'))}</span><b>${esc(String(contacts.length))}</b></div>
      </div>` })}
    </div>
    ${card({ title: t('co.detail.contacts'), body: table({ t, head: [{ label: t('c.contact') }, { label: t('c.title') }, { label: t('c.email') }, { label: t('c.phone') }],
      rows: contacts.map((c) => `<tr>
        ${td(t('c.contact'), esc(pick(lang, c, 'name')))}
        ${td(t('c.title'), esc(pick(lang, c, 'title')))}
        ${td(t('c.email'), `<span dir="ltr">${esc(c.email)}</span>`)}
        ${td(t('c.phone'), `<span dir="ltr">${esc(c.phone)}</span>`)}
      </tr>`) }) })}`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('co.detail'), content, active: '/app/companies' });
}

export function leadsPage({ t, lang, dir, user, path, rows, flash, error }) {
  const content = `
    ${pageHead({ t, title: t('lead.title'), sub: t('lead.sub') })}
    ${card({ title: t('lead.title'), body: table({ t,
      head: [{ label: t('c.company') }, { label: t('c.contact') }, { label: t('c.phone') }, { label: t('lead.source') }, { label: t('c.status') }, { label: t('c.actions'), align: 'end' }],
      rows: rows.map((l) => `<tr>
        ${td(t('c.company'), `<span class="cell-strong">${esc(pick(lang, l, 'company_name'))}</span><div class="cell-sub">${esc(dateTime(lang, l.created_at))}</div>`)}
        ${td(t('c.contact'), esc(pick(lang, l, 'contact_name')))}
        ${td(t('c.phone'), `<span dir="ltr">${esc(l.phone)}</span>`)}
        ${td(t('lead.source'), esc(pick(lang, l, 'source')))}
        ${td(t('c.status'), badge(t, l.status))}
        ${td(t('c.actions'), l.status === 'converted' ? '<span class="cell-sub">—</span>' : `<form method="post" action="/app/leads/${l.id}/convert" class="row-actions"><button class="btn btn-outline btn-sm" type="submit">${esc(t('lead.convert'))}</button></form>`, 'ta-end')}
      </tr>`),
      empty: `<div class="empty">${icon('user', 22)}<p>${esc(t('lead.none'))}</p></div>` }) })}`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('lead.title'), subtitle: t('lead.sub'), content, flash, error, active: '/app/leads' });
}

export function pipelinePage({ t, lang, dir, user, path, rows, flash, error }) {
  const stages = ['qualified', 'meeting', 'proposal', 'negotiation', 'won', 'lost'];
  const content = `
    ${pageHead({ t, title: t('pipe.title'), sub: t('pipe.sub') })}
    <div class="pipe-grid">
      ${stages.map((stage) => {
        const items = rows.filter((d) => d.stage === stage);
        const total = items.reduce((s, d) => s + Number(d.value), 0);
        return `<div class="pipe-col">
          <div class="pipe-head"><span>${esc(t('st.' + stage))}</span><b>${esc(money(lang, total))}</b></div>
          <div class="cell-sub">${esc(plural(lang, items.length, 'c.deal', t))}</div>
          ${items.length ? items.slice(0, 6).map((d) => `<div class="pipe-card">
            <b>${esc(pick(lang, d, 'title'))}</b>
            <small>${esc(pick(lang, d, 'company'))}</small>
            <div class="pipe-foot"><span class="pipe-amount">${esc(money(lang, d.value))}</span><span class="pipe-date">${esc(dayMonth(lang, d.close_date))}</span></div>
          </div>`).join('') : `<div class="empty" style="padding:18px 8px"><p>${esc(t('pipe.none'))}</p></div>`}
        </div>`;
      }).join('')}
    </div>`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('pipe.title'), subtitle: t('pipe.sub'), content, flash, error, active: '/app/pipeline' });
}

export function tasksPage({ t, lang, dir, user, path, rows, flash, error }) {
  const content = `
    ${pageHead({ t, title: t('task.title'), sub: t('task.sub') })}
    ${card({ title: t('task.title'), body: table({ t,
      head: [{ label: t('c.task') }, { label: t('task.type') }, { label: t('c.company') }, { label: t('c.owner') }, { label: t('task.due') }, { label: t('c.status') }, { label: t('c.actions'), align: 'end' }],
      rows: rows.map((x) => `<tr>
        ${td(t('c.task'), `<span class="cell-strong">${esc(pick(lang, x, 'title'))}</span>${x.deal ? `<div class="cell-sub">${esc(pick(lang, x, 'deal'))}</div>` : ''}`)}
        ${td(t('task.type'), esc(t('task.types.' + x.type)))}
        ${td(t('c.company'), esc(pick(lang, x, 'company')))}
        ${td(t('c.owner'), esc(pick(lang, x, 'owner')))}
        ${td(t('task.due'), esc(date(lang, x.due_at)))}
        ${td(t('c.status'), badge(t, x.status))}
        ${td(t('c.actions'), x.status === 'done' ? '<span class="cell-sub">—</span>' : `<form method="post" action="/app/tasks/${x.id}/done" class="row-actions"><button class="btn btn-outline btn-sm" type="submit">${icon('check', 14)} ${esc(t('task.mark'))}</button></form>`, 'ta-end')}
      </tr>`),
      empty: `<div class="empty">${icon('check', 22)}<p>${esc(t('task.none'))}</p></div>` }) })}`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('task.title'), subtitle: t('task.sub'), content, flash, error, active: '/app/tasks' });
}

export function reportsPage({ t, lang, dir, user, path, stats, byStage, byOwnerRows, flash, error }) {
  const content = `
    ${pageHead({ t, title: t('rep.title'), sub: t('rep.sub') })}
    <div class="kpi-grid">
      ${kpi({ label: t('rep.winrate'), value: `${stats.winRate}%`, iconName: 'chart' })}
      ${kpi({ label: `${t('rep.won')} (${t('c.currency')})`, value: num(stats.wonValue), iconName: 'cash' })}
      ${kpi({ label: t('rep.lost'), value: num(stats.lost), iconName: 'flag' })}
      ${kpi({ label: `${t('rep.avg')} (${t('c.currency')})`, value: num(stats.avg), iconName: 'layers' })}
    </div>
    <div class="grid-2 even">
      ${card({ title: t('rep.byStage'), body: table({ t, head: [{ label: t('c.stage') }, { label: t('pipe.col.count'), align: 'end' }, { label: t('c.amount'), align: 'end' }],
        rows: ['qualified', 'meeting', 'proposal', 'negotiation', 'won', 'lost'].map((s) => {
          const hit = byStage.find((x) => x.stage === s) || { n: 0, value: 0 };
          return `<tr>${td(t('c.stage'), badge(t, s))}${td(t('pipe.col.count'), esc(String(hit.n)), 'ta-end')}${td(t('c.amount'), esc(money(lang, hit.value)), 'ta-end')}</tr>`;
        }) }) })}
      ${card({ title: t('rep.byOwner'), body: table({ t, head: [{ label: t('c.owner') }, { label: t('co.col.deals'), align: 'end' }, { label: t('rep.won'), align: 'end' }, { label: t('ov.kpi.pipeline'), align: 'end' }],
        rows: byOwnerRows.map((o) => `<tr>
          ${td(t('c.owner'), esc(pick(lang, o, 'name')))}
          ${td(t('co.col.deals'), esc(String(o.deals)), 'ta-end')}
          ${td(t('rep.won'), esc(money(lang, o.won)), 'ta-end')}
          ${td(t('ov.kpi.pipeline'), esc(money(lang, o.pipeline)), 'ta-end')}
        </tr>`) }) })}
    </div>`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('rep.title'), subtitle: t('rep.sub'), content, flash, error, active: '/app/reports' });
}

export function teamPage({ t, lang, dir, user, path, rows, flash, error }) {
  const content = `
    ${pageHead({ t, title: t('team.title'), sub: '', actions: `<a class="btn btn-sm" href="/app/team/new">${icon('plus', 16)} ${esc(t('team.new'))}</a>` })}
    ${card({ title: t('team.title'), sub: t('team.sub'), body: table({ t,
      head: [{ label: t('c.name') }, { label: t('c.email') }, { label: t('c.role') }, { label: t('c.phone') }, { label: t('c.date') }, { label: t('c.actions'), align: 'end' }],
      rows: rows.map((u) => {
        const self = Number(u.id) === Number(user.id);
        return `<tr>
          ${td(t('c.name'), `<span class="cell-strong">${esc(pick(lang, u, 'name'))}</span>${self ? ` <span class="badge badge-info">${esc(t('team.you'))}</span>` : ''}<div class="cell-sub">${esc(pick(lang, u, 'job_title'))}</div>`)}
          ${td(t('c.email'), `<span dir="ltr">${esc(u.email)}</span>`)}
          ${td(t('c.role'), `<span class="badge ${u.role === 'admin' ? 'badge-info' : 'badge-muted'}">${esc(t('role.' + u.role))}</span>`)}
          ${td(t('c.phone'), `<span dir="ltr">${esc(u.phone || '—')}</span>`)}
          ${td(t('c.date'), esc(date(lang, u.created_at)))}
          ${td(t('c.actions'), self ? `<span class="cell-sub">${esc(t('team.you'))}</span>` : `<div class="row-actions"><a class="btn btn-outline btn-sm btn-icon" href="/app/team/${u.id}/delete" aria-label="${esc(t('c.delete'))}">${icon('trash', 15)}</a></div>`, 'ta-end')}
        </tr>`;
      }),
      empty: `<div class="empty">${icon('users', 22)}<p>${esc(t('c.none'))}</p></div>` }) })}`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('team.title'), subtitle: t('team.sub'), content, flash, error, active: '/app/team' });
}

export function teamFormPage({ t, lang, dir, user, path, values = {}, error }) {
  const roles = [{ value: 'admin', label: t('role.admin') }, { value: 'merchant', label: t('role.merchant') }, { value: 'staff', label: t('role.staff') }];
  const content = `
    ${pageHead({ t, title: t('team.form.title'), sub: t('team.form.sub'), actions: `<a class="btn btn-outline btn-sm" href="/app/team">${icon('arrow', 15).replace('class="i"', 'class="i i-back"')} ${esc(t('c.back'))}</a>` })}
    ${card({ title: t('team.form.title'), body: `<div class="card-body"><form method="post" action="/app/team">
      <div class="form-grid">
        ${field({ t, label: t('team.form.name'), name: 'name', value: values.name || '', required: true })}
        ${field({ t, label: t('co.form.name_en'), name: 'name_en', value: values.name_en || '', ltr: true, hint: t('co.form.name_en.hint') })}
        ${field({ t, label: t('c.email'), name: 'email', type: 'email', value: values.email || '', required: true, ltr: true })}
        ${field({ t, label: t('team.form.password'), name: 'password', type: 'password', required: true, ltr: true, hint: t('team.form.password.hint') })}
        ${field({ t, label: t('team.form.role'), name: 'role', value: values.role || 'staff', options: roles })}
        ${field({ t, label: t('c.phone'), name: 'phone', value: values.phone || '', ltr: true })}
      </div>
      <div class="form-actions"><button class="btn" type="submit">${icon('check', 16)} ${esc(t('c.save'))}</button><a class="btn btn-outline" href="/app/team">${esc(t('c.cancel'))}</a></div>
    </form></div>` })}`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('team.form.title'), content, error, active: '/app/team' });
}

export function settingsPage({ t, lang, dir, user, path, settings, stats, flash, error }) {
  const content = `
    ${pageHead({ t, title: t('set.title'), sub: t('set.sub') })}
    <div class="grid-2">
      ${card({ title: t('set.title'), body: `<div class="card-body"><form method="post" action="/app/settings">
        ${field({ t, label: t('set.team'), name: 'team_name', value: settings.team_name })}
        ${field({ t, label: t('set.target'), name: 'target_month', type: 'number', value: settings.target_month, min: '0' })}
        ${field({ t, label: t('set.phone'), name: 'phone', value: settings.phone, ltr: true })}
        ${field({ t, label: t('set.address'), name: 'address', value: settings.address })}
        <div class="form-actions"><button class="btn" type="submit">${icon('check', 16)} ${esc(t('c.save'))}</button></div>
      </form></div>` })}
      ${card({ title: t('rep.title'), body: `<div class="card-body meta-list">
        <div class="meta-row"><span>${esc(t('rep.winrate'))}</span><b>${esc(String(stats.winRate))}%</b></div>
        <div class="meta-row"><span>${esc(t('rep.won'))}</span><b>${esc(money(lang, stats.wonValue))}</b></div>
        <div class="meta-row"><span>${esc(t('rep.open'))}</span><b>${esc(String(stats.open))}</b></div>
        <div class="meta-row"><span>${esc(t('rep.avg'))}</span><b>${esc(money(lang, stats.avg))}</b></div>
      </div>` })}
    </div>`;
  return appShell({ ...shell({ t, lang, dir, user, path }), title: t('set.title'), subtitle: t('set.sub'), content, flash, error, active: '/app/settings' });
}
