import { doc, esc, icon, brandLockup, langSwitch } from '../ui.js';
import { num, money } from '../format.js';

const DEMOS = [
  ['admin', 'admin@smartcrm.app', 'admin1234', 'login.hint.admin'],
  ['staff', 'staff@smartcrm.app', 'staff1234', 'login.hint.staff'],
  ['merchant', 'merchant@smartcrm.app', 'merchant1234', 'login.hint.merchant'],
];

export function loginPage({ t, lang, dir, path, kpis, error = '', email = '' }) {
  const body = `<div class="auth-wrap">
  <aside class="auth-side">
    <a href="/">${brandLockup(lang, { size: 38, light: true, tag: true })}</a>
    <h2>${esc(t('login.head'))}</h2>
    <p>${esc(t('login.head.sub'))}</p>
    <div class="auth-stats">
      <div><b>${esc(num(kpis.companies))}</b><span>${esc(t('home.kpi.companies'))}</span></div>
      <div><b>${esc(num(kpis.openDeals))}</b><span>${esc(t('home.kpi.deals'))}</span></div>
      <div><b>${esc(money(lang, kpis.pipeline))}</b><span>${esc(t('ov.kpi.pipeline'))}</span></div>
    </div>
  </aside>
  <main class="auth-main"><div class="auth-card">
    <div class="auth-top"><a href="/" class="btn btn-ghost btn-sm">${icon('arrow', 15).replace('class="i"', 'class="i i-back"')} ${esc(t('login.back'))}</a>${langSwitch(t, path)}</div>
    <a href="/" class="mobile-brand">${brandLockup(lang, { size: 34 })}</a>
    <h1>${esc(t('login.title'))}</h1>
    <p class="sub">${esc(t('login.sub'))}</p>
    ${error ? `<div class="alert alert-error">${icon('x', 16)}<span>${esc(error)}</span></div>` : ''}
    <form method="post" action="/login">
      <div class="field"><label for="email">${esc(t('login.email'))}</label>
        <input id="email" name="email" type="email" dir="ltr" value="${esc(email)}" placeholder="admin@smartcrm.app" required autocomplete="username" /></div>
      <div class="field"><label for="password">${esc(t('login.password'))}</label>
        <input id="password" name="password" type="password" dir="ltr" placeholder="••••••••" required autocomplete="current-password" /></div>
      <button class="btn btn-block" type="submit">${esc(t('login.submit'))}</button>
    </form>
    <div class="divider">${esc(t('login.demo'))}</div>
    <div class="demo-list">
      ${DEMOS.map(([role, mail, pass, hint]) => `<a class="demo-btn" href="/login/demo/${role}">
        <span><b>${esc(t('login.role.' + role))}</b><small>${esc(mail)} · ${esc(pass)}</small></span>
        <span class="demo-what">${esc(t(hint))}</span>
      </a>`).join('')}
    </div>
  </div></main>
</div>`;
  return doc({ lang, dir, title: `${t('login.title')} · ${t('brand.name')}`, description: t('login.sub'), body });
}
