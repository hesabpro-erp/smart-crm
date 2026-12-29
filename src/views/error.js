import { doc, esc, icon, brandLockup } from '../ui.js';

// The last line of the delete standard. Every route runs inside one try/catch,
// so this is what a person sees for the failures nobody anticipated: a titled
// page with a sentence, never the exception text, which is logged server-side.
export function errorPage({ t, lang, dir, status = 500, title, body, refs = [], backHref = '/', backLabel }) {
  const refRows = refs
    .map((r) => `<li><b>${esc(t('fk.' + r.table))}</b> <span>${esc(String(r.count))}</span></li>`)
    .join('');
  const inner = `
    <main class="err-wrap">
      <div class="err-card">
        <a class="err-brand" href="/">${brandLockup(lang, { size: 34 })}</a>
        <div class="err-code">${esc(String(status))}</div>
        <h1>${esc(title || t('err.title'))}</h1>
        <p>${esc(body || t('err.sub'))}</p>
        ${refRows ? `<ul class="err-refs">${refRows}</ul>` : ''}
        <a class="btn btn-primary" href="${esc(backHref)}">${esc(backLabel || t('err.back'))}</a>
      </div>
    </main>`;
  return doc({ lang, dir, title: title || t('err.title'), body: inner, bodyClass: 'err-body' });
}
