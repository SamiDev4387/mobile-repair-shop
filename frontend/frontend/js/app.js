'use strict';
/* FixGo & Deliver - Customer web app (HTML/CSS/JS)
   CONFIG.MOCK=true  -> runs alone with localStorage (for demo/testing)
   CONFIG.MOCK=false -> calls the Java REST backend at CONFIG.BASE (see endpoints in req/mock) */
const CONFIG = { MOCK: true, BASE: 'http://localhost:8080/api' };

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DB = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }
};
const sar = n => n.toFixed(2) + ' SAR';
let lang = localStorage.getItem('lang') || 'ar';

/* ---------- translations ---------- */
const L = {
  ar: {
    login: 'تسجيل الدخول', signup: 'حساب جديد', name: 'الاسم الكامل', phone: 'رقم الجوال', sendOtp: 'إرسال رمز التحقق', otp: 'رمز التحقق (6 أرقام)',
    verify: 'تأكيد الرمز', devices: 'أجهزتي', newReq: 'طلب صيانة', tickets: 'طلباتي', logout: 'خروج', lang: 'English',
    brand: 'الماركة', model: 'الموديل', imei: 'رقم IMEI (15 رقم)', addDev: 'حفظ الجهاز', del: 'حذف', noDev: 'لا توجد أجهزة. سجّل جهازك الأول لتبدأ طلب صيانة.',
    device: 'الجهاز', issue: 'نوع العطل', desc: 'وصف المشكلة', photos: 'صور الجهاز (حتى 6)', area: 'منطقة الاستلام', address: 'العنوان بالتفصيل',
    date: 'تاريخ الاستلام', slot: 'الوقت', book: 'إرسال الطلب', noTk: 'لا توجد طلبات بعد. ابدأ بطلب صيانة جديد.', back: 'رجوع',
    quote: 'عرض السعر', parts: 'قطع الغيار', labor: 'أجرة العمل', fee: 'رسوم التوصيل', vat: 'ضريبة القيمة المضافة 15%', total: 'الإجمالي',
    approve: 'الموافقة على السعر', reject: 'رفض السعر', payCard: 'الدفع بالبطاقة', payCod: 'الدفع عند الاستلام', paid: 'تم الدفع', print: 'طباعة الفاتورة (PDF)',
    rate: 'قيّم الخدمة والسائق', rateSend: 'إرسال التقييم', warranty: 'طلب ضمان', driverLive: 'موقع السائق (يتحدث كل 10 ثوانٍ)', demo: 'للتجربة فقط: تقديم الحالة التالية',
    ticket: 'الطلب', status: 'الحالة', timeline: 'مراحل الطلب', invoice: 'الفاتورة', dropoff: 'خارج نطاق الخدمة. يمكنك تسليم الجهاز في المحل بدلاً من الاستلام.',
    // validation + errors
    vName: 'اكتب الاسم (3 أحرف على الأقل).', vPhone: 'رقم الجوال يبدأ بـ 05 ويتكون من 10 أرقام.', vOtp: 'الرمز يتكون من 6 أرقام.', vBrand: 'اختر الماركة.',
    vModel: 'اكتب الموديل.', vImei: 'IMEI يجب أن يكون 15 رقماً وصحيحاً (فحص Luhn).', vDev: 'اختر الجهاز.', vIssue: 'اختر نوع العطل.', vDesc: 'اكتب وصفاً (حتى 500 حرف).',
    vPhotos: 'الصور: حتى 6 ملفات صور، كل ملف أقل من 5MB.', vAddr: 'اكتب العنوان.', vDate: 'اختر تاريخاً من اليوم حتى 14 يوماً قادمة.', vSlot: 'اختر وقتاً صحيحاً خلال ساعات العمل.',
    exists: 'الرقم مسجل مسبقاً. سجّل الدخول.', notFound: 'الرقم غير مسجل. أنشئ حساباً جديداً.', locked: 'تم القفل 15 دقيقة بعد 5 محاولات خاطئة.', badOtp: 'الرمز غير صحيح.',
    expired: 'انتهت صلاحية الرمز (5 دقائق). أرسل رمزاً جديداً.', authReq: 'انتهت الجلسة. سجّل الدخول من جديد.', imeiDup: 'هذا الـ IMEI مسجل مسبقاً.', openTk: 'يوجد طلب مفتوح لهذا الجهاز.',
    approveFirst: 'يجب الموافقة على السعر أو رفضه أولاً.', offline: 'لا يوجد اتصال. تم حفظ عملك وسيُرسل تلقائياً.', synced: 'تمت المزامنة.', done: 'تم بنجاح.', created: 'تم إنشاء الطلب رقم ',
    demoCode: 'رمز التجربة: ', fail: 'حدث خطأ. حاول مرة أخرى.', areas: ['أبحر', 'الحمراء', 'الروضة', 'الصفا', 'خارج نطاق الخدمة'],
    issues: ['شاشة مكسورة', 'بطارية', 'منفذ شحن', 'تلف بالماء', 'مشكلة برمجية', 'أخرى'], st: ['تم الطلب', 'تم الاستلام', 'في المحل', 'قيد الفحص', 'بانتظار موافقتك', 'قيد الإصلاح', 'جاهز', 'في الطريق إليك', 'تم التسليم']
  },
  en: {
    login: 'Log in', signup: 'New account', name: 'Full name', phone: 'Mobile number', sendOtp: 'Send code', otp: 'Verification code (6 digits)',
    verify: 'Verify code', devices: 'My devices', newReq: 'New repair', tickets: 'My repairs', logout: 'Log out', lang: 'العربية',
    brand: 'Brand', model: 'Model', imei: 'IMEI (15 digits)', addDev: 'Save device', del: 'Delete', noDev: 'No devices yet. Register your first device to book a repair.',
    device: 'Device', issue: 'Issue type', desc: 'Describe the problem', photos: 'Device photos (up to 6)', area: 'Pickup area', address: 'Full address',
    date: 'Pickup date', slot: 'Time slot', book: 'Submit request', noTk: 'No repairs yet. Book your first repair.', back: 'Back',
    quote: 'Quote', parts: 'Parts', labor: 'Labor', fee: 'Delivery fee', vat: 'VAT 15%', total: 'Total',
    approve: 'Approve quote', reject: 'Reject quote', payCard: 'Pay by card', payCod: 'Cash on delivery', paid: 'Paid', print: 'Print invoice (PDF)',
    rate: 'Rate the service and driver', rateSend: 'Send rating', warranty: 'Claim warranty', driverLive: 'Driver location (refreshes every 10 s)', demo: 'Demo only: move to next status',
    ticket: 'Ticket', status: 'Status', timeline: 'Repair timeline', invoice: 'Invoice', dropoff: 'Outside the service area. You can drop the device at the shop instead.',
    vName: 'Enter your name (3+ characters).', vPhone: 'Mobile starts with 05 and has 10 digits.', vOtp: 'The code has 6 digits.', vBrand: 'Choose a brand.',
    vModel: 'Enter the model.', vImei: 'IMEI must be 15 valid digits (Luhn check).', vDev: 'Choose a device.', vIssue: 'Choose an issue type.', vDesc: 'Enter a description (max 500 chars).',
    vPhotos: 'Photos: up to 6 image files, each under 5MB.', vAddr: 'Enter the address.', vDate: 'Pick a date from today up to 14 days ahead.', vSlot: 'Pick a valid time within working hours.',
    exists: 'Number already registered. Log in instead.', notFound: 'Number not registered. Create an account.', locked: 'Locked for 15 minutes after 5 wrong attempts.', badOtp: 'Wrong code.',
    expired: 'Code expired (5 min). Send a new one.', authReq: 'Session ended. Log in again.', imeiDup: 'This IMEI is already registered.', openTk: 'This device already has an open ticket.',
    approveFirst: 'Approve or reject the quote first.', offline: 'No connection. Your work is saved and will be sent automatically.', synced: 'Synced.', done: 'Done.', created: 'Ticket created: ',
    demoCode: 'Demo code: ', fail: 'Something went wrong. Try again.', areas: ['Obhur', 'Al Hamra', 'Al Rawdah', 'Al Safa', 'Outside service area'],
    issues: ['Cracked screen', 'Battery', 'Charging port', 'Water damage', 'Software', 'Other'], st: ['Request', 'Picked up', 'At shop', 'Diagnosing', 'Awaiting approval', 'Fixing', 'Ready', 'Out for delivery', 'Delivered']
  }
};
const t = k => L[lang][k] ?? k;

/* ---------- validation (same rules as SRS + Assignment 3) ---------- */
const luhn = s => { let sum = 0; for (let i = 0; i < s.length; i++) { let d = +s[s.length - 1 - i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } sum += d; } return sum % 10 === 0; };
const V = {
  name: n => n.trim().length >= 3 && n.length <= 60,
  phone: p => /^05\d{8}$/.test(p),
  otp: o => /^\d{6}$/.test(o),
 imei: s => /^\d{15}$/.test(s),
  date: d => { if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false; const x = new Date(d + 'T00:00:00'), n = new Date(); n.setHours(0, 0, 0, 0); const diff = (x - n) / 864e5; return diff >= 0 && diff <= 14; },
  slot: (d, h) => { h = +h; if (!(h >= 9 && h <= 20)) return false; const n = new Date(); return d !== n.toISOString().slice(0, 10) || h > n.getHours(); },
  files: f => f.length <= 6 && [...f].every(x => /^image\//.test(x.type) && x.size < 5e6)
};

/* ---------- API layer ----------
   Endpoints expected from the Java backend (Member 3):
   POST /auth/send-otp {phone,name?,mode}   POST /auth/verify {phone,otp}
   GET|POST /devices   DELETE /devices/{id}
   GET|POST /tickets   POST /tickets/{id}/quote|pay|rate|warranty|advance(demo) */
async function req(m, p, b) {
  if (m !== 'GET' && !navigator.onLine) { const q = DB.get('queue', []); q.push({ m, p, b }); DB.set('queue', q); toast(t('offline')); return { queued: true }; }
  if (CONFIG.MOCK) { await new Promise(r => setTimeout(r, 200)); return mock(m, p, b); }
  const s = session();
  const r = await fetch(CONFIG.BASE + p, { method: m, headers: { 'Content-Type': 'application/json', ...(s ? { Authorization: 'Bearer ' + s.token } : {}) }, body: b ? JSON.stringify(b) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.code || d.message || 'fail');
  return d;
}
window.addEventListener('online', async () => { const q = DB.get('queue', []); DB.set('queue', []); for (const x of q) { try { await req(x.m, x.p, x.b); } catch { } } if (q.length) { toast(t('synced')); route(); } });

/* ---------- mock backend (localStorage) ---------- */
function mock(m, p, b) {
  const now = Date.now(), me = session(), users = DB.get('users', []), otps = DB.get('otps', {});
  const devs = DB.get('devices', []), tk = DB.get('tickets', []);
  const who = () => { if (!me) throw new Error('authReq'); return me.phone; };
  if (p === '/auth/send-otp') {
    if (!V.phone(b.phone)) throw new Error('vPhone');
    const u = users.find(x => x.phone === b.phone);
    if (b.mode === 'signup' && u) throw new Error('exists');
    if (b.mode === 'login' && !u) throw new Error('notFound');
    const o = otps[b.phone] || {};
    if (o.lock > now) throw new Error('locked');
    otps[b.phone] = { code: String(100000 + Math.floor(Math.random() * 9e5)), exp: now + 3e5, tries: 0, name: b.name };
    DB.set('otps', otps); return { demoCode: otps[b.phone].code };
  }
  if (p === '/auth/verify') {
    const o = otps[b.phone]; if (!o) throw new Error('badOtp');
    if (o.lock > now) throw new Error('locked');
    if (o.exp < now) throw new Error('expired');
    if (o.code !== b.otp) { o.tries++; if (o.tries >= 5) { o.lock = now + 9e5; o.tries = 0; } DB.set('otps', otps); throw new Error(o.lock > now ? 'locked' : 'badOtp'); }
    delete otps[b.phone]; DB.set('otps', otps);
    let u = users.find(x => x.phone === b.phone);
    if (!u) { u = { phone: b.phone, name: o.name }; users.push(u); DB.set('users', users); }
    const s = { phone: u.phone, name: u.name, token: crypto.randomUUID(), exp: now + 30 * 864e5 };
    DB.set('session', s); return s;
  }
  const ph = who();
  if (p === '/devices') {
    if (m === 'GET') return devs.filter(d => d.phone === ph);
    if (!V.imei(b.imei) || !b.brand || !b.model.trim()) throw new Error('vImei');
   if (devs.some(d => d.imei === b.imei && d.phone === ph)) throw new Error('imeiDup');
    const d = { id: 'd' + now, phone: ph, brand: b.brand, model: b.model.trim().slice(0, 40), imei: b.imei };
    devs.push(d); DB.set('devices', devs); return d;
  }
  let x = p.match(/^\/devices\/(\w+)$/);
  if (x && m === 'DELETE') { DB.set('devices', devs.filter(d => !(d.id === x[1] && d.phone === ph))); return {}; }
  if (p === '/tickets') {
    if (m === 'GET') return tk.filter(k => k.phone === ph);
    const d = devs.find(v => v.id === b.deviceId && v.phone === ph);
    if (!d) throw new Error('vDev');
    if (tk.some(k => k.deviceId === d.id && k.status < 8)) throw new Error('openTk');
    if (!V.date(b.date) || !V.slot(b.date, b.slot)) throw new Error('vDate');
    const k = { id: 't' + now, no: 'FG-' + (1042 + tk.length), phone: ph, deviceId: d.id, device: d.brand + ' ' + d.model, issue: b.issue, desc: String(b.desc).slice(0, 500), photos: b.photos || 0, pickup: b.pickup, address: b.address, date: b.date, slot: b.slot, status: 0, quote: null, pay: null, rating: 0, warranty: false, at: now };
    tk.push(k); DB.set('tickets', tk); return k;
  }
  x = p.match(/^\/tickets\/(\w+)\/(\w+)$/);
  if (x) {
    const k = tk.find(v => v.id === x[1] && v.phone === ph); if (!k) throw new Error('fail');
    const a = x[2];
    if (a === 'quote') { k.quote.state = b.approve ? 'approved' : 'rejected'; k.status = b.approve ? 5 : 6; if (!b.approve) { k.quote = { ...k.quote, parts: 0, labor: 0, state: 'rejected' }; } }
    if (a === 'pay') k.pay = b.method;
    if (a === 'rate') k.rating = b.score;
    if (a === 'warranty') k.warranty = true;
    if (a === 'advance') {
      if (k.status === 4) throw new Error('approveFirst');
      k.status = Math.min(8, k.status + 1);
      if (k.status === 4) { const s = 300 + 100 + 20; k.quote = { parts: 300, labor: 100, fee: 20, vat: s * .15, total: s * 1.15, state: 'pending' }; }
    }
    DB.set('tickets', tk); return k;
  }
  throw new Error('fail');
}

/* ---------- session / ui helpers ---------- */
function session() { const s = DB.get('session', null); return s && s.exp > Date.now() ? s : null; }
function toast(m, bad) { const e = $('#toast'); e.textContent = m; e.className = 'show' + (bad ? ' err' : ''); clearTimeout(toast.h); toast.h = setTimeout(() => e.className = '', 3800); }
const errMsg = e => t(e.message) !== e.message ? t(e.message) : t('fail');
function field(id, ok, msg) { const e = $('#e-' + id); if (e) e.textContent = ok ? '' : t(msg); return ok; }
async function guard(btn, fn) {
  btn.disabled = true;
  try { await fn(); } catch (e) { if (e.message === 'authReq') { DB.set('session', null); location.hash = 'login'; } toast(errMsg(e), true); } finally { btn.disabled = false; }
}
const opts = (arr, sel) => arr.map((o, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>${esc(o)}</option>`).join('');
const fld = (id, label, inner) => `<label for="${id}">${label}</label>${inner}<div class="err" id="e-${id}"></div>`;

function shell(html, tab) {
  const s = session();
  $('#app').innerHTML = `<header><b>Fix<i>Go</i></b><span class="mut" style="color:#cfe">${esc(s?.name || '')}</span>
  <button id="lg">${t('lang')}</button>${s ? `<button id="lo">${t('logout')}</button>` : ''}</header><main>${html}</main>
  ${s ? `<nav aria-label="main"><a href="#devices" class="${tab === 'devices' ? 'on' : ''}">${t('devices')}</a><a href="#new" class="${tab === 'new' ? 'on' : ''}">${t('newReq')}</a><a href="#tickets" class="${tab === 'tickets' ? 'on' : ''}">${t('tickets')}</a></nav>` : ''}`;
  $('#lg').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('lang', lang); setDir(); route(); };
  if (s) $('#lo').onclick = () => { DB.set('session', null); location.hash = 'login'; route(); };
}
function setDir() { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }

/* ---------- views ---------- */
function vLogin() {
  let mode = 'login', phone = '', name = '';
  const step1 = () => {
    shell(`<div class="auth"><p class="logo">Fix<i>Go</i> &amp; Deliver</p>
    <div class="tabs"><button class="${mode === 'login' ? 'on' : ''}" data-m="login">${t('login')}</button><button class="${mode === 'signup' ? 'on' : ''}" data-m="signup">${t('signup')}</button></div>
    <form class="card" id="f" novalidate>${mode === 'signup' ? fld('name', t('name'), `<input id="name" maxlength="60" autocomplete="name" value="${esc(name)}">`) : ''}
    ${fld('phone', t('phone'), `<input id="phone" dir="ltr" inputmode="numeric" maxlength="10" placeholder="05xxxxxxxx" autocomplete="tel" value="${esc(phone)}">`)}
    <button class="btn">${t('sendOtp')}</button></form></div>`);
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { mode = b.dataset.m; step1(); });
    $('#f').onsubmit = e => {
      e.preventDefault(); phone = $('#phone').value.trim(); name = mode === 'signup' ? $('#name').value : '';
      const ok = (mode === 'login' || field('name', V.name(name), 'vName')) & field('phone', V.phone(phone), 'vPhone');
      if (!ok) return;
      guard(e.submitter, async () => { const r = await req('POST', '/auth/send-otp', { phone, name, mode }); step2(r.demoCode); });
    };
  };
  const step2 = demo => {
    shell(`<div class="auth"><p class="logo">Fix<i>Go</i></p><form class="card" id="f" novalidate>
    <p class="mut" dir="ltr">${esc(phone)}</p>${demo ? `<p class="badge">${t('demoCode')}${esc(demo)}</p>` : ''}
    ${fld('otp', t('otp'), `<input id="otp" dir="ltr" inputmode="numeric" maxlength="6" autocomplete="one-time-code">`)}
    <button class="btn">${t('verify')}</button> <button type="button" class="btn sec" id="bk">${t('back')}</button></form></div>`);
    $('#bk').onclick = step1;
    $('#f').onsubmit = e => {
      e.preventDefault(); const otp = $('#otp').value.trim();
      if (!field('otp', V.otp(otp), 'vOtp')) return;
      guard(e.submitter, async () => { await req('POST', '/auth/verify', { phone, otp }); location.hash = 'tickets'; route(); });
    };
  };
  step1();
}

async function vDevices() {
  shell(`<h2>${t('devices')}</h2><div id="list"></div>
  <form class="card" id="f" novalidate>${fld('brand', t('brand'), `<select id="brand"><option value="">-</option>${['Apple', 'Samsung', 'Huawei', 'Xiaomi', 'Oppo', 'Other'].map(b => `<option>${b}</option>`).join('')}</select>`)}
  ${fld('model', t('model'), '<input id="model" maxlength="40">')}
  ${fld('imei', t('imei'), '<input id="imei" dir="ltr" inputmode="numeric" maxlength="15" placeholder="356938035643809">')}
  <button class="btn">${t('addDev')}</button></form>`, 'devices');
  const draw = async () => {
    const list = await req('GET', '/devices');
    $('#list').innerHTML = list.length ? list.map(d => `<div class="card row"><div><b>${esc(d.brand)} ${esc(d.model)}</b><div class="mut" dir="ltr">IMEI ${esc(d.imei)}</div></div><button class="btn sec sm" data-id="${esc(d.id)}">${t('del')}</button></div>`).join('') : `<div class="empty">${t('noDev')}</div>`;
    document.querySelectorAll('#list button').forEach(b => b.onclick = () => guard(b, async () => { await req('DELETE', '/devices/' + b.dataset.id); draw(); }));
  };
  try { await draw(); } catch (e) { toast(errMsg(e), true); }
  $('#f').onsubmit = e => {
    e.preventDefault(); const brand = $('#brand').value, model = $('#model').value, imei = $('#imei').value.trim();
    const ok = field('brand', !!brand, 'vBrand') & field('model', model.trim().length > 0, 'vModel') & field('imei', V.imei(imei), 'vImei');
    if (!ok) return;
    guard(e.submitter, async () => { await req('POST', '/devices', { brand, model, imei }); e.target.reset(); toast(t('done')); draw(); });
  };
}

async function vNew() {
  let devs = []; try { devs = await req('GET', '/devices'); } catch { }
  if (!devs.length) { shell(`<h2>${t('newReq')}</h2><div class="empty">${t('noDev')}<br><a class="btn" href="#devices">${t('devices')}</a></div>`, 'new'); return; }
  const today = new Date(), iso = d => d.toISOString().slice(0, 10), max = new Date(+today + 14 * 864e5);
  const slots = Array.from({ length: 12 }, (_, i) => `<option value="${9 + i}">${String(9 + i).padStart(2, '0')}:00</option>`).join('');
  shell(`<h2>${t('newReq')}</h2><form class="card" id="f" novalidate>
  ${fld('device', t('device'), `<select id="device"><option value="">-</option>${devs.map(d => `<option value="${esc(d.id)}">${esc(d.brand)} ${esc(d.model)}</option>`).join('')}</select>`)}
  ${fld('issue', t('issue'), `<select id="issue"><option value="">-</option>${opts(t('issues'))}</select>`)}
  ${fld('desc', t('desc'), '<textarea id="desc" rows="3" maxlength="500"></textarea>')}
  ${fld('photos', t('photos'), '<input id="photos" type="file" accept="image/*" multiple>')}
  ${fld('area', t('area'), `<select id="area">${opts(t('areas'))}</select>`)}<div class="mut" id="drop"></div>
  ${fld('address', t('address'), '<input id="address" maxlength="150">')}
  ${fld('date', t('date'), `<input id="date" type="date" min="${iso(today)}" max="${iso(max)}">`)}
  ${fld('slot', t('slot'), `<select id="slot"><option value="">-</option>${slots}</select>`)}
  <button class="btn">${t('book')}</button></form>`, 'new');
  const out = () => +$('#area').value === 4;
  $('#area').onchange = () => $('#drop').textContent = out() ? t('dropoff') : '';
  $('#f').onsubmit = e => {
    e.preventDefault();
    const v = { deviceId: $('#device').value, issue: $('#issue').value, desc: $('#desc').value.trim(), date: $('#date').value, slot: $('#slot').value, address: $('#address').value.trim() };
    const ok = field('device', !!v.deviceId, 'vDev') & field('issue', v.issue !== '', 'vIssue') & field('desc', v.desc.length > 0 && v.desc.length <= 500, 'vDesc')
      & field('photos', V.files($('#photos').files), 'vPhotos') & field('address', out() || v.address.length >= 5, 'vAddr')
      & field('date', V.date(v.date), 'vDate') & field('slot', v.slot !== '' && V.slot(v.date, v.slot), 'vSlot');
    if (!ok) return;
    guard(e.submitter, async () => {
      const k = await req('POST', '/tickets', { ...v, issue: L.en.issues[+v.issue], photos: $('#photos').files.length, pickup: !out() });
      if (k.no) { toast(t('created') + k.no); location.hash = 'ticket/' + k.id; }
    });
  };
}

async function vTickets() {
  shell(`<h2>${t('tickets')}</h2><div id="list"><div class="empty">...</div></div>`, 'tickets');
  try {
    const list = (await req('GET', '/tickets')).slice().reverse();
    $('#list').innerHTML = list.length ? list.map(k => `<a class="card row" style="text-decoration:none;color:inherit" href="#ticket/${esc(k.id)}"><div><b>${esc(k.no)}</b> <span class="mut">${esc(k.device)}</span><div class="mut">${esc(k.issue)}</div></div><span class="badge ${k.status === 8 ? 'done' : ''}">${esc(t('st')[k.status])}</span></a>`).join('') : `<div class="empty">${t('noTk')}<br><a class="btn" href="#new">${t('newReq')}</a></div>`;
  } catch (e) { toast(errMsg(e), true); }
}

let mapTimer;
async function vTicket(id) {
  let k; try { k = (await req('GET', '/tickets')).find(x => x.id === id); } catch (e) { toast(errMsg(e), true); }
  if (!k) { location.hash = 'tickets'; return; }
  const q = k.quote, act = (a, b) => e => guard(e.currentTarget, async () => { await req('POST', `/tickets/${k.id}/${a}`, b); route(); });
  const inv = q && q.state === 'approved' ? `<div class="card"><h3>${t('invoice')}</h3><table class="inv">${[['parts', q.parts], ['labor', q.labor], ['fee', q.fee], ['vat', q.vat]].map(r => `<tr><td>${t(r[0])}</td><td>${sar(r[1])}</td></tr>`).join('')}<tr class="t"><td>${t('total')}</td><td>${sar(q.total)}</td></tr></table>
    ${k.pay ? `<p><span class="badge done">${t('paid')}: ${k.pay === 'card' ? t('payCard') : t('payCod')}</span></p><button class="btn sec noprint" id="pr">${t('print')}</button>` : (k.status >= 6 ? `<div class="noprint"><button class="btn" id="pc">${t('payCard')}</button> <button class="btn sec" id="pd">${t('payCod')}</button></div>` : '')}</div>` : '';
  const quoteCard = q && q.state === 'pending' ? `<div class="card" style="border-color:var(--gold)"><h3>${t('quote')}</h3><table class="inv">${[['parts', q.parts], ['labor', q.labor], ['fee', q.fee], ['vat', q.vat]].map(r => `<tr><td>${t(r[0])}</td><td>${sar(r[1])}</td></tr>`).join('')}<tr class="t"><td>${t('total')}</td><td>${sar(q.total)}</td></tr></table>
    <button class="btn" id="ap">${t('approve')}</button> <button class="btn bad" id="rj">${t('reject')}</button></div>` : '';
  const live = k.status === 1 || k.status === 7 || (k.status === 0 && k.pickup);
  shell(`<a href="#tickets" class="mut">&larr; ${t('back')}</a><h2>${esc(k.no)} <span class="badge ${k.status === 8 ? 'done' : ''}">${esc(t('st')[k.status])}</span></h2>
  <div class="card"><b>${esc(k.device)}</b> - ${esc(k.issue)}<p class="mut">${esc(k.desc)}</p><div class="mut">${esc(k.address)} | ${esc(k.date)} ${String(k.slot).padStart(2, '0')}:00</div></div>
  ${quoteCard}
  <div class="card"><h3>${t('timeline')}</h3><ol class="tl">${t('st').map((s, i) => `<li class="${i < k.status ? 'd' : i === k.status ? 'd c' : ''}">${esc(s)}</li>`).join('')}</ol></div>
  ${live ? `<div class="card"><h3>${t('driverLive')}</h3><div class="map"><div class="road"></div><div class="car" id="car" style="inset-inline-start:8%"></div><div class="pin"></div></div></div>` : ''}
  ${inv}
  ${k.status === 8 ? `<div class="card noprint"><h3>${t('rate')}</h3><div class="stars" id="stars">${[1, 2, 3, 4, 5].map(n => `<button aria-label="${n}" data-n="${n}" class="${n <= k.rating ? 'on' : ''}">&#9733;</button>`).join('')}</div>${k.rating ? '' : `<button class="btn sm" id="rt" style="margin-top:8px">${t('rateSend')}</button>`}
  ${k.warranty ? '' : `<button class="btn sec" id="wr">${t('warranty')}</button>`}</div>` : ''}
  ${k.status < 8 ? `<div class="card demo noprint"><button class="btn sec sm" id="adv">${t('demo')}</button></div>` : ''}`, 'tickets');
  const on = (i, f) => { const e = $('#' + i); if (e) e.onclick = f; };
  on('ap', act('quote', { approve: true })); on('rj', act('quote', { approve: false }));
  on('pc', act('pay', { method: 'card' })); on('pd', act('pay', { method: 'cod' })); on('wr', act('warranty')); on('adv', act('advance'));
  on('pr', () => window.print());
  let score = k.rating; document.querySelectorAll('#stars button').forEach(b => b.onclick = () => { if (k.rating) return; score = +b.dataset.n; document.querySelectorAll('#stars button').forEach(x => x.classList.toggle('on', +x.dataset.n <= score)); });
  on('rt', e => { if (score) act('rate', { score })(e); });
  clearInterval(mapTimer); const car = $('#car');
  if (car) { let pos = 8; mapTimer = setInterval(() => { pos = pos >= 80 ? 8 : pos + 12; car.style.insetInlineStart = pos + '%'; }, 10000); }
}

/* ---------- router ---------- */
function route() {
  clearInterval(mapTimer); setDir();
  const [v, id] = (location.hash.slice(1) || 'tickets').split('/');
  if (!session() && v !== 'login') { location.hash = 'login'; return; }
  if (session() && v === 'login') { location.hash = 'tickets'; return; }
  ({ login: vLogin, devices: vDevices, new: vNew, tickets: vTickets, ticket: vTicket }[v] || vTickets)(id);
}
window.addEventListener('hashchange', route);
route();
