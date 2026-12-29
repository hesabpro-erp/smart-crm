// Locale-aware formatting. Digits stay Latin in both languages (standard in
// Egyptian business software); month names, currency labels and order follow
// the active language.
const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const NF = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const NF1 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

// ---- timestamps -----------------------------------------------------------
// Stored values are UTC instants (ISO with Z). The restaurant's own timezone is
// the only thing that decides how they read, never the host's.
export const TZ = 'Africa/Cairo';

const stampFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
});
const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
const ymdFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

function tzOffsetMinutes(date) {
  const p = {};
  for (const x of stampFmt.formatToParts(date)) if (x.type !== 'literal') p[x.type] = x.value;
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return (asUTC - date.getTime()) / 60000;
}

// A naive 'YYYY-MM-DD HH:MM:SS' is Cairo wall clock (the old storage shape);
// anything else is already an instant and is parsed as-is.
export function toInstant(input) {
  const s = String(input || '').trim();
  if (!s) return null;
  const naive = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})$/.exec(s);
  if (!naive) {
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const guess = Date.parse(`${naive[1]}T${naive[2]}Z`);
  const off1 = tzOffsetMinutes(new Date(guess));
  let ts = guess - off1 * 60000;
  const off2 = tzOffsetMinutes(new Date(ts));
  if (off2 !== off1) ts = guess - off2 * 60000;
  return new Date(ts);
}

export function cairoLocalToUtc(naive) {
  const d = toInstant(naive);
  return d ? d.toISOString() : null;
}

export function nowInstant() {
  return new Date().toISOString();
}

export function localYmd(input) {
  const d = toInstant(input);
  return d ? ymdFmt.format(d) : '';
}

export function num(value) {
  return NF.format(Math.round(Number(value || 0)));
}

export function dec(value) {
  return NF1.format(Number(value || 0));
}

export function money(lang, value) {
  const v = num(value);
  // non-breaking space keeps the currency and the number on one line
  return lang === 'en' ? `EGP\u00A0${v}` : `${v}\u00A0ج.م`;
}

export function pct(value) {
  return `${num(value)}%`;
}

export function isoDay(offset = 0) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parts(input) {
  const [y, m, d] = (localYmd(input) || '1970-01-01').split('-').map(Number);
  return { y, m, d, dt: new Date(Date.UTC(y, (m || 1) - 1, d || 1)) };
}

export function dayMonth(lang, iso) {
  const { m, d } = parts(iso);
  return lang === 'en' ? `${d} ${EN_MONTHS[m - 1]}` : `${d} ${AR_MONTHS[m - 1]}`;
}

export function weekday(lang, iso) {
  const { dt } = parts(iso);
  return (lang === 'en' ? EN_DAYS : AR_DAYS)[dt.getDay()];
}

export function date(lang, input) {
  if (!input) return '';
  const { y, m, d } = parts(input);
  return lang === 'en' ? `${EN_MONTHS[m - 1]} ${d}, ${y}` : `${d} ${AR_MONTHS[m - 1]} ${y}`;
}

export function dateTime(lang, input) {
  if (!input) return '';
  const dt = toInstant(input);
  if (!dt) return date(lang, input);
  const [hh, mm] = clockFmt.format(dt).split(':');
  const h = Number(hh);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = lang === 'en' ? (h < 12 ? 'AM' : 'PM') : (h < 12 ? 'ص' : 'م');
  return `${dayMonth(lang, input)} · ${hour12}:${mm} ${suffix}`;
}

export function ago(lang, input) {
  const then = toInstant(input);
  const diff = Math.max(1, Math.round((Date.now() - (then ? then.getTime() : Date.now())) / 60000));
  if (lang === 'en') {
    if (diff < 60) return `${diff} min ago`;
    const h = Math.round(diff / 60);
    return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
  }
  if (diff < 60) return `قبل ${diff} دقيقة`;
  const h = Math.round(diff / 60);
  return h < 24 ? `قبل ${h} ساعة` : `قبل ${Math.round(h / 24)} يوم`;
}

export function statusKey(value) {
  return `st.${String(value || '').toLowerCase()}`;
}

export { AR_MONTHS, EN_MONTHS };

// Count + noun that agrees with the number in both languages. Arabic needs four
// forms (1, 2, 3-10, 11+); English needs two. `key` is the dictionary base name.
export function plural(lang, n, key, t) {
  const v = Number(n) || 0;
  const form = lang === 'en'
    ? (v === 1 ? 'one' : 'other')
    : (v === 1 ? 'one' : v === 2 ? 'two' : (v >= 3 && v <= 10 ? 'few' : 'other'));
  return `${num(v)} ${t(`${key}.${form}`)}`;
}
