import { doc, esc, icon, brandLockup, langSwitch } from '../ui.js';
import { getSetting, getSettingEn } from '../db.js';
import { pick } from '../i18n.js';
import { dayMonth, money, num, plural } from '../format.js';

function nav({ t, lang, path }) {
  const links = [['/', 'nav.home'], ['/#pipeline', 'nav.pipeline'], ['/#reports', 'nav.reports']];
  return `<header class="nav"><div class="nav-inner">
    <a href="/">${brandLockup(lang, { size: 34 })}</a>
    <nav class="nav-links">${links.map(([h, k]) => `<a href="${h}">${esc(t(k))}</a>`).join('')}</nav>
    <div class="nav-actions">${langSwitch(t, path)}<a class="btn btn-sm" href="/login">${esc(t('nav.login'))}</a></div>
  </div></header>`;
}

function footer({ t, lang }) {
  const phone = lang === 'en' ? getSettingEn('phone') : getSetting('phone');
  const address = lang === 'en' ? getSettingEn('address') : getSetting('address');
  const note = lang === 'en' ? getSettingEn('footer_note') : getSetting('footer_note');
  return `<footer class="footer"><div class="footer-inner">
    <div>
      <a href="/">${brandLockup(lang, { size: 36, light: true, tag: true })}</a>
      <p>${esc(t('brand.tagline'))}</p>
      <div class="footer-badges"><span>${icon('check', 14)} ${esc(t('home.proof.1'))}</span><span>${icon('check', 14)} ${esc(t('home.proof.3'))}</span></div>
    </div>
    <div><h4>${esc(t('footer.product'))}</h4><ul>
      <li><a href="/#pipeline">${esc(t('nav.pipeline'))}</a></li>
      <li><a href="/#reports">${esc(t('nav.reports'))}</a></li>
      <li><a href="/login">${esc(t('nav.login'))}</a></li>
    </ul></div>
    <div><h4>${esc(t('footer.support'))}</h4><ul>
      <li dir="ltr">${esc(phone)}</li>
      <li>${esc(address)}</li>
      <li>${esc(t('footer.help'))}</li>
    </ul></div>
    <div><h4>${esc(t('footer.company'))}</h4><ul>
      <li>${esc(t('footer.terms'))}</li>
      <li>${esc(t('footer.privacy'))}</li>
    </ul></div>
  </div>
  <div class="footer-note"><span>© 2026 ${esc(t('brand.name'))} · ${esc(t('footer.rights'))}</span><span>${esc(note)}</span></div></footer>`;
}

export function landingPage({ t, lang, dir, path, kpis, series, stages, companies }) {
  const s12 = series.slice(-12);
  const max = Math.max(...s12.map((s) => s.orders), 1);
  const bars = `<div class="chart" aria-hidden="true">${s12.map((s) => `<div class="chart-col"><div class="chart-bar" style="height:${Math.max(8, Math.round((s.orders / max) * 100))}%"></div></div>`).join('')}</div>
      <div class="mini-axis"><span>${esc(dayMonth(lang, s12[0].day))}</span><span>${esc(dayMonth(lang, s12[Math.floor((s12.length - 1) / 2)].day))}</span><span>${esc(dayMonth(lang, s12[s12.length - 1].day))}</span></div>`;
  const body = `${nav({ t, lang, path })}
<main>
  <section class="hero"><div class="hero-inner">
    <div class="hero-copy">
      <h1>${esc(t('home.hero.title'))}</h1>
      <p class="lead">${esc(t('home.hero.sub'))}</p>
      <div class="hero-actions">
        <a class="btn btn-lg" href="/login">${esc(t('home.hero.cta1'))}${icon('arrow', 17).replace('class="i"', 'class="i i-fwd"')}</a>
        <a class="btn btn-outline btn-lg" href="#pipeline">${esc(t('home.hero.cta2'))}</a>
      </div>
      <div class="hero-proof">
        <span>${icon('check', 15)} ${esc(t('home.proof.1'))}</span>
        <span>${icon('check', 15)} ${esc(t('home.proof.2'))}</span>
        <span>${icon('check', 15)} ${esc(t('home.proof.3'))}</span>
      </div>
    </div>
    <div class="hero-panel">
      <div class="hero-panel-head"><h3>${esc(t('home.panel.title'))}</h3><span>${esc(t('home.panel.note'))}</span></div>
      <div class="mini-kpis">
        <div class="mini-kpi"><b>${esc(num(kpis.companies))}</b><span>${esc(t('home.kpi.companies'))}</span></div>
        <div class="mini-kpi"><b>${esc(num(kpis.openDeals))}</b><span>${esc(t('home.kpi.deals'))}</span></div>
        <div class="mini-kpi"><b>${esc(num(kpis.tasksToday))}</b><span>${esc(t('home.kpi.tasks'))}</span></div>
      </div>
      ${bars}
    </div>
  </div></section>

  <section class="section" id="pipeline">
    <div class="section-head"><div><h2>${esc(t('home.stages.title'))}</h2><p>${esc(t('home.stages.sub'))}</p></div></div>
    <div class="feature-grid">
      ${['qualified', 'meeting', 'proposal', 'negotiation', 'won', 'lost'].map((stage) => {
        const hit = stages.find((s) => s.stage === stage) || { n: 0, value: 0 };
        return `<div class="feature"><div class="ico">${icon('layers', 20)}</div><h3>${esc(t('st.' + stage))}</h3><p>${esc(plural(lang, hit.n, 'c.deal', t))} · ${esc(money(lang, hit.value))}</p></div>`;
      }).join('')}
    </div>
  </section>

  <section class="section alt">
    <div class="section-head"><div><h2>${esc(t('home.how.title'))}</h2><p>${esc(t('home.how.sub'))}</p></div></div>
    <div class="feature-grid">
      ${[['briefcase', 1], ['layers', 2], ['check', 3], ['chart', 4]].map(([ic, n]) => `<div class="feature"><div class="ico">${icon(ic, 21)}</div><h3>${esc(t(`home.how.${n}.t`))}</h3><p>${esc(t(`home.how.${n}.d`))}</p></div>`).join('')}
    </div>
  </section>

  <section class="section" id="reports">
    <div class="section-head"><div><h2>${esc(t('co.title'))}</h2><p>${esc(t('co.sub'))}</p></div></div>
    <div class="two-col">
      <div class="list-card"><h3>${esc(t('co.title'))}</h3>
        ${companies.slice(0, 6).map((c) => `<div class="row-item">
          <span class="avatar">${esc(pick(lang, c, 'name').charAt(0))}</span>
          <span><b>${esc(pick(lang, c, 'name'))}</b><small>${esc(pick(lang, c, 'industry'))} · ${esc(pick(lang, c, 'city'))}</small></span>
          <span class="right"><b>${esc(money(lang, c.pipeline))}</b><small>${esc(plural(lang, c.deals, 'c.deal', t))}</small></span>
        </div>`).join('')}
      </div>
      <div class="list-card"><h3>${esc(t('rep.title'))}</h3>
        <div class="meta-list">
          <div class="meta-row"><span>${esc(t('rep.open'))}</span><b>${esc(num(kpis.openDeals))}</b></div>
          <div class="meta-row"><span>${esc(t('ov.kpi.pipeline'))}</span><b>${esc(money(lang, kpis.pipeline))}</b></div>
          <div class="meta-row"><span>${esc(t('rep.won'))}</span><b>${esc(money(lang, kpis.wonMonth))}</b></div>
          <div class="meta-row"><span>${esc(t('home.kpi.companies'))}</span><b>${esc(num(kpis.companies))}</b></div>
        </div>
      </div>
    </div>
  </section>

  <section class="cta-band"><div class="cta-inner">
    <div><h2>${esc(t('home.cta.title'))}</h2><p>${esc(t('home.cta.sub'))}</p></div>
    <div class="cta-actions"><a class="btn btn-lg" href="/login">${esc(t('home.cta.btn'))}</a><a class="btn btn-outline btn-lg" href="/login">${esc(t('home.cta.btn2'))}</a></div>
  </div></section>
</main>
${footer({ t, lang })}`;
  return doc({ lang, dir, title: `${t('brand.name')} · ${t('brand.tag')}`, description: t('brand.tagline'), body });
}
