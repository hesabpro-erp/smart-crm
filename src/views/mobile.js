import { doc, esc, icon, brandLockup, langSwitch } from '../ui.js';
import { pick } from '../i18n.js';
import { num, money, date } from '../format.js';

export function salesAppPage({ t, lang, dir, path, user, stats, tasks, deals, loggedIn }) {
  const tabs = [['m.home', 'home'], ['m.tasks', 'check'], ['m.deals', 'layers'], ['m.profile', 'user']];
  const body = `<div class="phone">
    <div class="phone-status"><span>9:41</span><span class="phone-sig"><i></i><i></i><i></i><i></i></span></div>
    <div class="phone-head">${brandLockup(lang, { size: 28 })}<span style="margin-inline-start:auto">${langSwitch(t, path)}</span></div>
    <div class="phone-body">
      <div class="phone-hero">
        <h2>${esc(t('m.greeting'))}, ${esc(pick(lang, user, 'name').split(' ')[0])}</h2>
        <p>${esc(pick(lang, user, 'job_title'))}</p>
        <div class="amount">${esc(money(lang, stats.pipeline))}</div>
        <p>${esc(t('m.pipeline'))}</p>
      </div>
      <div class="phone-stats">
        <div class="phone-stat"><b>${esc(money(lang, stats.won))}</b><span>${esc(t('m.wonMonth'))}</span></div>
        <div class="phone-stat"><b>${esc(num(stats.tasks))}</b><span>${esc(t('m.openTasks'))}</span></div>
        <div class="phone-stat"><b>${esc(num(deals.length))}</b><span>${esc(t('m.deals'))}</span></div>
      </div>
      <div>
        <div class="phone-sec-title"><span>${esc(t('m.todayTasks'))}</span><a href="/app/tasks">${esc(t('m.viewAll'))}</a></div>
        ${tasks.length ? tasks.slice(0, 3).map((x) => `<div class="phone-card">
          <span class="avatar">${icon('check', 15)}</span>
          <span style="flex:1"><b>${esc(pick(lang, x, 'title'))}</b><small>${esc(t('task.types.' + x.type))} · ${esc(date(lang, x.due_at))}</small></span>
        </div>`).join('') : `<div class="phone-card"><span style="flex:1"><small>${esc(t('m.noTasks'))}</small></span></div>`}
      </div>
      <div>
        <div class="phone-sec-title"><span>${esc(t('m.deals'))}</span><a href="/app/pipeline">${esc(t('m.viewAll'))}</a></div>
        ${deals.slice(0, 3).map((d) => `<div class="phone-card">
          <span class="avatar">${icon('layers', 15)}</span>
          <span style="flex:1"><b>${esc(pick(lang, d, 'title'))}</b><small>${esc(pick(lang, d, 'company'))} · ${esc(t('st.' + d.stage))}</small></span>
          <span class="svc-price">${esc(money(lang, d.value))}</span>
        </div>`).join('')}
      </div>
    </div>
    <nav class="phone-tabs">${tabs.map(([key, ic], i) => `<a class="phone-tab${i === 0 ? ' on' : ''}" href="/m/sales">${icon(ic, 18)}<span>${esc(t(key))}</span></a>`).join('')}</nav>
    <div class="phone-note">${esc(t('m.preview'))} · ${esc(loggedIn ? t('top.signed') : t('m.login'))}</div>
  </div>`;
  return doc({ lang, dir, title: `${t('m.sales')} · ${t('brand.name')}`, bodyClass: 'phone-page', body });
}
