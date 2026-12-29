// One dictionary, two complete languages. Every visible string resolves
// through t(); no copy is written inline in a template.
export const LANGS = ['ar', 'en'];
export const DEFAULT_LANG = 'ar';

const D = {
  'err.title': ['حصلت مشكلة', 'Something went wrong'],
  'err.sub': ['العملية دي ما تمتش. جرّب تاني، ولو المشكلة فضلت كلم الدعم.', 'That did not go through. Try again, and contact support if it keeps happening.'],
  'err.back': ['رجوع للرئيسية', 'Back to home'],
  'err.linked.title': ['السجل ده مرتبط بسجلات تانية', 'That record is still linked to other records'],
  'err.linked.body': ['ما اتحذفش حاجة. السجلات دي لسه بتشير للسجل المطلوب، فاحذفها أو افصلها الأول.', 'Nothing was deleted. These records still point at it, so remove or detach them first.'],
  'err.conflict.title': ['التغيير ده ما ينفعش مع السجلات الموجودة', 'That change conflicts with existing records'],
  'err.conflict.body': ['القيمة دي بتشير لسجل مش موجود. راجع الاختيار وجرّب تاني.', 'A value in that request points at a record that does not exist. Check it and try again.'],
  'fk.order_items': ['سطور طلبات', 'order lines'],
  'fk.cart_items': ['سطور سلة', 'cart items'],
  'fk.reviews': ['تقييمات', 'reviews'],
  'fk.orders': ['طلبات', 'orders'],
  'fk.offers': ['عروض', 'offers'],
  'fk.payments': ['مدفوعات', 'payments'],
  'fk.enrollments': ['تسجيلات', 'enrollments'],
  'fk.lessons': ['دروس', 'lessons'],
  'fk.deals': ['فرص', 'deals'],
  'fk.tasks': ['مهام', 'tasks'],
  'fk.contacts': ['جهات اتصال', 'contacts'],
  'fk.services': ['خدمات', 'services'],
  'fk.projects': ['مشاريع', 'projects'],
  'fk.products': ['منتجات', 'products'],
  'fk.courses': ['كورسات', 'courses'],
  'fk.messages': ['رسائل', 'messages'],
  'fk.disputes': ['نزاعات', 'disputes'],
  'fk.leads': ['عملاء محتملين', 'leads'],
  'fk.clients': ['عملاء', 'clients'],
  'fk.providers': ['محترفون', 'professionals'],
  'fk.students': ['طلاب', 'students'],
  'fk.instructors': ['مدربون', 'instructors'],
  'fk.buyers': ['مشترون', 'buyers'],
  'fk.vendors': ['بائعون', 'vendors'],
  'fk.couriers': ['مناديب', 'couriers'],
  'fk.users': ['مستخدمون', 'users'],
  'nf.title': ['الصفحة مش موجودة', 'Page not found'],
  'nf.sub': ['الرابط ده مش موجود. ارجع للصفحة الرئيسية.', 'That link does not exist. Head back to the home page.'],
  'nf.back': ['الرئيسية', 'Home'],
  'del.notfound': ['السجل ده مش موجود', 'That record no longer exists'],
  'del.blocked': ['مش بنحذف {name}: فيه {refs} سجل مرتبط بيه. اوقفيه أو أرشيفيه بدل الحذف.', 'Cannot delete {name}: {refs} records point at it. Suspend or archive it instead.'],
  'brand.name': ['سمارت سي آر إم', 'Smart CRM'],
  'brand.tag': ['منصة إدارة المبيعات', 'Sales pipeline platform'],
  'brand.tagline': ['نظام واحد لفريق المبيعات: الشركات، جهات الاتصال، الفرص، المهام والتقارير — بالعربي والإنجليزي.', 'One system for the sales team: companies, contacts, deals, tasks and reports, in Arabic and English.'],
  'lang.switch': ['English', 'عربي'],
  'lang.label': ['اللغة', 'Language'],
  'nav.home': ['الرئيسية', 'Home'],
  'nav.pipeline': ['خط الفرص', 'Pipeline'],
  'nav.reports': ['التقارير', 'Reports'],
  'nav.login': ['دخول', 'Sign in'],
  'nav.demo': ['اطلب عرضاً', 'Request a demo'],
  'nav.talk': ['تحدث معنا', 'Talk to us'],

  'home.hero.title': ['كل فرصة بيع في مكان واحد', 'Every deal in one place'],
  'home.hero.sub': ['نظام مبيعات للشركات: سجّل الشركات وجهات الاتصال، تابع الفرص مرحلة بمرحلة، واعرف هدف الشهر من أول نظرة.', 'A sales system for companies: record companies and contacts, move deals stage by stage, and see the month target at a glance.'],
  'home.hero.cta1': ['اطلب عرضاً', 'Request a demo'],
  'home.hero.cta2': ['شاهد النظام', 'See the system'],
  'home.proof.1': ['كل الصفقات والعملاء في مكان واحد', 'Every deal and contact in one place'],
  'home.proof.2': ['صلاحيات لكل دور', 'Role-based access'],
  'home.proof.3': ['عربي وإنجليزي', 'Arabic and English'],
  'home.kpi.companies': ['شركة مسجلة', 'Companies'],
  'home.kpi.deals': ['فرصة بيع', 'Deals'],
  'home.kpi.won': ['قيمة الصفقات المكسوبة', 'Won value'],
  'home.kpi.tasks': ['مهمة مفتوحة', 'Open tasks'],
  'home.panel.title': ['حركة الفريق', 'Team activity'],
  'home.panel.note': ['آخر ١٤ يومًا', 'Last 14 days'],
  'home.how.title': ['من أول اتصال لحد إغلاق الصفقة', 'From first call to closed deal'],
  'home.how.sub': ['أربع خطوات، وكل خطوة مسجلة على النظام.', 'Four steps, each recorded in the system.'],
  'home.how.1.t': ['سجّل الشركة', 'Record the company'],
  'home.how.1.d': ['بيانات الشركة والقطاع والحجم وجهة الاتصال الأساسية.', 'Company details, industry, size and the main contact.'],
  'home.how.2.t': ['افتح فرصة', 'Open a deal'],
  'home.how.2.d': ['قيمة الفرصة والمرحلة وتاريخ الإغلاق المتوقع.', 'Deal value, stage and expected close date.'],
  'home.how.3.t': ['تابع المهام', 'Track tasks'],
  'home.how.3.d': ['مكالمات واجتماعات وعروض أسعار على لوحة واحدة.', 'Calls, meetings and quotes on one board.'],
  'home.how.4.t': ['اقرأ التقرير', 'Read the report'],
  'home.how.4.d': ['خط الفرص، نسب الإغلاق، وأداء كل مندوب.', 'Pipeline, win rates and performance per rep.'],
  'home.stages.title': ['مراحل خط الفرص', 'Pipeline stages'],
  'home.stages.sub': ['ست مراحل واضحة، وكل مرحلة بقيمتها وعدد فرصها.', 'Six clear stages, each with its value and deal count.'],
  'home.cta.title': ['جاهز تشغّل فريق المبيعات على النظام؟', 'Ready to run your sales team on it?'],
  'home.cta.sub': ['نجهّز لك الحساب والصلاحيات، ونستقبل أول شركة في نفس اليوم.', 'We set up the account and permissions, and take your first company the same day.'],
  'home.cta.btn': ['تحدث معنا', 'Talk to us'],
  'home.cta.btn2': ['دخول', 'Sign in'],

  'footer.product': ['النظام', 'Product'],
  'footer.support': ['الدعم', 'Support'],
  'footer.company': ['الشركة', 'Company'],
  'footer.help': ['مركز المساعدة', 'Help centre'],
  'footer.hours': ['مواعيد الدعم', 'Support hours'],
  'footer.terms': ['شروط الاستخدام', 'Terms of use'],
  'footer.privacy': ['سياسة الخصوصية', 'Privacy policy'],
  'footer.rights': ['جميع الحقوق محفوظة', 'All rights reserved'],
  'footer.system': ['نظام إدارة مبيعات متكامل', 'An integrated sales operations system'],

  'login.title': ['تسجيل الدخول', 'Sign in'],
  'login.sub': ['ادخل بحسابك أو استخدم حسابًا من حسابات العرض.', 'Use your account, or one of the demo accounts.'],
  'login.email': ['البريد الإلكتروني', 'Email'],
  'login.password': ['كلمة المرور', 'Password'],
  'login.submit': ['دخول', 'Sign in'],
  'login.demo': ['حسابات العرض — اضغط للدخول مباشرة', 'Demo accounts — click to sign in'],
  'login.demo.note': ['بيانات العرض للدخول فقط. كل الأسماء والأرقام تجريبية.', 'Demo data for sign-in only. All names and figures are fictional.'],
  'login.bad': ['البريد الإلكتروني أو كلمة المرور غير صحيحة', 'Wrong email or password'],
  'login.head': ['فريق المبيعات بيشتغل من مكان واحد', 'One place for the whole sales team'],
  'login.head.sub': ['ثلاث صلاحيات، ونفس النظام على الكمبيوتر والموبايل.', 'Three roles, the same system on desktop and mobile.'],
  'login.role.admin': ['مدير النظام', 'Administrator'],
  'login.role.staff': ['مندوب مبيعات', 'Sales rep'],
  'login.role.merchant': ['مدير المبيعات', 'Sales manager'],
  'login.hint.admin': ['صلاحية كاملة: الشركات، الفرص، الفريق، الإعدادات', 'Full access: companies, deals, team, settings'],
  'login.hint.staff': ['تطبيق المندوب: مهامي وفرصي', 'Rep app: my tasks and my deals'],
  'login.hint.merchant': ['لوحة المبيعات: الخط، التقارير، الأداء', 'Sales board: pipeline, reports, performance'],
  'login.back': ['رجوع للموقع', 'Back to site'],
};
export default D;

import { APP } from './dict-app.js';
Object.assign(D, APP);

export function t(lang, key, vars) {
  const entry = D[key];
  let out = entry ? (lang === 'en' ? entry[1] : entry[0]) : key;
  if (vars) for (const k of Object.keys(vars)) out = out.split(`{${k}}`).join(String(vars[k]));
  return out;
}

export function translator(lang) {
  const l = LANGS.includes(lang) ? lang : DEFAULT_LANG;
  const fn = (key, vars) => t(l, key, vars);
  fn.lang = l;
  fn.dir = l === 'en' ? 'ltr' : 'rtl';
  fn.other = l === 'en' ? 'ar' : 'en';
  return fn;
}

export function langFromCookie(header = '') {
  for (const part of String(header).split(';')) {
    const i = part.indexOf('=');
    if (i > -1 && part.slice(0, i).trim() === 'lang') {
      const v = part.slice(i + 1).trim();
      if (LANGS.includes(v)) return v;
    }
  }
  return null;
}

export function resolveLang(url, cookieHeader) {
  const q = url.searchParams.get('lang');
  if (q && LANGS.includes(q)) return q;
  return langFromCookie(cookieHeader) || DEFAULT_LANG;
}

export function pick(lang, row, field) {
  if (!row) return '';
  const primary = lang === 'en' ? row[`${field}_en`] : row[field];
  const fallback = lang === 'en' ? row[field] : row[`${field}_en`];
  return String(primary || fallback || '');
}
