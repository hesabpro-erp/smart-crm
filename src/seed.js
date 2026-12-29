import { db, one, run } from './db.js';
import { hashPassword } from './auth.js';
import { SCHEMA_VERSION } from './db.js';
import { isoDay } from './format.js';

function lcg(seed) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

// [ar, en]
const INDUSTRIES = [
  ['مقاولات', 'Contracting'], ['إنشاءات', 'Construction'], ['تجارة تجزئة', 'Retail'],
  ['تصنيع', 'Manufacturing'], ['لوجستيات', 'Logistics'], ['رعاية صحية', 'Healthcare'],
  ['هندسة', 'Engineering'], ['تقنية', 'Technology'], ['أغذية', 'Food'],
  ['أثاث', 'Furniture'], ['صيدلة', 'Pharmacy'], ['زراعة', 'Agriculture'],
  ['تعليم', 'Education'], ['توريدات', 'Supplies'],
];
const CITIES = [['القاهرة', 'Cairo'], ['الجيزة', 'Giza'], ['الإسكندرية', 'Alexandria'], ['المنصورة', 'Mansoura'], ['أسيوط', 'Assiut'], ['المنيا', 'Minya'], ['قنا', 'Qena'], ['سوهاج', 'Sohag'], ['الفيوم', 'Fayoum'], ['المحلة', 'Mahalla']];
const SIZES = [['small', 'صغيرة', 'Small'], ['medium', 'متوسطة', 'Medium'], ['large', 'كبيرة', 'Large']];
const SOURCES = [['الموقع', 'Website'], ['معرض تجاري', 'Trade show'], ['توصية عميل', 'Referral'], ['لينكدإن', 'LinkedIn'], ['اتصال بارد', 'Cold call'], ['حملة إعلانية', 'Campaign']];
const COMPANIES = [
  ['شركة النور', 'Al Nour Contracting', 0, 0, 3, 0], ['مجموعة البناء', 'El Benaa Group', 1, 1, 2, 1],
  ['متاجر الأمل', 'Amal Stores', 2, 4, 1, 2], ['مصنع الرواد', 'El Rowad Factory', 3, 2, 2, 3],
  ['مؤسسة الدلتا', 'Delta Logistics', 4, 3, 1, 4], ['مركز الأمل الطبي', 'Amal Medical Centre', 5, 4, 0, 5],
  ['أسواق المدينة', 'Madina Markets', 2, 5, 2, 6], ['مكتب الإعمار', 'El Emaar Office', 6, 6, 0, 7],
  ['شركة الأفق للبرمجيات', 'Ofoq Software', 7, 0, 1, 8], ['مخبز الصفا', 'El Safa Bakery', 8, 4, 0, 9],
  ['معرض الأناقة', 'El Anaqa Gallery', 9, 5, 1, 10], ['صيدلية الرحمة', 'El Rahma Pharmacy', 10, 4, 0, 11],
  ['مزرعة الوادي', 'El Wadi Farm', 11, 8, 1, 12], ['شركة تكنو مصر', 'Techno Masr', 7, 0, 2, 13],
  ['مؤسسة الصعيد', 'El Saeed Contracting', 0, 7, 1, 14], ['مركز النخبة', 'El Nokhba Centre', 12, 4, 0, 15],
  ['شركة النيل للتوريدات', 'Nile Supplies', 13, 0, 2, 16], ['مصنع الحرية', 'El Horrya Factory', 3, 9, 1, 17],
];
const CONTACTS = [
  ['أ. هشام النور', 'Hisham El Nour', 'مدير عام', 'General manager'], ['م. كريم فؤاد', 'Karim Fouad', 'مدير مشاريع', 'Projects manager'],
  ['أ. سارة حسن', 'Sara Hassan', 'مسؤول مشتريات', 'Purchasing officer'], ['م. طارق سعيد', 'Tarek Saeed', 'مدير مصنع', 'Plant manager'],
  ['أ. سامي عبد الله', 'Sami Abdallah', 'مدير تشغيل', 'Operations manager'], ['د. منى عادل', 'Mona Adel', 'مدير طبي', 'Medical director'],
  ['أ. هالة سمير', 'Hala Samir', 'مدير فروع', 'Branches manager'], ['أ. ياسر فتحي', 'Yasser Fathy', 'شريك', 'Partner'],
  ['م. زياد مراد', 'Ziad Morad', 'مدير تقني', 'CTO'], ['أ. إبراهيم علي', 'Ibrahim Ali', 'مالك', 'Owner'],
  ['أ. دينا رأفت', 'Dina Raafat', 'مدير معرض', 'Showroom manager'], ['د. أميرة سامي', 'Amira Sami', 'مالك', 'Owner'],
  ['أ. حسام الدين', 'Hossam El Din', 'مدير مزرعة', 'Farm manager'], ['م. أحمد سامي', 'Ahmed Sami', 'مدير تقني', 'CTO'],
  ['م. علي بدوي', 'Ali Badawy', 'مدير مشاريع', 'Projects manager'], ['أ. نورهان محمد', 'Nourhan Mohamed', 'مدير مركز', 'Centre manager'],
  ['أ. مصطفى كامل', 'Mostafa Kamel', 'مدير توريدات', 'Supplies manager'], ['م. عمرو زكي', 'Amr Zaki', 'مدير إنتاج', 'Production manager'],
];
const DEALS = [
  ['تجديد عقد الصيانة السنوي', 'Annual maintenance contract renewal', 240000, 'proposal'],
  ['توريد معدات موقع جديدة', 'New site equipment supply', 480000, 'negotiation'],
  ['نظام نقاط بيع لفروع جديدة', 'POS rollout for new branches', 165000, 'meeting'],
  ['خط إنتاج إضافي', 'Additional production line', 620000, 'qualified'],
  ['عقد شحن سنوي', 'Annual freight contract', 310000, 'proposal'],
  ['أجهزة مركز طبي جديد', 'Equipment for a new medical centre', 275000, 'won'],
  ['توسعة أسواق المدينة', 'Madina Markets expansion', 190000, 'meeting'],
  ['استشارة هندسية لمشروع', 'Engineering consultancy', 95000, 'qualified'],
  ['منصة إدارة الفريق', 'Team management platform', 210000, 'proposal'],
  ['توريد دقيق مخابز', 'Bakery flour supply', 78000, 'won'],
  ['تجهيز معرض أثاث', 'Furniture showroom fit-out', 132000, 'negotiation'],
  ['توريد صيدلية شهري', 'Monthly pharmacy supply', 54000, 'won'],
  ['نظام ري ذكي', 'Smart irrigation system', 168000, 'meeting'],
  ['عقد دعم تقني سنوي', 'Annual technical support', 320000, 'negotiation'],
  ['مقاولات مبنى إداري', 'Administrative building works', 890000, 'qualified'],
  ['أجهزة معمل مركز تعليمي', 'Lab equipment for a training centre', 112000, 'lost'],
  ['توريد مستلزمات تشغيل', 'Operations supplies contract', 260000, 'proposal'],
  ['توسعة خط تصنيع', 'Manufacturing line expansion', 430000, 'meeting'],
];
const TASK_TYPES = [['call', 'مكالمة', 'Call'], ['meeting', 'اجتماع', 'Meeting'], ['followup', 'متابعة عرض', 'Follow-up'], ['quote', 'إرسال عرض سعر', 'Send quote'], ['email', 'بريد', 'Email']];
const TASK_TITLES = [
  ['اتصال بجهة الاتصال لتأكيد الموعد', 'Call the contact to confirm the meeting'],
  ['اجتماع مراجعة العرض الفني', 'Technical proposal review meeting'],
  ['إرسال عرض السعر النهائي', 'Send the final quote'],
  ['متابعة رد العميل على العرض', 'Follow up on the client reply'],
  ['زيارة الموقع', 'Site visit'],
  ['تجهيز ملف الشركة', 'Prepare the company file'],
];
const LEADS = [
  ['مطاعم البحر', 'Sea Restaurants', 'أ. محمد صابر', 'Mohamed Saber', 2], ['شركة سما للشحن', 'Sama Shipping', 'أ. ليلى فؤاد', 'Laila Fouad', 1],
  ['مجمع الشفاء الطبي', 'El Shifa Medical', 'د. أحمد رفعت', 'Ahmed Refaat', 5], ['مدارس المستقبل', 'Future Schools', 'أ. هدى كامل', 'Hoda Kamel', 3],
  ['مصنع النسيج الحديث', 'Modern Textile', 'م. سامح داود', 'Sameh Dawood', 4], ['مزارع الدلتا', 'Delta Farms', 'أ. رامي سعد', 'Ramy Saad', 0],
];

export function seed() {
  const r = lcg(20261229);
  // vary the hour per row: a table where every record was created at 09:00
  // reads as generated data, not as a business day
  let stampSeed = 7;
  const stamp = (d, h) => {
    const hour = h ?? [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19][stampSeed++ % 12];
    const minute = [5, 12, 23, 31, 40, 47, 52][stampSeed % 7];
    return `${d} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`;
  };

  db.exec('DELETE FROM tasks; DELETE FROM deals; DELETE FROM contacts; DELETE FROM leads; DELETE FROM companies; DELETE FROM users; DELETE FROM settings;');

  const insUser = db.prepare('INSERT INTO users (name, name_en, email, password_hash, role, job_title, job_title_en, phone, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insUser.run('محمد رجب', 'Mohamed Ragab', 'admin@smartcrm.app', hashPassword('admin1234'), 'admin', 'المدير', 'Administrator', '0100 111 2233', stamp(isoDay(-300)));
  insUser.run('منى عادل', 'Mona Adel', 'staff@smartcrm.app', hashPassword('staff1234'), 'staff', 'مندوب المبيعات', 'Sales rep', '0100 222 3344', stamp(isoDay(-240)));
  insUser.run('كريم فؤاد', 'Karim Fouad', 'merchant@smartcrm.app', hashPassword('merchant1234'), 'merchant', 'مدير المبيعات', 'Sales manager', '0100 333 4455', stamp(isoDay(-200)));
  insUser.run('هالة سمير', 'Hala Samir', 'hala@smartcrm.app', hashPassword('hala12345'), 'staff', 'مندوب المبيعات', 'Sales rep', '0100 444 5566', stamp(isoDay(-150)));

  const insCompany = db.prepare('INSERT INTO companies (id, name, name_en, industry, industry_en, city, city_en, phone, site, size, owner_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  COMPANIES.forEach((c, i) => {
    const ind = INDUSTRIES[c[2]];
    const city = CITIES[c[3]];
    const size = SIZES[c[4] % SIZES.length];
    insCompany.run(i + 1, c[0], c[1], ind[0], ind[1], city[0], city[1], `0100 55${String(i).padStart(2, '0')} 77`, `${c[1].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.com`, size[0], (i % 4) + 1, stamp(isoDay(-(60 + i * 3))));
  });

  const insContact = db.prepare('INSERT INTO contacts (company_id, name, name_en, title, title_en, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?)');
  CONTACTS.forEach((c, i) => insContact.run(i + 1, c[0], c[1], c[2], c[3], `contact${i + 1}@company-${i + 1}.example`, `0111 22${String(i).padStart(2, '0')} 99`));

  const insDeal = db.prepare('INSERT INTO deals (id, title, title_en, company_id, contact_id, value, stage, probability, close_date, source, source_en, owner_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const prob = { qualified: 20, meeting: 40, proposal: 60, negotiation: 80, won: 100, lost: 0 };
  DEALS.forEach((d, i) => {
    const stage = d[3];
    const src = SOURCES[i % SOURCES.length];
    insDeal.run(i + 1, d[0], d[1], i + 1, i + 1, d[2], stage, prob[stage], isoDay(5 + (i % 40)), src[0], src[1], (i % 4) + 1, stamp(isoDay(-(i % 45))));
  });
  // history so the 14-day chart is a real query
  for (let i = 0; i < 46; i++) {
    const day = 1 + Math.floor(r() * 13);
    const base = DEALS[i % DEALS.length];
    const src = SOURCES[i % SOURCES.length];
    const stage = ['qualified', 'meeting', 'proposal', 'won', 'lost'][i % 5];
    insDeal.run(DEALS.length + i + 1, base[0], base[1], (i % COMPANIES.length) + 1, (i % CONTACTS.length) + 1, 40000 + Math.floor(r() * 400000), stage, prob[stage], isoDay(-day + 10), src[0], src[1], (i % 4) + 1, stamp(isoDay(-day)));
  }

  const insTask = db.prepare('INSERT INTO tasks (title, title_en, type, due_at, status, owner_id, deal_id, company_id, notes, notes_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  for (let i = 0; i < 34; i++) {
    const t = TASK_TITLES[i % TASK_TITLES.length];
    const type = TASK_TYPES[i % TASK_TYPES.length][0];
    insTask.run(t[0], t[1], type, `${isoDay(i % 9)} 1${i % 8}:30:00`, i % 5 === 0 ? 'done' : 'open', (i % 4) + 1, (i % DEALS.length) + 1, (i % COMPANIES.length) + 1, '', '');
  }

  const insLead = db.prepare('INSERT INTO leads (company_name, company_name_en, contact_name, contact_name_en, phone, source, source_en, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  LEADS.forEach((l, i) => {
    const src = SOURCES[l[4]];
    insLead.run(l[0], l[1], l[2], l[3], `0122 33${String(i).padStart(2, '0')} 11`, src[0], src[1], i < 4 ? 'new' : i < 5 ? 'contacted' : 'converted', stamp(isoDay(-(i + 1))));
  });

  const insSetting = db.prepare('INSERT INTO settings (key, value, value_en) VALUES (?, ?, ?)');
  for (const [k, v, ve] of [
    ['schema_version', SCHEMA_VERSION, SCHEMA_VERSION],
    ['company_name', 'سمارت سي آر إم', 'Smart CRM'],
    ['team_name', 'فريق المبيعات - القاهرة', 'Sales team - Cairo'],
    ['phone', '022 345 6789', '022 345 6789'],
    ['address', 'القاهرة - مدينة نصر - برج النيل', 'Cairo - Nasr City - Nile Tower'],
    ['target_month', '3500000', '3500000'],
    ['footer_note', 'نظام إدارة مبيعات متكامل.', 'An integrated sales operations system.'],
  ]) insSetting.run(k, v, ve);

  return { companies: COMPANIES.length };
}
