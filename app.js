'use strict';
/* KoSEMKA v2 · one small script, no framework. Screens: Utama, Murid, Guru (unit, laporan), Admin. */

const VER = '2.8.18';
const BASE_YEAR = '2026';
let yearOverride = '';
// The newest year that is open in the app. The current year follows the calendar but never goes past this one:
// open a new year by adding its programme to takwim.js, preparing its roster on the server, then changing this line.
const LAST_YEAR = '2027';
const currentYear = () => { const y = todayISO().slice(0, 4); return y > LAST_YEAR ? LAST_YEAR : y < BASE_YEAR ? BASE_YEAR : y; };
// Today, or the last day of the newest open year once the calendar has moved past it.
const recordDate = () => { const d = todayISO(), end = LAST_YEAR + '-12-31'; return d > end ? end : d; };
const selectedYear = () => yearOverride || currentYear();
const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');
const S = { cfg: null, art: {}, awam: null, sess: null, gis: false, install: null, adminTab: 'semak', unitCache: {}, pics: {} };

/* ---------- tiny helpers ---------- */
// Optional sections are passed as null/false; skip them instead of printing "null".
for (const m of ['append', 'replaceChildren']) {
  const orig = Element.prototype[m];
  Element.prototype[m] = function (...kids) { return orig.apply(this, kids.flat(Infinity).filter(k => k != null && k !== false)); };
}
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : TR_ATTR[k] ? t(v) : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(typeof c === 'string' ? t(c) : String(c)));
  return el;
}
const TR_ATTR = { placeholder: 1, 'aria-label': 1, title: 1, alt: 1 };
// What people typed (report text, page notes, AI answers) is shown as written, never translated.
function raw(s) { return document.createTextNode(s == null ? '' : String(s)); }
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  murid: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.3 1.7-2 3-2s2.4.7 3 2"/><path d="M14.5 10h4M14.5 14h3"/>',
  guru: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
  admin: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  spark: '<path d="M12 3c.6 4.3 2.7 6.4 7 7-4.3.6-6.4 2.7-7 7-.6-4.3-2.7-6.4-7-7 4.3-.6 6.4-2.7 7-7Z"/><path d="M19 15c.2 1.5.9 2.2 2.4 2.4-1.5.2-2.2.9-2.4 2.4-.2-1.5-.9-2.2-2.4-2.4 1.5-.2 2.2-.9 2.4-2.4Z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  out: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  send: '<path d="M4 12 20 4l-6 16-3-7z"/>',
  install: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.3 3.5 5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
  houseFlag: '<path d="M5 21V4m0 1c5-3.5 9.5 3.5 15 0v10c-5.5 3.5-10-3.5-15 0M3 21h6"/>',
  sportsBall: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8m0-12.8L5.6 18.4M3.2 10.2a6.6 6.6 0 0 0 7-7m3.6 17.6a6.6 6.6 0 0 1 7-7"/>',
  clubGroup: '<circle cx="12" cy="7.5" r="3"/><path d="M6 20v-1.5a3.8 3.8 0 0 1 3.8-3.8h4.4a3.8 3.8 0 0 1 3.8 3.8V20M5 7.5a2.5 2.5 0 0 0 0 5M19 7.5a2.5 2.5 0 0 1 0 5M2 19v-1a3 3 0 0 1 3-3m17 4v-1a3 3 0 0 0-3-3"/>',
  uniform: '<path d="m8.5 4-6 3.5 2 5L7 11v9h10v-9l2.5 1.5 2-5L15.5 4a4.5 4.5 0 0 1-7 0ZM9 7.5l3 4 3-4m-3 4v8.5m2.5-6H17"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
};
function ic(name) {
  const s = h('span', { class: 'ic', 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  s.firstChild.setAttribute('class', 'i');
  return s.firstChild;
}
let toastT;
function toast(msg, bad) {
  const el = $('#toast');
  el.textContent = t(msg); el.className = 'toast on' + (bad ? ' bad' : '');
  clearTimeout(toastT); toastT = setTimeout(() => { el.className = 'toast' + (bad ? ' bad' : ''); }, 3200);
}
let BULAN = MONTHS[LANG].short;
function dmy(iso) { const [y, m, d] = String(iso).split('-'); return { d: +d, m: BULAN[+m - 1] || '', y }; }
function fmtDate(iso) { const x = dmy(iso); return x.d + ' ' + x.m + ' ' + x.y; }
function todayISO() { const d = new Date(Date.now() + 8 * 3600e3); return d.toISOString().slice(0, 10); }
function title(s) { return String(s || '').toLowerCase().replace(/(^|[\s(/'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()); }
function shortName(n) { return String(n).replace(/\s*\(.*?\)/, '').replace(/^(Kelab|Persatuan|Kor) /, ''); }
function initials(n) { const w = shortName(n).split(/[\s&]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); }
function busy(btn, on, label) {
  if (!btn) return;
  if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.replaceChildren(h('span', { class: 'spin' }), t(label || 'Sebentar')); }
  else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
}
function unitIcon(u, size) {
  const id = u.id || u.unitId;
  const jenis = u.jenis || (UNIT_BY_ID[id] || {}).jenis || '';
  const box = h('span', { class: 'uicon ' + (size || '') + ' t-' + jenis + (jenis === 'rumah' ? ' t-' + id : ''), 'aria-hidden': 'true' }, initials(u.nama || (UNIT_BY_ID[id] || {}).nama || id));
  if (S.art[id]) box.append(h('img', { src: S.art[id], alt: '', loading: 'lazy' }));
  return box;
}
let UNIT_BY_ID = {};

/* ---------- API ---------- */
async function api(fn, args, opt) {
  if (!S.cfg.api) throw new Error('Aplikasi belum disambung ke pelayan. Admin perlu isi config.json.');
  let res;
  try {
    const r = await fetch(S.cfg.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args: Object.assign({ tahun: selectedYear() }, args), s: S.sess && S.sess.s }), redirect: 'follow' });
    res = await r.json();
  } catch (e) { throw new Error('Tiada sambungan. Cuba lagi.'); }
  if (!res.ok) {
    if (res.error === 'SESI') { signOut(true); throw new Error('Sesi tamat. Sila log masuk semula.'); }
    throw new Error(res.error || 'Ralat');
  }
  return res.data;
}

/* ---------- session ---------- */
function loadSession() {
  try { const x = JSON.parse(localStorage.getItem('ko.sess') || 'null'); if (x && x.t > Date.now()) S.sess = x; } catch (e) { /* ignore */ }
}
function saveSession(data) {
  S.sess = { s: data.s, profil: data.profil, t: Date.now() + 5.5 * 3600e3 };
  localStorage.setItem('ko.sess', JSON.stringify(S.sess));
}
function signOut(quiet) {
  // An expired session keeps the drafts. Signing out by hand clears them: the device may be shared.
  if (!quiet && S.sess) {
    const drafts = drafKeys(drafKey('draf', ''));
    if (drafts.length && !confirm(t('Ada draf laporan yang belum dihantar. Log keluar dan buang draf?'))) return;
    [...drafts, ...drafKeys(drafKey('salin', ''))].forEach(drafDrop);
  }
  S.sess = null; localStorage.removeItem('ko.sess');
  if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect();
  if (!quiet) { toast('Anda telah log keluar'); if (location.hash === '#/guru') route(); else location.hash = '#/guru'; }
  drawChrome();
}

/* ---------- unfinished forms, kept on this device ---------- */
// ko.draf.<e-mail>/<form>: work in progress. ko.salin.<e-mail>/<record>: what was sent, to reopen a returned record.
// Student ids only, never names. Photos are too big for localStorage, so they last only until the app is closed.
const DRAF_HARI = 60;
const drafKey = (jenis, nama) => 'ko.' + jenis + '.' + S.sess.profil.email + '/' + nama;
const drafKeys = prefix => Object.keys(localStorage).filter(k => k.startsWith(prefix));
function drafRead(key) {
  try { const x = JSON.parse(localStorage.getItem(key) || 'null'); return x && Date.now() - x.t < DRAF_HARI * 864e5 ? x : null; } catch (e) { return null; }
}
function drafSave(key, data) { try { localStorage.setItem(key, JSON.stringify({ ...data, t: Date.now() })); } catch (e) { /* storage full: carry on without a draft */ } }
function drafDrop(key) { localStorage.removeItem(key); delete S.pics[key]; }
function drafPurge() { [...drafKeys('ko.draf.'), ...drafKeys('ko.salin.')].forEach(k => { if (!drafRead(k)) drafDrop(k); }); }
function drafBar(draft, photos, discard) {
  return h('div', { class: 'note-box row' },
    h('div', { class: 'grow' }, 'Draf anda dipulihkan.', draft.foto > photos ? [' ', 'Sila tambah semula gambar.'] : null),
    h('button', { type: 'button', class: 'btn sm', onclick: () => { if (confirm(t('Buang draf ini?'))) discard(); } }, 'Buang draf'));
}

/* ---------- theme: light, dark or follow the phone ---------- */
function isDark() { const t = localStorage.getItem('ko.tema'); return t ? t === 'gelap' : matchMedia('(prefers-color-scheme: dark)').matches; }
function applyTheme() {
  document.documentElement.dataset.theme = isDark() ? 'dark' : 'light';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = isDark() ? '#080f1b' : '#13295c';
}
function setLang(l) {
  LANG = l === 'en' ? 'en' : 'ms';
  localStorage.setItem('ko.bahasa', LANG);
  document.documentElement.lang = LANG;
  BULAN = MONTHS[LANG].short; HARI = MONTHS[LANG].days; BULAN_PENUH = MONTHS[LANG].long;
  $('.brand').setAttribute('aria-label', t('KoSEMKA, laman utama'));
  $('#tabs').setAttribute('aria-label', t('Menu utama'));
}
function toggleLang() { setLang(LANG === 'en' ? 'ms' : 'en'); route(); }
function toggleTheme() { localStorage.setItem('ko.tema', isDark() ? 'cerah' : 'gelap'); applyTheme(); drawChrome(); }

/* ---------- chrome: top actions and tabs ---------- */
function drawChrome() {
  const route = (location.hash.replace(/^#\/?/, '').split('/')[0]) || '';
  const p = S.sess && S.sess.profil;
  const tabs = [['', 'home', 'Utama'], ['murid', 'murid', 'Murid'], ['guru', 'guru', p ? 'Guru' : 'Guru']];
  if (p && p.admin) tabs.push(['admin', 'admin', 'Admin']);
  const cur = { u: 'guru', lapor: 'guru', kelas: 'guru', opr: 'guru', arkib: 'guru', unit: '', takwim: '' }[route] ?? route;
  $('#tabs').replaceChildren(...tabs.map(([r, icon, label]) => {
    const a = h('a', { href: '#/' + r, 'aria-current': cur === r ? 'page' : null }, ic(icon), label);
    if (r === 'admin' && S.pending) a.append(h('span', { class: 'badge' }, S.pending));
    return a;
  }));
  const year = $('#yearScope');
  const yearLabel = LANG === 'en' ? 'Year' : 'Tahun';
  const selected = selectedYear();
  const latest = Math.max(Number(LAST_YEAR), Number(selected));
  const earliest = Math.min(Number(BASE_YEAR), Number(selected));
  const select = h('select', { 'aria-label': yearLabel, class: 'scope-select' },
    Array.from({ length: latest - earliest + 1 }, (_, i) => String(latest - i)).map(y =>
      h('option', { value: y, selected: y === selected }, raw(y + (y === currentYear() ? (LANG === 'en' ? ' · Current' : ' · Semasa') : '')))));
  select.onchange = () => {
    yearOverride = select.value === currentYear() ? '' : select.value;
    S.awam = null; S.unitCache = {};
    if (route === 'takwim' && location.hash !== '#/takwim/' + scopeMonth()) location.hash = '#/takwim/' + scopeMonth();
    else { if (route === 'u') S.unitTab = 'lapor'; renderRoute(); }
  };
  year.hidden = route === 'opr' || route === 'lapor';
  year.replaceChildren(h('label', {}, raw(yearLabel + ' '), select));
  const acts = $('#topActions');
  acts.replaceChildren(h('button', { class: 'iconbtn lang', 'aria-label': LANG === 'en' ? 'Bahasa Melayu' : 'English', title: LANG === 'en' ? 'Bahasa Melayu' : 'English', lang: LANG === 'en' ? 'ms' : 'en', onclick: toggleLang }, raw(LANG === 'en' ? 'BM' : 'EN')),
    h('button', { class: 'iconbtn', 'aria-label': isDark() ? 'Mod cerah' : 'Mod gelap', title: isDark() ? 'Mod cerah' : 'Mod gelap', onclick: toggleTheme }, ic(isDark() ? 'sun' : 'moon')));
  if (S.install) acts.append(h('button', { class: 'btn sm', onclick: doInstall }, ic('install'), 'Pasang'));
  if (p) acts.append(h('a', { href: '#/guru', 'aria-label': p.nama, title: p.nama, style: 'text-decoration:none' }, p.gambar ? h('img', { class: 'avatar', src: p.gambar, alt: '', referrerpolicy: 'no-referrer' }) : h('span', { class: 'avatar initials' }, initials(p.nama))));
}
async function doInstall() {
  if (!S.install) return;
  S.install.prompt();
  await S.install.userChoice.catch(() => null);
  S.install = null; drawChrome();
}

/* ---------- router ---------- */
const ROUTES = { '': home, murid: murid, guru: guru, u: unitPage, lapor: lapor, admin: admin, unit: unitAwam, takwim: takwim, kelas: kelas, opr: opr, arkib: oprArkib, wakil: wakilForm, 'wakil-opr': (...args) => wakilOpr(...args) };
function renderRoute() { route(); }
function scopeMonth() { return selectedYear() === currentYear() ? todayISO().slice(0, 7) : selectedYear() + '-01'; }
// Every visit gets a number. A page that waited for the server asks its guard before drawing,
// so a slow answer never replaces the page the user has since moved to.
let visit = 0;
function pageGuard() { const mine = visit; return () => mine === visit; }
async function route() {
  let parts = location.hash.replace(/^#\/?/, '').split('/');
  if (!Object.hasOwn(ROUTES, parts[0])) { history.replaceState(null, '', '#/'); parts = ['']; }
  const fn = ROUTES[parts[0]];
  visit++;
  const here = pageGuard();
  // Looking ahead in the calendar must not move the whole app to a year that is not open yet.
  if (parts[0] === 'takwim' && /^20\d{2}-\d{2}$/.test(parts[1] || '') && parts[1].slice(0, 4) <= LAST_YEAR) yearOverride = parts[1].slice(0, 4) === currentYear() ? '' : parts[1].slice(0, 4);
  drawChrome();
  view.replaceChildren();
  view.className = 'view-in';
  void view.offsetWidth;
  try { await fn(...parts.slice(1)); } catch (e) { if (here()) view.replaceChildren(h('div', { class: 'note-box' }, e.message)); }
  if (!here()) return;
  if (document.activeElement && document.activeElement !== document.body && !view.contains(document.activeElement)) view.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

/* ---------- public data ---------- */
// Show the last copy at once, then refresh in the background (at most every 30 s) and redraw Utama if it changed.
let awamAt = 0;
async function getAwam(fresh) {
  const year = selectedYear();
  let saved;
  try { saved = JSON.parse(localStorage.getItem('ko.awam') || 'null'); } catch (_) { /* no cache */ }
  const cached = [S.awam, saved].find(d => d?.tahun === year);
  if (cached && !S.awam) { S.awam = cached; indexUnits(cached.units); }
  if (cached && !fresh && Date.now() - awamAt < 30e3) return cached;
  awamAt = Date.now();
  const load = api('awam', { tahun: year }).then(d => carryOver(d, year)).then(d => {
    if (selectedYear() !== year) return d;
    const changed = JSON.stringify(d) !== JSON.stringify(S.awam);
    S.awam = d; localStorage.setItem('ko.awam', JSON.stringify(d)); indexUnits(d.units);
    if (cached && changed && location.hash.replace(/^#\/?/, '') === '') route();
    return d;
  });
  if (cached && !fresh) { load.catch(() => {}); return cached; }
  return load;
}
// Class list for picking a student. Until the server has a roster for the selected year, use the last roster.
async function classInfo() {
  const d = await getAwam();
  if (d.bawaan) return { ...d, tahun: BASE_YEAR, kelas: d.kelasLama };
  return (d.kelas || []).length || selectedYear() === BASE_YEAR ? d : api('awam', { tahun: BASE_YEAR });
}
// A code such as L3D means "was in 3D last year, new class not set yet".
const classCode = kod => String(kod || '').replace(/^L(?=\d)/, '');
const classWait = list => (list || []).some(k => /^L\d/.test(k.kod));
// The school programme bundled in takwim.js, used until the server has its own copy for that year.
function schoolEvents(d, year) {
  return d.roster ? [] : (TAKWIM_SEKOLAH[year] || []).map(([tarikh, tajuk]) => ({ jenis: 'acara', tarikh, tajuk }));
}
// Until the server has a roster for a newer open year, the app shows the last roster moved up by one form a year.
// Only what is shown changes; nothing is saved. Once the server has that year (roster: true) all of this is skipped.
const formsUp = year => Number(year) - Number(BASE_YEAR);
const carries = (d, year) => d.roster !== true && year > BASE_YEAR && year <= LAST_YEAR;
async function carryOver(d, year) {
  if (!carries(d, year)) return d;
  const last = await api('awam', { tahun: BASE_YEAR }).catch(() => null);
  if (!last || !last.murid) return d;
  const size = {}; last.units.forEach(u => { size[u.id] = u.ahli; });
  const murid = Object.entries(last.tingkatan).reduce((n, [form, k]) => Number(form) + formsUp(year) <= 5 ? n + k : n, 0);
  return { ...d, bawaan: true, murid, kelasLama: last.kelas, units: d.units.map(u => ({ ...u, ahli: size[u.id] || 0 })) };
}
// "1 Anggerik" in 2026 is shown in 2027 as "2 (1 Anggerik 2026)".
function classUp(kelas, year) {
  const m = /^([1-5])\b/.exec(String(kelas || ''));
  return m ? (Number(m[1]) + formsUp(year)) + ' (' + kelas + ' ' + BASE_YEAR + ')' : String(kelas || '');
}
async function unitRecord(args) {
  const year = args.tahun || selectedYear(), d = await api('unit', args);
  return carries(d, year) ? { ...d, ahli: d.ahli.map(m => ({ ...m, kelas: classUp(m.kelas, year) })) } : d;
}
async function unitStaff(id, year) {
  const d = await api('unitRingkasan', { unitId: id, tahun: year });
  if (!carries(d, year)) return d;
  const last = await api('unitRingkasan', { unitId: id, tahun: BASE_YEAR });
  return { ...d, roster: true, ahli: last.ahli.map(m => ({ ...m, tingkatan: Number(m.tingkatan) + formsUp(year), kelas: '(' + m.kelas + ' ' + BASE_YEAR + ')' })) };
}
function indexUnits(list) { UNIT_BY_ID = {}; (list || []).forEach(u => { UNIT_BY_ID[u.id] = u; }); }

/* ---------- Utama ---------- */
// Event photos for the home hero, in art/acara. Add an event: put 4 photos there as <file>-1.jpg … -4.jpg and add a line.
// Photos stay on the home page in later years, so the caption always carries the year of the event.
const ACARA = [
  ['Sambutan Hari Kemerdekaan', '2026-08', 'kemerdekaan'],
  ['Pesta Tanglung', '2026-09', 'zhongqiu'],
  ['Karnival Kokurikulum & Hari Kantin', '2026-10', 'karnival'],
  ['Karnival Stemosaurus', '2026-07', 'stemosaurus']
];
function eventSlides() {
  const all = ACARA.filter(([, month]) => month.slice(0, 4) <= selectedYear()).flatMap(([nama, bulan, fail]) => [1, 2, 3, 4].map(i => ({ nama, bulan, src: `art/acara/${fail}-${i}.jpg` })));
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all;
}
// Shows one random event photo behind the hero and moves to the next every few seconds, or when tapped.
function heroPhotos(hero) {
  const slides = eventSlides();
  if (!slides.length) return;
  let at = 0, timer = 0;
  const layers = [h('div', { class: 'ph on', role: 'img' }), h('div', { class: 'ph', role: 'img' })];
  const cap = h('div', { class: 'evcap' });
  const paint = (el, sl) => {
    el.style.backgroundImage = `url("${sl.src}")`;
    const text = t(sl.nama) + ' ' + sl.bulan.slice(0, 4);
    el.setAttribute('aria-label', text);
    cap.replaceChildren(raw(text));
  };
  const next = () => {
    if (!hero.isConnected) { clearInterval(timer); return; }
    at = (at + 1) % slides.length;
    const sl = slides[at], img = new Image();
    img.onload = () => {
      const [front, back] = layers[0].classList.contains('on') ? layers : [layers[1], layers[0]];
      paint(back, sl); back.classList.add('on'); front.classList.remove('on');
    };
    img.src = sl.src;
  };
  paint(layers[0], slides[0]);
  hero.classList.remove('noart'); hero.classList.add('evhero');
  hero.prepend(...layers);
  hero.append(cap);
  hero.addEventListener('click', () => { clearInterval(timer); next(); start(); });
  const start = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => { if (!document.hidden) next(); }, 6000); };
  start();
}

function categoryCards(allUnits, renderTiles, prefix, showEmpty = false) {
  const categories = [['rumah', 'Rumah Sukan', 'houseFlag'], ['sukan', 'Sukan & Permainan', 'sportsBall'],
    ['kelab', 'Kelab & Persatuan', 'clubGroup'], ['beruniform', 'Badan Beruniform', 'uniform']];
  const cards = h('div', { class: 'home-unit-cards' });
  const unitGroups = h('div', { class: 'home-unit-groups' }, cards);
  let openCategory = null;
  for (const [key, label, icon] of categories) {
    const units = allUnits.filter(u => u.jenis === key);
    if (!units.length && !showEmpty) continue;
    const cardId = prefix + '-category-' + key, panelId = cardId + '-units';
    const panel = h('div', { id: panelId, class: 'home-unit-panel cat-' + key, hidden: true, role: 'region', 'aria-labelledby': cardId + '-label' },
      h('h3', { class: 'home-unit-panel-title' }, label),
      units.length ? renderTiles(units)
        : h('p', { class: 'unit-message' }, 'Tiada unit dalam kategori ini.'));
    const card = h('button', { type: 'button', class: 'home-unit-card cat-' + key,
      'aria-expanded': 'false', 'aria-controls': panelId },
      h('span', { class: 'home-unit-icon', 'aria-hidden': 'true' }, ic(icon)),
      h('b', { id: cardId + '-label' }, label),
      h('span', { class: 'home-unit-count' }, units.length + ' unit'),
      h('span', { class: 'home-unit-arrow', 'aria-hidden': 'true' }, ic('next')));
    card.addEventListener('click', () => {
      const wasOpen = openCategory?.card === card;
      if (openCategory) {
        openCategory.card.setAttribute('aria-expanded', 'false');
        openCategory.panel.hidden = true;
        openCategory = null;
      }
      if (!wasOpen) {
        card.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
        openCategory = { card, panel };
      }
    });
    cards.append(card);
    unitGroups.append(panel);
  }
  return unitGroups;
}

const CARRY_NOTE = 'Murid 2026 dipaparkan naik satu tingkatan. Kelas baharu dan murid Tingkatan 1 baharu belum dimasukkan.';
const JENIS = [['sukan', 'Sukan'], ['kelab', 'Kelab'], ['beruniform', 'Beruniform'], ['rumah', 'Rumah']];
async function home() {
  view.append(h('div', { class: 'muted small' }, 'Memuatkan…'));
  const year = selectedYear(), here = pageGuard();
  const d = await getAwam();
  if (!here()) return;
  const total = Math.max(1, d.murid);
  const hero = h('section', { class: 'hero' + (S.art.hero ? '' : ' noart'), style: S.art.hero ? `background-image:url("${S.art.hero}")` : '' },
    h('h1', { class: S.art.hero || ACARA.some(([, month]) => month.slice(0, 4) <= year) ? 'sr home-headline' : 'home-headline' }, 'Kokurikulum SMK Katholik'),
    h('div', { class: 'k' },
      h('div', {}, h('b', {}, d.roster === false && !d.bawaan ? '—' : d.murid), h('span', {}, 'murid')),
      h('div', {}, h('b', {}, d.unit), h('span', {}, 'unit')),
      h('div', {}, h('b', {}, d.aktiviti), h('span', {}, LANG === 'en' && d.aktiviti === 1 ? raw('activity') : 'aktiviti'))),
    !['A', 'B', 'C', 'D', 'E'].some(g => d.gred[g]) ? null : h('div', { class: 'gradebar', role: 'img', 'aria-label': `Gred PAJSK: A ${d.gred.A}, B ${d.gred.B}, C ${d.gred.C}` },
      ['A', 'B', 'C', 'D', 'E'].filter(g => d.gred[g]).map((g, i) => h('i', { style: `width:${100 * d.gred[g] / total}%;background:${['#e3a82f', '#f3d58d', '#fff3', '#fff2', '#fff1'][i]}` }))),
    h('div', { class: 'gradelab' }, ['A', 'B', 'C'].filter(g => d.gred[g]).map(g => h('span', {}, 'Gred ' + g + ' · ' + d.gred[g]))));
  if (ACARA.length) heroPhotos(hero);
  const act = (href, key, label, sub, icon) => h('a', { class: 'act' + (S.art[key] ? ' has-art' : ''), href, style: S.art[key] ? `background-image:url("${S.art[key]}")` : '' },
    h('span', { class: 'glyph' }, ic(icon)), h('b', {}, label), h('span', {}, sub));
  const acts = h('div', { class: 'acts home-actions' },
    act('#/murid', 'murid', 'Murid', 'Semak PAJSK & unit', 'murid'),
    act('#/guru', 'guru', 'Guru', 'Kehadiran & laporan', 'guru'));

  const unitGroups = categoryCards(d.units, units => h('div', { class: 'units' }, units.map(u =>
    h('a', { class: 'unit', href: '#/unit/' + u.id, title: u.nama }, unitIcon(u),
      h('span', { class: 'nm' }, shortName(u.nama)),
      h('span', { class: 'ct' }, d.roster === false && !d.bawaan ? '' : u.ahli ? u.ahli + ' ahli' : '')))), 'home', true);

  const gal = d.galeri.length
    ? h('div', { class: 'gallery' }, d.galeri.map(g => h('figure', { class: 'shot', style: 'margin:0' },
        h('div', { class: 'ph', role: 'img', 'aria-label': g.tajuk, style: `background-image:url("${g.gambar}")` }),
        h('figcaption', { class: 'cap' }, unitIcon({ id: g.unitId }, 'sm'), h('div', { style: 'min-width:0' }, h('b', {}, g.tajuk), h('span', {}, fmtDate(g.tarikh) + (g.peserta ? ' · ' + g.peserta + ' peserta' : '')))))))
    : emptyBox('Gambar aktiviti yang diluluskan akan muncul di sini.');

  const events = [...d.kalendar, ...schoolEvents(d, year).filter(k => year < todayISO().slice(0, 4) || k.tarikh >= todayISO())].sort((a, b) => a.tarikh.localeCompare(b.tarikh));
  const kal = events.length
    ? h('div', { class: 'list' }, events.slice(0, 3).map(k => { const x = dmy(k.tarikh); return h('a', { class: 'li', href: '#/takwim/' + k.tarikh.slice(0, 7) },
        h('div', { class: 'date' }, h('b', {}, x.d), h('span', {}, x.m)),
        h('div', { class: 'grow' }, h('div', { class: 't wrap' }, k.tajuk), h('div', { class: 's' }, [k.tempat, UNIT_BY_ID[k.unitId] && UNIT_BY_ID[k.unitId].nama].filter(Boolean).join(' · ')))); }))
    : h('a', { class: 'empty', href: '#/takwim', style: 'text-decoration:none' }, ic('cal'), h('span', {}, selectedYear() === currentYear() ? 'Tiada acara akan datang. Lihat takwim bulan ini.' : raw(LANG === 'en' ? 'No calendar entries for this year.' : 'Tiada acara bagi tahun ini.')));

  view.replaceChildren(hero, d.bawaan ? h('p', { class: 'note-box' }, CARRY_NOTE) : d.roster === false ? h('p', { class: 'note-box' },
    raw(LANG === 'en' ? 'The student roster and PAJSK scores are only available for 2026.' : 'Senarai murid dan markah PAJSK hanya tersedia untuk 2026.')) : null, acts,
    h('section', { class: 'sec' }, h('div', { class: 'sec-h' }, h('h2', {}, 'Unit')), unitGroups),
    h('section', { class: 'sec' }, h('div', { class: 'sec-h' }, h('h2', {}, 'Galeri')), gal),
    h('section', { class: 'sec' }, h('div', { class: 'sec-h' }, h('h2', {}, 'Takwim'), h('a', { href: '#/takwim' }, selectedYear() === currentYear() ? 'Bulan ini' : raw(selectedYear()))), kal),
    dashboard(d));
}

/* School figures: activity trend, reports by type, PAJSK bands by form, latest approved reports */
const JENIS_WARNA = { sukan: 'var(--t-sukan)', kelab: 'var(--t-kelab)', beruniform: 'var(--t-beruniform)', rumah: 'var(--t-rumah)' };
const BAND = [['80+', 'var(--navy)'], ['60-79', 'var(--gold)'], ['40-59', 'var(--ink3)'], ['<40', 'var(--bad)']];
function dashboard(d) {
  const sec = h('section', { class: 'sec' }, h('div', { class: 'sec-h' }, h('h2', {}, 'Angka sekolah')));
  const trend = d.trend || [];
  if (trend.length) {
    const mx = Math.max(1, ...trend.map(t => t.laporan));
    const last = trend[trend.length - 1];
    sec.append(h('div', { class: 'card dash' },
      h('div', { class: 'dash-h' }, h('span', {}, 'Laporan diluluskan sebulan'), h('b', { class: 'num' }, last.laporan, h('small', {}, ' · ' + last.peserta + ' penyertaan'))),
      h('div', { class: 'spark', role: 'img', 'aria-label': trend.map(t => t.bulan + ': ' + t.laporan).join(', ') },
        trend.map((t, i) => h('div', { class: 'col' + (i === trend.length - 1 ? ' now' : '') }, h('i', { style: 'height:' + Math.max(4, 100 * t.laporan / mx) + '%' }), h('span', {}, BULAN[+t.bulan.slice(5) - 1])))),
      h('div', { class: 'legend' }, JENIS.filter(([k]) => (d.kategori || {})[k]).map(([k, l]) => h('span', {}, h('i', { class: 'dot', style: 'background:' + JENIS_WARNA[k] }), l + ' ' + d.kategori[k])))));
  }
  const pj = d.pajsk || [];
  if (pj.length) sec.append(h('div', { class: 'card dash' },
    h('div', { class: 'dash-h' }, h('span', {}, 'Markah PAJSK ikut tingkatan'), h('span', { class: 'legend' }, BAND.map(([l, c]) => h('span', {}, h('i', { class: 'dot', style: 'background:' + c }), l)))),
    pj.map(t => h('div', { class: 'bandrow' }, h('b', {}, t.tingkatan),
      t.tersembunyi ? h('span', { class: 'muted small' }, 'Disembunyikan: kurang 5 rekod')
        : [h('div', { class: 'band', role: 'img', 'aria-label': BAND.map(([l]) => l + ': ' + t.band[l]).join(', ') }, BAND.map(([l, c]) => t.band[l] ? h('i', { style: `flex:${t.band[l]};background:${c}`, title: l + ': ' + t.band[l] }) : null)),
           h('span', { class: 'num small' }, t.purata)]))));
  if ((d.terkini || []).length) sec.append(h('div', { class: 'list', style: 'margin-top:12px' }, d.terkini.map(a => { const x = dmy(a.tarikh); return h('a', { class: 'li', href: '#/unit/' + a.unitId },
    h('div', { class: 'date' }, h('b', {}, x.d), h('span', {}, x.m)), h('div', { class: 'grow' }, h('div', { class: 't' }, a.tajuk), h('div', { class: 's' }, ((UNIT_BY_ID[a.unitId] || {}).nama || a.unitId) + (a.peserta ? ' · ' + a.peserta + ' peserta' : ''))), unitIcon({ id: a.unitId }, 'sm')); })));
  return sec.childNodes.length > 1 ? sec : null;
}
// PAJSK by gender: overall bands per gender, a one-line comparison, and a per-form dot chart of the two averages.
const JANTINA = [['L', 'Lelaki', 'var(--t-kelab)'], ['P', 'Perempuan', 'var(--t-beruniform)']];
function genderCard(d) {
  const j = d.jantina;
  if (!j || !j.L || !j.P || (j.L.tersembunyi && j.P.tersembunyi)) return null;
  const card = h('div', { class: 'card dash' },
    h('div', { class: 'dash-h' }, h('span', {}, 'Markah PAJSK ikut jantina'), h('span', { class: 'legend' }, JANTINA.map(([, l, c]) => h('span', {}, h('i', { class: 'dot', style: 'background:' + c }), l)))),
    JANTINA.map(([k, l, c]) => { const g = j[k]; return h('div', { class: 'bandrow wide' },
      h('b', {}, l, h('small', {}, g.tersembunyi ? '' : ' ' + g.n)),
      g.tersembunyi ? h('span', { class: 'muted small' }, 'Disembunyikan: kurang 5 rekod')
        : [g.band ? h('div', { class: 'band', role: 'img', 'aria-label': BAND.map(([b]) => b + ': ' + g.band[b]).join(', ') }, BAND.map(([b, bc]) => g.band[b] ? h('i', { style: `flex:${g.band[b]};background:${bc}`, title: b + ': ' + g.band[b] }) : null)) : h('span', { class: 'muted small' }, '—'),
           h('span', { class: 'num small', style: 'color:' + c }, g.purata)]); }));
  if (!j.L.tersembunyi && !j.P.tersembunyi) {
    const diff = Math.round(10 * Math.abs(j.L.purata - j.P.purata)) / 10;
    const ahead = j.L.purata > j.P.purata ? 'L' : 'P';
    const en = LANG === 'en';
    const line = diff < 0.5
      ? (en ? 'Boys and girls score about the same on average.' : 'Purata lelaki dan perempuan hampir sama.')
      : (en ? `${ahead === 'L' ? 'Boys' : 'Girls'} score ${diff} points higher on average.` : `${ahead === 'L' ? 'Lelaki' : 'Perempuan'} lebih tinggi ${diff} mata secara purata.`);
    card.append(h('p', { class: 'muted small', style: 'margin:8px 0 0' }, raw(line)));
  }
  const rows = (d.pajskJantina || []).filter(r => !r.L.tersembunyi || !r.P.tersembunyi);
  if (rows.length) {
    const vals = rows.flatMap(r => ['L', 'P'].filter(k => !r[k].tersembunyi).map(k => r[k].purata));
    const lo = Math.max(0, Math.floor((Math.min(...vals) - 2) / 5) * 5), hi = Math.min(100, Math.ceil((Math.max(...vals) + 2) / 5) * 5);
    const x = v => (100 * (v - lo) / Math.max(1, hi - lo)).toFixed(1) + '%';
    card.append(h('div', { class: 'dash-h', style: 'margin:16px 0 4px' }, h('span', {}, 'Purata ikut tingkatan')),
      rows.map(r => { const both = !r.L.tersembunyi && !r.P.tersembunyi;
        return h('div', { class: 'dumb', role: 'img', 'aria-label': r.tingkatan + ': ' + JANTINA.map(([k, l]) => t(l) + ' ' + (r[k].tersembunyi ? '–' : r[k].purata)).join(', ') },
          h('b', {}, r.tingkatan),
          h('div', { class: 'track' },
            both ? h('i', { class: 'span', style: `left:${x(Math.min(r.L.purata, r.P.purata))};right:calc(100% - ${x(Math.max(r.L.purata, r.P.purata))})` }) : null,
            JANTINA.map(([k, , c]) => r[k].tersembunyi ? null : h('i', { class: 'pt', style: `left:${x(r[k].purata)};background:${c}`, title: r[k].purata }))),
          h('span', { class: 'num small' }, raw(JANTINA.map(([k]) => r[k].tersembunyi ? '–' : r[k].purata).join(' · ')))); }),
      h('div', { class: 'dumb axis' }, h('b', {}), h('div', { class: 'ends' }, h('span', {}, raw(String(lo))), h('span', {}, raw(String(hi)))), h('span', {})),
      h('p', { class: 'muted small', style: 'margin:4px 0 0' }, 'Jantina dikira daripada digit akhir MyKad.'));
  }
  return card;
}
function emptyBox(text) {
  return h('div', { class: 'empty' }, S.art.kosong ? h('img', { src: S.art.kosong, alt: '' }) : ic('image'), h('span', {}, text));
}

/* ---------- Murid ---------- */
async function murid() {
  const here = pageGuard();
  const d = await classInfo();
  if (!here()) return;
  let kod = sessionStorage.getItem('ko.kelas') || '';
  if (!(d.kelas || []).some(k => k.kod === kod)) kod = '';
  const forms = {};
  (d.kelas || []).forEach(k => { (forms[k.tingkatan] = forms[k.tingkatan] || []).push(k); });
  const grid = h('div', { class: 'classgrid', role: 'group', 'aria-label': 'Pilih kelas' });
  const drawGrid = () => grid.replaceChildren(...Object.keys(forms).sort().map(t => h('div', { class: 'classrow' }, h('b', {}, 'T' + t),
    forms[t].map(k => h('button', { type: 'button', class: 'kls', 'aria-pressed': String(k.kod === kod), onclick: () => { kod = k.kod; sessionStorage.setItem('ko.kelas', kod); drawGrid(); input.focus(); } },
      h('b', {}, classCode(k.kod)), h('span', {}, k.nama.toLowerCase()))))));
  drawGrid();
  const input = h('input', { class: 'input mykad', inputmode: 'numeric', autocomplete: 'off', placeholder: '000000-00-0000', maxlength: '14', 'aria-label': 'Nombor MyKad', enterkeyhint: 'search' });
  input.addEventListener('input', () => {
    const v = input.value.replace(/\D/g, '').slice(0, 12);
    input.value = [v.slice(0, 6), v.slice(6, 8), v.slice(8)].filter(Boolean).join('-');
  });
  const out = h('div');
  const btn = h('button', { class: 'btn primary block', type: 'submit' }, 'Semak');
  const form = h('form', { class: 'card stack', onsubmit: async e => {
    e.preventDefault();
    if (!kod) return toast('Pilih kelas dahulu', true);
    const mykad = input.value.replace(/\D/g, '');
    if (mykad.length !== 12) return toast('MyKad mesti 12 digit', true);
    busy(btn, true, 'Menyemak');
    try { const year = selectedYear(), m = await api('murid', { mykad, kelasKod: kod, tahun: year }); if (carries(m, year)) { m.kelas = '(' + m.tingkatan + ' ' + m.kelas + ' ' + BASE_YEAR + ')'; m.tingkatan = Number(m.tingkatan) + formsUp(year); m.bawaan = true; } if (!form.isConnected) return; input.value = ''; form.hidden = true; out.replaceChildren(studentCard(m, () => { out.replaceChildren(); form.hidden = false; input.focus(); })); }
    catch (err) { toast(err.message, true); }
    finally { busy(btn, false); }
  } },
    h('div', { class: 'row' }, S.art.murid ? h('img', { src: S.art.murid, alt: '', style: 'width:56px;height:56px;object-fit:contain' }) : h('span', { class: 'uicon t-kelab' }, ic('murid')),
      h('div', { class: 'grow' }, h('h1', {}, 'Semak rekod murid'), h('div', { class: 'muted small' }, 'Pilih kelas, masukkan MyKad'))),
    classWait(d.kelas) || d.tahun !== selectedYear() ? h('p', { class: 'muted small', style: 'margin:0' }, 'Kelas baharu belum ditetapkan. Pilih kelas tahun lepas.') : null,
    grid, input, btn,
    h('p', { class: 'muted small', style: 'margin:0' }, 'MyKad tidak disimpan pada telefon ini.'));
  view.append(form, out);
}
function studentCard(m, again) {
  const sc = [['Sukan', m.skor.sukan, 100], ['Kelab', m.skor.kelab, 100], ['Beruniform', m.skor.beruniform, 100], ['Ekstra', m.skor.ekstra, 10]];
  return h('div', { class: 'stack' },
    h('div', { class: 'card' },
      h('div', { class: 'result-head' }, h('div', { class: 'grade', 'aria-label': 'Gred ' + m.gred }, m.gred || '–'),
        h('div', { class: 'grow', style: 'min-width:0' }, h('h1', { style: 'font-size:18px;text-transform:capitalize' }, String(m.nama).toLowerCase()),
          h('div', { class: 'muted small' }, 'Tingkatan ' + m.tingkatan + ' ' + m.kelas + (m.gpa ? ' · PAJSK ' + Number(m.gpa).toFixed(1) + '%' : '')))),
      m.roster === false ? h('p', { class: 'muted small' }, raw(LANG === 'en' ? 'No PAJSK snapshot for ' + m.tahun : 'Tiada rekod PAJSK bagi ' + m.tahun), m.bawaan ? h('span', {}, ' ', 'Untuk markah dan unit 2026, pilih tahun 2026 di atas.') : null) : h('div', { class: 'scores' }, sc.map(([l, v, max]) => h('div', { class: 'score' }, h('span', {}, l, h('b', {}, v === '' || v == null ? '–' : Number(v).toFixed(0) + (max === 10 ? '/10' : ''))),
        h('div', { class: 'bar' }, h('i', { style: `width:${Math.max(0, Math.min(100, 100 * (Number(v) || 0) / max))}%` })))))),
    h('div', { class: 'list' }, m.unit.map(u => {
      const p = u.sesi ? Math.round(100 * u.hadir / u.sesi) : 0;
      return h('div', { class: 'li' }, unitIcon(u, 'sm'), h('div', { class: 'grow' }, h('div', { class: 't' }, u.nama), h('div', { class: 's' }, u.jawatan || title(u.jenis))),
        u.sesi ? h('div', { class: 'ring', style: '--p:' + p, title: 'Hadir ' + u.hadir + ' daripada ' + u.sesi }, h('b', {}, u.hadir + '/' + u.sesi)) : h('span', { class: 'pill n' }, 'Tiada sesi'));
    })),
    m.aktiviti.length ? h('div', { class: 'list' }, m.aktiviti.map(a => { const x = dmy(a.tarikh); return h('div', { class: 'li' },
      h('div', { class: 'date' }, h('b', {}, x.d), h('span', {}, x.m)), h('div', { class: 'grow' }, h('div', { class: 't' }, a.tajuk), h('div', { class: 's' }, (UNIT_BY_ID[a.unitId] || {}).nama || a.unitId))); })) : null,
    (m.wakil || []).length ? h('section', { class: 'stack' }, h('div', { class: 'sec-h' }, h('h2', {}, 'Penglibatan & Pencapaian')),
      h('div', { class: 'list' }, m.wakil.map(a => h('div', { class: 'li' }, h('div', { class: 'grow', style: 'min-width:0;overflow-wrap:anywhere' },
        h('b', {}, raw(a.tajuk)), h('div', { class: 'muted small' }, raw(repMeta(a))),
        a.pencapaian ? h('div', { class: 'small' }, 'Pencapaian: ', raw(a.pencapaian)) : null))))) : null,
    h('button', { class: 'btn block', onclick: again }, 'Semak murid lain'));
}

/* ---------- Guru ---------- */
async function guru() {
  if (!S.sess) return signInView();
  const p = S.sess.profil;
  const box = h('div', { class: 'stack' });
  view.append(box);
  const head = h('div', { class: 'card me' }, p.gambar ? h('img', { src: p.gambar, alt: '', referrerpolicy: 'no-referrer' }) : null,
    h('div', { class: 'grow', style: 'flex:1;min-width:0' }, h('h1', { style: 'font-size:18px' }, p.nama), h('div', { class: 'muted small' }, p.email)),
    h('button', { class: 'iconbtn', 'aria-label': 'Log keluar', title: 'Log keluar', onclick: () => signOut() }, ic('out')));
  box.append(head, h('div', { class: 'acts', style: 'margin-top:0' },
    h('a', { class: 'act', href: '#/kelas' }, h('span', { class: 'glyph' }, ic('table')), h('b', {}, 'PAJSK kelas'), h('span', {}, 'Senarai ikut kelas')),
    h('a', { class: 'act', href: '#/takwim' }, h('span', { class: 'glyph' }, ic('cal')), h('b', {}, 'Takwim'), h('span', {}, 'Acara & perjumpaan'))));
  box.append(h('a', { class: 'card row', href: '#/wakil', style: 'text-decoration:none' },
    h('span', { class: 'uicon sm t-kelab' }, ic('plus')),
    h('div', { class: 'grow' }, h('b', {}, 'Penglibatan & Pencapaian'), h('div', { class: 'muted small' }, 'Rekod penglibatan dan pencapaian murid'))));
  box.append(h('a', { class: 'btn block', href: '#/arkib' }, ic('print'), 'Arkib OPR'));
  const analysisBody = h('div', { class: 'stack', 'aria-live': 'polite' });
  const analysis = h('details', { class: 'card', style: 'padding:12px 16px' },
    h('summary', { style: 'cursor:pointer;font-weight:700' }, 'Analisis PAJSK staf'), analysisBody);
  let loaded = false, loading = false;
  const staffSession = S.sess.s;
  analysis.addEventListener('toggle', async () => {
    if (!analysis.open || loaded || loading) return;
    loading = true;
    analysisBody.replaceChildren(h('p', { class: 'muted small' }, 'Memuatkan…'));
    try {
      const data = await api('pajskStaf');
      if (!analysis.isConnected || S.sess?.s !== staffSession) return;
      analysisBody.replaceChildren(genderCard(data) || h('p', { class: 'muted small' }, 'Rekod tidak mencukupi untuk perbandingan.'));
      loaded = true;
    } catch (e) {
      if (analysis.isConnected && S.sess?.s === staffSession) analysisBody.replaceChildren(h('p', { class: 'muted small' }, 'Tidak dapat memuatkan analisis. Tutup dan buka semula.'));
    } finally { loading = false; }
  });
  box.append(analysis);
  const tiles = (list) => h('div', { class: 'myunits' }, list.map(u => h('a', { class: 'myunit', href: '#/u/' + u.id }, unitIcon(u, 'sm'),
    h('div', { class: 'grow' }, h('b', {}, shortName(u.nama)), h('span', {}, u.peranan === 'ADMIN' ? u.jenis : u.peranan)))));
  if (p.admin) {
    box.append(h('a', { class: 'card row', href: '#/admin', style: 'text-decoration:none' }, h('span', { class: 'uicon sm t-kelab' }, ic('admin')),
      h('div', { class: 'grow' }, h('b', {}, 'Panel admin'), h('div', { class: 'muted small' }, 'Semak laporan, statistik, tanya AI')), h('span', { class: 'pill warn', id: 'pendPill', hidden: true })));
  }
  const units = p.unit || [];
  const other = units.filter(u => !JENIS.some(([key]) => key === u.jenis));
  if (units.length) box.append(h('section', { class: 'stack' },
    h('div', { class: 'sec-h' }, h('h2', {}, 'Unit saya')),
    categoryCards(units, tiles, 'guru'), other.length ? tiles(other) : null));
  else box.append(h('p', { class: 'note-box' }, 'Tiada unit didaftarkan untuk anda. Hubungi admin.'));
  api('saya').then(me => {
    saveSession({ s: S.sess.s, profil: Object.assign({}, me, { gambar: p.gambar }) });
    S.pending = p.admin ? me.menunggu : 0; drawChrome();
    const pill = $('#pendPill'); if (pill && me.menunggu) { pill.hidden = false; pill.textContent = t(me.menunggu + ' menunggu'); }
  }).catch(() => {});
}
function signInView() {
  const holder = h('div', { id: 'gbtn' });
  const card = h('div', { class: 'card signin' },
    S.art.guru ? h('img', { class: 'art', src: S.art.guru, alt: '' }) : h('div', { class: 'glyph' }, ic('guru')),
    h('h1', {}, 'Log masuk guru'), h('p', { class: 'muted small', style: 'margin:4px 0 0' }, 'Guna akaun Google (DELIMa atau Gmail) yang didaftarkan admin'), holder,
    h('a', { class: 'muted small', href: 'privasi.html' + (LANG === 'en' ? '#en' : ''), style: 'display:inline-block;margin-top:12px' }, 'Notis privasi'));
  view.append(card);
  if (S.cfg.dev) {
    const em = h('input', { class: 'input', type: 'email', placeholder: 'e-mel guru (mod ujian)', 'aria-label': 'E-mel' });
    holder.replaceChildren(h('form', { class: 'row', style: 'width:100%', onsubmit: e => { e.preventDefault(); finishLogin('dev:' + em.value.trim()); } }, h('div', { class: 'grow' }, em), h('button', { class: 'btn primary' }, 'Masuk')));
    return;
  }
  api('config').then(c => {
    if (!c.clientId) { holder.replaceChildren(h('div', { class: 'note-box' }, 'Log masuk Google belum disediakan oleh admin.')); return; }
    loadGis(() => {
      google.accounts.id.initialize({ client_id: c.clientId, callback: r => finishLogin(r.credential), auto_select: false, itp_support: true, use_fedcm_for_prompt: true });
      google.accounts.id.renderButton(holder, { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: LANG === 'en' ? 'en' : 'ms', width: 260 });
    });
  }).catch(e => holder.replaceChildren(h('div', { class: 'note-box' }, e.message)));
}
function loadGis(cb) {
  if (window.google && google.accounts) return cb();
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = cb;
  s.onerror = () => toast('Tidak dapat memuatkan log masuk Google', true);
  document.head.append(s);
}
async function finishLogin(idToken) {
  try { const d = await api('login', { idToken }); saveSession(d); toast('Selamat datang, ' + d.profil.nama.split(' ')[0]); route(); }
  catch (e) { toast(e.message, true); }
}

/* ---------- Unit: attendance and reports ---------- */
async function unitPage(id) {
  if (!S.sess) { location.hash = '#/guru'; return; }
  const year = selectedYear(), here = pageGuard();
  const savedDate = sessionStorage.getItem('ko.tarikh') || '';
  let tarikh = savedDate.slice(0, 4) === year ? savedDate : year === currentYear() ? recordDate() : year + '-01-01';
  view.append(h('div', { class: 'muted small' }, 'Memuatkan…'));
  const d = await unitRecord({ unitId: id, tarikh, tahun: year });
  if (!here()) return;
  S.unitCache[id] = d;
  const u = d.unit;
  const head = h('div', { class: 'uhead' }, h('a', { class: 'iconbtn', href: '#/guru', 'aria-label': 'Kembali' }, ic('back')), unitIcon(u),
    h('div', { class: 'grow' }, h('h1', { style: 'font-size:19px' }, u.nama), h('div', { class: 'muted small' }, raw((year >= BASE_YEAR ? d.ahli.length + ' ' + t('ahli') + ' · ' : '') + d.sesi.length + ' ' + t('sesi direkod')))),
    h('a', { class: 'iconbtn', href: '#/unit/' + id, 'aria-label': 'Halaman unit', title: 'Halaman unit' }, ic('edit')));
  const history = d.sesi.length ? h('details', { class: 'more', open: d.sesi.includes(savedDate) && d.tarikh === savedDate },
    h('summary', {}, 'Rekod kehadiran terdahulu'),
    h('div', { class: 'stack' },
      d.sesi.map(dt => h('button', { class: 'btn', type: 'button', 'aria-pressed': String(dt === d.tarikh),
        onclick: () => { sessionStorage.setItem('ko.tarikh', dt); route(); } }, raw(fmtDate(dt)))),
      d.hadir !== null ? h('p', { class: 'card' }, raw(fmtDate(d.tarikh) + ' · ' + d.hadir.length + ' ' + t('Hadir'))) : null)) : null;
  const reports = () => h('div', { class: 'stack', style: 'margin-top:12px' },
    h('a', { class: 'btn gold block', href: '#/lapor/' + id, hidden: year !== currentYear() }, ic('plus'), 'Laporan aktiviti baharu'),
    h('a', { class: 'btn block', href: '#/arkib/' + id }, ic('print'), 'Arkib OPR'),
    d.aktiviti.length ? h('div', { class: 'list' }, d.aktiviti.map(a => { const x = dmy(a.tarikh); const returned = a.status === 'PEMBETULAN'; return h('div', { class: 'li opr-row' },
      h('div', { class: 'date' }, h('b', {}, x.d), h('span', {}, x.m)),
      h('div', { class: 'grow' }, h('b', {}, raw(a.tajuk)), h('div', { class: 'muted small' }, [a.peserta ? a.peserta + ' peserta' : '', a.gambar ? a.gambar + ' gambar' : '', a.sebab ? 'Pembetulan: ' + a.sebab : ''].filter(Boolean).join(' · '))),
      statusPill(a.status), a.status === 'LULUS' ? oprLink(a) : h('a', { class: 'btn sm', href: returned && year === currentYear() ? '#/lapor/' + id + '/' + a.id : '#/opr/' + a.id }, returned && year === currentYear() ? 'Baiki laporan' : 'Lihat laporan')); })) : emptyBox('Belum ada laporan untuk unit ini.'));
  view.replaceChildren(head, reports(), history);
}
function statusPill(s) {
  return h('span', { class: 'pill ' + (s === 'LULUS' ? 'ok' : s === 'PEMBETULAN' ? 'bad' : 'warn') }, s === 'LULUS' ? 'Lulus' : s === 'PEMBETULAN' ? 'Pembetulan' : 'Menunggu');
}

/* ---------- New report ---------- */
async function compress(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  const src = bmp || await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
  const w0 = src.width, h0 = src.height, k = Math.min(1, 1280 / Math.max(w0, h0));
  const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  let q = 0.8, out = c.toDataURL('image/jpeg', q);
  while (out.length * 0.75 > 640 * 1024 && q > 0.4) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
  return out;
}
function reportAttendance(d, onCount, locked, draft) {
    const valid = new Set(d.ahli.map(a => a.id));
    const present = new Set((draft ? draft.hadir : d.hadir || []).filter(id => valid.has(id)));
    let edited = !!draft;
    const count = h('span', { class: 'big', 'aria-live': 'polite' });
    const state = h('div', { class: 'muted small' });
    const groups = new Map();
    d.ahli.forEach(a => {
      // The existing unit API prefixes each class label with the student's form.
      const form = String(a.kelas || '').trim().match(/^([1-6])(?=\s|[A-Z]|$)/i)?.[1] || '';
      if (!groups.has(form)) groups.set(form, []);
      groups.get(form).push(a);
    });
    const displays = [], toggles = [];
    const sync = () => {
      count.textContent = present.size + '/' + d.ahli.length;
      state.textContent = t(edited ? 'Belum disimpan' : d.hadir == null ? 'Belum direkod' : 'Sudah direkod');
      displays.forEach(({ members, badge }) => {
        badge.textContent = members.reduce((n, a) => n + Number(present.has(a.id)), 0) + '/' + members.length;
      });
      toggles.forEach(({ a, button }) => button.setAttribute('aria-checked', String(present.has(a.id))));
      onCount(present.size);
    };
    const mark = (members, checked) => {
      if (locked()) return;
      members.forEach(a => { if (checked) present.add(a.id); else present.delete(a.id); });
      edited = true; sync();
    };
    const groupList = [...groups].sort(([a], [b]) => (Number(a) || 99) - (Number(b) || 99)).map(([form, members], index) => {
      const badge = h('span', { class: 'unit-roster-count' });
      displays.push({ members, badge });
      const rows = members.map(a => {
        const button = h('button', { class: 'who', role: 'checkbox', type: 'button', onclick: () => mark([a], !present.has(a.id)) },
          h('span', { class: 'tick', 'aria-hidden': 'true' }, ic('check')),
          h('span', { class: 'grow' }, h('span', { class: 't' }, raw(String(a.nama).toLowerCase())),
            h('span', { class: 's' }, raw(String(a.kelas || '').toLowerCase() + (a.jawatan ? ' · ' + a.jawatan : '')))));
        toggles.push({ a, button });
        return button;
      });
      const label = form ? t('Tingkatan') + ' ' + form : t('Tingkatan belum ditetapkan');
      const details = h('details', { class: 'att-form', open: index === 0 },
        h('summary', {}, raw(label), badge),
        h('div', { class: 'att-form-actions' },
          h('button', { class: 'btn sm', type: 'button', 'aria-label': t('Tandakan semua hadir') + ': ' + label, onclick: () => mark(members, true) }, 'Semua hadir'),
          h('button', { class: 'btn sm ghost', type: 'button', 'aria-label': t('Kosongkan tanda') + ': ' + label, onclick: () => mark(members, false) }, 'Kosongkan')),
        h('div', { class: 'list' }, rows));
      return details;
    });
    sync();
    return {
      read: () => ({ hadir: [...present], edited, recorded: d.hadir != null }),
      el: h('section', { class: 'stack', 'aria-label': t('Kehadiran Mengikut Tingkatan') },
        h('div', { class: 'att-sum' }, h('div', { class: 'grow' }, h('b', {}, 'Kehadiran'), state), count),
        h('div', { class: 'att-form-actions att-unit-actions' },
          h('button', { class: 'btn sm', type: 'button', onclick: () => mark(d.ahli, true) }, 'Semua hadir (unit)'),
          h('button', { class: 'btn sm ghost', type: 'button', onclick: () => mark(d.ahli, false) }, 'Kosongkan semua')),
        h('div', { class: 'unit-roster att-groups' }, groupList),
        h('p', { class: 'muted small' }, 'Murid yang tidak ditanda dikira tidak hadir apabila disimpan.'))
    };
}

async function lapor(id, rid) {
  if (!S.sess) { location.hash = '#/guru'; return; }
  const session = S.sess.s, here = pageGuard();
  const u = (S.sess.profil.unit || []).find(x => x.id === id) || { id, nama: id };
  let old = null;
  if (rid) {
    const cache = S.unitCache[id] || (S.unitCache[id] = await unitRecord({ unitId: id, tarikh: recordDate() }));
    if (!here()) return;
    old = cache.aktiviti.find(a => a.id === rid);
    if (!old) throw new Error('Laporan tidak ditemui');
  }
  const year = selectedYear();
  const readOnly = year !== currentYear();
  if (readOnly) { view.append(emptyBox('Tiada laporan baharu untuk tahun ini.')); return; }
  const key = drafKey('draf', id + '.' + (rid || 'baharu'));
  let draft = drafRead(key);
  if (draft && draft.f.tarikh && String(draft.f.tarikh).slice(0, 4) !== year) draft = null;
  const pics = draft ? [...(S.pics[key] || [])] : [];
  const v = (k, dflt) => draft ? String(draft.f[k] ?? '') : old && old[k] != null && old[k] !== '' ? String(old[k]) : (dflt || '');
  const f = {
    tajuk: h('input', { class: 'input', required: true, maxlength: '100', placeholder: 'Contoh: Latihan mingguan', value: v('tajuk') }),
    tarikh: h('input', { class: 'input', type: 'date', value: v('tarikh', recordDate()), min: year + '-01-01', max: recordDate(), required: true }),
    peserta: h('input', { class: 'input', type: 'number', inputmode: 'numeric', min: '0', max: '500', placeholder: '0', value: v('peserta') }),
    tempat: h('input', { class: 'input', maxlength: '100', placeholder: 'Contoh: Dewan sekolah', value: v('tempat') }),
    objektif: h('textarea', { class: 'input short', maxlength: '600', placeholder: 'Tujuan aktiviti' }, raw(v('objektif'))),
    catatan: h('textarea', { class: 'input', maxlength: '1200', placeholder: 'Apa yang berlaku? Tulis ringkas, AI boleh kemaskan.' }, raw(v('catatan'))),
    hasil: h('textarea', { class: 'input short', maxlength: '600', placeholder: 'Apa yang dicapai' }, raw(v('hasil'))),
    awam: h('input', { type: 'checkbox', checked: draft ? draft.f.awam : old && old.awam === 'YA' })
  };
  const more = h('details', { class: 'more', open: !!(v('tempat') || v('objektif') || v('hasil')) }, h('summary', {}, 'Butiran OPR', h('span', {}, 'tempat, objektif, hasil')),
    h('div', { class: 'stack' }, h('label', { class: 'field' }, h('span', {}, 'Tempat'), f.tempat), h('label', { class: 'field' }, h('span', {}, 'Objektif'), f.objektif), h('label', { class: 'field' }, h('span', {}, 'Hasil'), f.hasil)));
  const attendanceHost = h('div', { 'aria-live': 'polite' });
  const attendanceDrafts = new Map(Object.entries((draft && draft.hadir) || {}));
  const startDate = f.tarikh.value;
  let attending = null, loadedDate = '', request = 0, sending = false, attendanceReady = false, sent = false;
  const saveDraft = () => {
    if (sent || !form.isConnected) return;
    if (attending && attending.read().edited) attendanceDrafts.set(loadedDate, attending.read());
    S.pics[key] = [...pics];
    drafSave(key, { f: Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.type === 'checkbox' ? el.checked : el.value])),
      hadir: Object.fromEntries(attendanceDrafts), foto: pics.length });
  };
  async function loadAttendance() {
    if (attending && attending.read().edited) attendanceDrafts.set(loadedDate, attending.read());
    const seq = ++request, date = f.tarikh.value;
    attending = null; loadedDate = ''; attendanceReady = false;
    f.peserta.readOnly = false;
    f.peserta.value = (draft || old) && date === startDate ? v('peserta') : '';
    if (!date || !f.tarikh.validity.valid) {
      attendanceHost.replaceChildren(emptyBox('Pilih tarikh perjumpaan dahulu.')); return;
    }
    attendanceHost.replaceChildren(h('p', { class: 'muted small' }, 'Memuatkan kehadiran…'));
    try {
      const d = await unitRecord({ unitId: id, tarikh: date, tahun: year });
      if (seq !== request || !attendanceHost.isConnected || selectedYear() !== year || S.sess?.s !== session) return;
      if (d.tarikh !== date) throw new Error(t('Tarikh kehadiran tidak sepadan.'));
      loadedDate = date;
      attending = d.ahli.length ? reportAttendance(d, n => {
        f.peserta.readOnly = true;
        f.peserta.value = String(n);
        if (attending && attending.read().edited) saveDraft();
      }, () => sending, attendanceDrafts.get(date)) : null;
      attendanceHost.replaceChildren(attending ? attending.el : emptyBox('Belum ada ahli yang direkodkan.'));
      attendanceReady = true;
    } catch (err) {
      if (seq !== request || !attendanceHost.isConnected) return;
      attendanceHost.replaceChildren(emptyBox(err.message), h('button', { type: 'button', class: 'btn sm', onclick: loadAttendance }, 'Cuba lagi'));
    }
  }
  f.tarikh.addEventListener('change', loadAttendance);
  const photos = h('div', { class: 'photos', 'aria-label': 'Gambar perjumpaan (maksimum 4)' });
  let photoLoading = false;
  const drawPhotos = () => photos.replaceChildren(...[0, 1, 2, 3].map(i => pics[i]
    ? h('div', { class: 'photo filled', style: `background-image:url("${pics[i]}")` }, h('button', { type: 'button', class: 'x', 'aria-label': 'Buang gambar', onclick: () => { pics.splice(i, 1); drawPhotos(); saveDraft(); } }, ic('x')))
    : i === pics.length ? h('label', { class: 'photo' }, ic('camera'), h('span', { class: 'sr' }, 'Tambah gambar'),
        h('input', { type: 'file', accept: 'image/*', onchange: async e => { const file = e.target.files[0]; if (!file || photoLoading || pics.length >= 4) return; photoLoading = true; try { pics.push(await compress(file)); } catch (err) { toast('Gambar tidak dapat dibaca', true); } finally { photoLoading = false; drawPhotos(); saveDraft(); } } }))
      : h('div', { class: 'photo', style: 'opacity:.4' })));
  drawPhotos();
  const aiBtn = h('button', { type: 'button', class: 'btn sm ghost ai' }, ic('spark'), 'Kemaskan dengan AI');
  aiBtn.addEventListener('click', async () => {
    if (!f.tajuk.value.trim()) return toast('Tulis tajuk dahulu', true);
    busy(aiBtn, true, 'AI sedang menulis');
    try {
      const r = await api('draf', { unitId: id, tajuk: f.tajuk.value, tarikh: f.tarikh.value, peserta: f.peserta.value, catatan: f.catatan.value });
      if (r.aktiviti) f.catatan.value = r.aktiviti;
      if (r.objektif) f.objektif.value = r.objektif;
      if (r.hasil || r.cadangan) f.hasil.value = [r.hasil, r.cadangan ? 'Cadangan: ' + r.cadangan : ''].filter(Boolean).join('\n');
      more.open = true;
      saveDraft();
      toast('Draf siap. Semak sebelum hantar.');
    } catch (e) { toast(e.message, true); } finally { busy(aiBtn, false); }
  });
  const send = h('button', { class: 'btn primary block', type: 'submit' }, ic('send'), old ? 'Hantar semula' : 'Hantar laporan');
  const formHash = location.hash;
  const form = h('form', { class: 'stack', oninput: saveDraft, onchange: saveDraft, onsubmit: async e => {
    e.preventDefault();
    if (sending) return;
    if (photoLoading) return toast('Tunggu gambar siap diproses', true);
    const date = f.tarikh.value;
    if (!attendanceReady || date !== loadedDate) return toast('Kehadiran belum sedia.', true);
    const marks = attending?.read();
    if (marks && !marks.edited && !marks.recorded) return toast('Tandakan kehadiran dahulu. Jika tiada yang hadir, tekan Kosongkan semua.', true);
    sending = true;
    f.tarikh.disabled = true;
    let savedAttendance = false;
    busy(send, true, pics.length ? 'Memuat naik gambar' : 'Menghantar');
    try {
      const report = { id: rid || '', unitId: id, tahun: year, tajuk: f.tajuk.value, tarikh: date,
        peserta: marks ? marks.hadir.length : f.peserta.value, catatan: f.catatan.value,
        tempat: f.tempat.value, objektif: f.objektif.value, hasil: f.hasil.value, tarikhHadir: marks ? date : '', awam: f.awam.checked, gambar: [...pics] };
      if (!report.tajuk.trim()) throw new Error(t('Tulis tajuk dahulu'));
      if (marks?.edited) {
        const result = await api('hadir', { unitId: id, tahun: year, tarikh: date, hadir: marks.hadir });
        savedAttendance = true;
        report.peserta = result.hadir;
      }
      if (S.sess?.s !== session || selectedYear() !== year) throw new Error(t('Sesi tamat. Sila log masuk semula.'));
      const r = await api('hantar', report);
      delete S.unitCache[id];
      sent = true; drafDrop(key);
      toast(r.status === 'LULUS' ? 'Laporan disimpan' : 'Dihantar untuk semakan admin');
      // Leave the form, also when it was reopened while sending. Someone already on another page stays there.
      if (form.isConnected || location.hash === formHash) location.hash = '#/u/' + id;
    } catch (err) {
      toast(savedAttendance ? t('Kehadiran disimpan, tetapi laporan belum dihantar. Cuba lagi.') : err.message, true);
    } finally { sending = false; f.tarikh.disabled = false; busy(send, false); }
  } },
    h('div', { class: 'uhead' }, h('a', { class: 'iconbtn', href: '#/u/' + id, 'aria-label': 'Kembali' }, ic('back')), unitIcon(u, 'sm'),
      h('div', { class: 'grow' }, h('h1', { style: 'font-size:19px' }, old ? 'Baiki laporan' : 'Laporan aktiviti'), h('div', { class: 'muted small' }, u.nama))),
    draft ? drafBar(draft, pics.length, () => { drafDrop(key); route(); }) : null,
    old && old.sebab ? h('div', { class: 'note-box' }, 'Catatan admin: ' + old.sebab) : null,
    h('div', {}, h('div', { class: 'muted small' }, 'Gambar perjumpaan (maksimum 4)'), photos),
    old && old.gambar ? h('div', { class: 'muted small' }, old.gambar + ' gambar lama dikekalkan jika tiada gambar baharu') : null,
    h('label', { class: 'field' }, h('span', {}, 'Tajuk'), f.tajuk),
    h('div', { class: 'row' }, h('label', { class: 'field grow' }, h('span', {}, 'Tarikh perjumpaan'), f.tarikh), h('label', { class: 'field', style: 'width:112px' }, h('span', {}, 'Peserta'), f.peserta)),
    attendanceHost,
    h('label', { class: 'field' }, h('span', { style: 'display:flex;justify-content:space-between;align-items:center' }, 'Catatan', aiBtn), f.catatan),
    more,
    h('label', { class: 'switch' }, f.awam, h('span', { class: 'grow' }, 'Papar gambar kepada umum', h('span', {}, 'Hanya selepas diluluskan admin. Pastikan ibu bapa bersetuju.'))),
    send);
  view.append(form);
  loadAttendance();
  if (S.cfg.ai === undefined) api('config').then(c => { S.cfg.ai = c.ai; aiBtn.hidden = !c.ai; }).catch(() => {});
  else aiBtn.hidden = !S.cfg.ai;
}

const REP_LEVELS = ['Sekolah', 'Zon', 'Daerah', 'Negeri', 'Kebangsaan', 'Antarabangsa'];
function repMeta(r) { return t(r.peringkat) + ' · ' + fmtDate(r.tarikh) + (r.anjuran ? ' · ' + r.anjuran : ''); }
function repOprLink(r, from = '') { return h('a', { class: 'btn sm', href: '#/wakil-opr/' + encodeURIComponent(r.id) + (from ? '/' + from : '') }, ic('print'), 'Jana OPR'); }
async function wakilForm(mode) {
  if (!S.sess) return signInView();
  const archive = mode === 'arkib';
  if (archive && !S.sess.profil.admin) { view.append(emptyBox('Untuk admin sahaja.')); return; }
  const session = S.sess.s;
  let correct = () => {};
  const host = h('section', { class: 'stack' }), history = h('section', { class: 'stack' });
  const readHistory = async () => {
    try {
      const list = await api('wakilSaya', archive ? { semua: true } : undefined);
      if (!host.isConnected || S.sess?.s !== session) return;
      history.replaceChildren(h('h2', {}, archive ? 'Rekod disahkan' : 'Rekod penghantaran saya'),
        list.length ? h('div', { class: 'stack' }, list.map(r => h('article', { class: 'card stack rep-record' },
          h('div', {}, h('b', {}, raw(r.tajuk)), h('div', { class: 'muted small' }, raw(repMeta(r))),
            r.guru && archive ? h('div', { class: 'muted small' }, raw(r.guru)) : null,
            r.sebab ? h('div', { class: 'small' }, raw(r.sebab)) : null),
          h('div', { class: 'row rep-actions' }, statusPill(r.status), r.status === 'LULUS' ? repOprLink(r, archive ? 'arkib' : '')
            : r.status === 'PEMBETULAN' && !archive ? h('button', { type: 'button', class: 'btn sm', onclick: () => correct(r) }, ic('edit'), 'Betulkan') : null))))
          : emptyBox(archive ? 'Tiada laporan disahkan' : 'Belum ada penghantaran'));
    } catch (e) { if (host.isConnected) history.replaceChildren(emptyBox(e.message)); }
  };
  view.append(host);
  host.append(h('a', { class: 'link', href: archive ? '#/admin' : '#/guru' }, archive ? '← Panel admin' : '← Ruang guru'),
    h('h1', {}, archive ? 'Arkib OPR Penglibatan & Pencapaian' : 'Penglibatan & Pencapaian'));
  if (archive) { host.append(history); await readHistory(); return; }
  const loading = h('p', { class: 'muted small', role: 'status' }, 'Memuatkan…');
  host.append(loading);
  let info, teachers;
  try { [info, teachers] = await Promise.all([classInfo(), api('wakilGuru')]); }
  catch (e) { if (host.isConnected) loading.replaceWith(emptyBox(e.message)); return; }
  if (!host.isConnected || S.sess?.s !== session) return;
  loading.remove();
  const field = (label, control) => h('label', { class: 'field' }, h('span', {}, label), control);
  const group = h('select', { class: 'input' }, h('option', { value: '' }, 'Pilih kelas'),
    (info.kelas || []).map(r => h('option', { value: r.kod }, raw(classCode(r.kod) + ' · ' + r.nama))));
  const search = h('input', { class: 'input', type: 'search', placeholder: 'Cari dalam kelas', 'aria-label': 'Cari dalam kelas' });
  const picked = new Map(), pupils = h('div', { class: 'rep-roster' }), chosen = h('div', { class: 'rep-picked' });
  const counter = h('div', { class: 'muted small', 'aria-live': 'polite' });
  const picker = h('div', { class: 'stack', hidden: true }, field('Kelas', group), search, pupils);
  const addPupils = h('button', { type: 'button', class: 'btn sm', 'aria-expanded': 'false', onclick: () => {
    picker.hidden = !picker.hidden; addPupils.setAttribute('aria-expanded', String(!picker.hidden));
    if (!picker.hidden) group.focus();
  } }, ic('plus'), 'Tambah murid');
  let rows = [], request = 0, ready = false;
  const render = () => {
    const q = search.value.trim().toLowerCase();
    pupils.replaceChildren(...rows.filter(r => String(r.nama).toLowerCase().includes(q)).map(r =>
      h('label', { class: 'rep-option' }, h('input', { type: 'checkbox', checked: picked.has(r.id), onchange: e => {
        if (e.target.checked && picked.size >= 50) { e.target.checked = false; return toast('Sila pilih 1 hingga 50 murid', true); }
        if (e.target.checked) picked.set(r.id, { nama: r.nama, kelas: group.value }); else picked.delete(r.id);
        drawSelected();
      } }), raw(r.nama))));
    if (!pupils.childElementCount && ready) pupils.append(h('p', { class: 'muted small' }, 'Tiada murid sepadan'));
  };
  const drawSelected = () => {
    counter.replaceChildren(raw(picked.size + ' ' + t('murid dipilih')));
    chosen.replaceChildren(...[...picked].map(([id, r]) => h('button', { class: 'chip', type: 'button',
      'aria-label': t('Buang murid') + ': ' + r.nama, onclick: () => { picked.delete(id); render(); drawSelected(); saveDraft(); } },
      raw(r.nama + ' · ' + classCode(r.kelas) + ' ×'))));
  };
  group.onchange = async () => {
    const n = ++request; ready = false; rows = []; search.value = ''; pupils.replaceChildren();
    if (!group.value) return;
    pupils.append(h('p', { class: 'muted small' }, 'Memuatkan…'));
    try { const next = await api('wakilMurid', { kelasKod: group.value }); if (n !== request) return; rows = next; ready = true; render(); }
    catch (e) { if (n === request) pupils.replaceChildren(h('p', { class: 'muted small' }, e.message)); }
  };
  search.oninput = render;
  const teacherRows = h('div', { class: 'stack' });
  const teacherSelects = () => [...teacherRows.querySelectorAll('select')];
  let teacherCount = 0;
  const addTeacher = h('button', { class: 'btn sm', type: 'button', onclick: () => insertTeacher().focus() }, ic('plus'), 'Tambah guru pengiring');
  const syncTeachers = () => {
    const selects = teacherSelects(), selected = selects.map(s => s.value);
    for (const s of selects) for (const o of s.options) o.disabled = !!o.value && o.value !== s.value && selected.includes(o.value);
    addTeacher.disabled = selects.length >= Math.min(20, teachers.length);
  };
  function insertTeacher(first = false) {
    const i = ++teacherCount;
    const sel = h('select', { class: 'input', required: true, 'aria-label': t('Nama Guru Pengiring') + ' ' + i, onchange: syncTeachers },
      h('option', { value: '' }, 'Pilih guru'), teachers.map(g => h('option', { value: g.id }, raw(g.nama))));
    const line = h('div', { class: 'rep-teacher-row' }, sel, first ? null : h('button', { type: 'button', class: 'btn sm', 'aria-label': t('Buang guru pengiring') + ' ' + i,
      onclick: () => { line.remove(); syncTeachers(); addTeacher.focus(); saveDraft(); } }, ic('x')));
    teacherRows.append(line); syncTeachers(); return sel;
  }
  insertTeacher(true);
  const tajuk = h('input', { class: 'input', required: true, maxlength: '120' });
  const defaultDate = selectedYear() === currentYear() ? recordDate() : selectedYear() + '-01-01';
  const tarikh = h('input', { class: 'input', type: 'date', required: true, value: defaultDate, min: selectedYear() + '-01-01', max: selectedYear() + '-12-31' });
  const level = h('select', { class: 'input', required: true }, h('option', { value: '' }, 'Sila pilih peringkat'),
    REP_LEVELS.map(l => h('option', { value: l }, l)));
  const other = h('input', { class: 'input', maxlength: '120', disabled: true });
  const otherField = field('Nama penganjur', other); otherField.hidden = true;
  const org = h('select', { class: 'input', required: true, onchange: () => { otherField.hidden = other.disabled = org.value !== 'Lain-lain'; other.required = !other.disabled; } },
    h('option', { value: '' }, 'Pilih penganjur'), ['PPD', 'JPN', 'Lain-lain'].map(n => h('option', { value: n }, n)));
  const summary = h('textarea', { class: 'input short', rows: '3', required: true, maxlength: '600', placeholder: 'Tujuan dan ringkasan aktiviti' });
  const achievement = h('input', { class: 'input', maxlength: '140', placeholder: 'Contoh: Johan, Naib Johan atau Pingat Gangsa' });
  const send = h('button', { class: 'btn primary block', type: 'submit' }, ic('send'), 'Hantar untuk pengesahan');
  const status = h('div', { role: 'status', class: 'muted small' });
  const pics = [], thumbs = h('div', { class: 'thumbs' });
  let photoBusy = false;
  const photoNote = h('span', { class: 'muted small', 'aria-live': 'polite' });
  const photoInput = h('input', { class: 'input', type: 'file', accept: 'image/*', multiple: true, onchange: async () => {
    const files = [...photoInput.files]; photoInput.value = '';
    if (!files.length || photoBusy) return;
    if (files.length + pics.length > 4) { status.textContent = t('Maksimum 4 gambar'); return; }
    photoBusy = true; photoInput.disabled = send.disabled = true; status.textContent = '';
    photoNote.textContent = t('Memproses gambar…');
    try { for (const file of files) pics.push(await compress(file)); }
    catch (_) { status.textContent = t('Gambar tidak dapat dibaca'); }
    finally { photoBusy = false; photoInput.disabled = send.disabled = false; drawPhotos(); saveDraft(); }
  } });
  function drawPhotos() {
    photoNote.textContent = pics.length + '/4';
    thumbs.replaceChildren(...pics.map((src, i) => h('div', { class: 'rep-photo' }, h('img', { src, alt: t('Gambar Aktiviti') + ' ' + (i + 1) }),
      h('button', { class: 'btn sm', type: 'button', 'aria-label': t('Buang gambar') + ' ' + (i + 1), onclick: () => { pics.splice(i, 1); drawPhotos(); saveDraft(); } }, ic('x')))));
  }
  // One snapshot format serves three uses: the unfinished draft, the copy of what was sent, and refilling the form.
  const key = drafKey('draf', 'wakil');
  const sentKey = r => drafKey('salin', [r.tajuk, r.tarikh, r.peringkat].map(x => String(x || '').trim().toLowerCase().replace(/\s+/g, ' ')).join('|'));
  const fields = { tajuk, tarikh, peringkat: level, anjuran: org, anjuranLain: other, ringkasan: summary, pencapaian: achievement };
  const notice = h('div', { class: 'stack' });
  const snapshot = () => ({ f: Object.fromEntries(Object.entries(fields).map(([k, el]) => [k, el.value])),
    pengiring: teacherSelects().map(s => s.value).filter(Boolean), murid: [...picked].map(([id, r]) => ({ id, kelas: r.kelas })), foto: pics.length });
  const saveDraft = e => { if (!form.isConnected || photoBusy || (e && [group, search].includes(e.target))) return; S.pics[key] = [...pics]; drafSave(key, snapshot()); };
  // Returns how many students could not be found again.
  const fill = async snap => {
    for (const [k, el] of Object.entries(fields)) el.value = snap.f[k] || '';
    org.dispatchEvent(new Event('change'));
    teacherRows.replaceChildren(); teacherCount = 0;
    const known = (snap.pengiring || []).filter(id => teachers.some(g => g.id === id));
    (known.length ? known : ['']).forEach((id, i) => { insertTeacher(i === 0).value = id; });
    syncTeachers();
    picked.clear();
    const wanted = snap.murid || [];
    await Promise.all([...new Set(wanted.map(m => m.kelas))].map(async kelas => {
      const list = await api('wakilMurid', { kelasKod: kelas }).catch(() => []);
      wanted.filter(m => m.kelas === kelas).forEach(m => { const r = list.find(x => x.id === m.id); if (r) picked.set(r.id, { nama: r.nama, kelas }); });
    }));
    render(); drawSelected();
    return wanted.length - picked.size;
  };
  // While a saved form is being refilled it cannot be sent or edited, so no half filled form is stored.
  const refill = async snap => {
    form.inert = true; send.disabled = true;
    try { return await fill(snap); } finally { form.inert = false; send.disabled = false; }
  };
  // The server keeps a returned record as it is, so the correction goes in as a new record.
  correct = async r => {
    if (send.disabled) return;
    if (drafRead(key) && !confirm(t('Gantikan borang yang sedang diisi?'))) return;
    const standard = ['PPD', 'JPN'].includes(r.anjuran);
    const copy = drafRead(sentKey(r));
    const snap = copy || { f: { tajuk: r.tajuk, tarikh: r.tarikh, peringkat: r.peringkat, anjuran: standard ? r.anjuran : r.anjuran ? 'Lain-lain' : '',
      anjuranLain: standard ? '' : r.anjuran, ringkasan: r.ringkasan, pencapaian: r.pencapaian } };
    pics.length = 0; drawPhotos(); status.replaceChildren();
    const lost = await refill(snap);
    if (!form.isConnected) return;
    notice.replaceChildren(h('div', { class: 'note-box' }, r.sebab ? h('b', {}, 'Catatan admin: ', raw(r.sebab)) : null,
      h('div', {}, 'Dihantar sebagai rekod baharu. Rekod lama kekal dalam senarai.'),
      !copy ? h('div', {}, 'Sila pilih semula guru, murid dan gambar.') : [
        copy.foto ? h('div', {}, 'Sila tambah semula gambar.') : null,
        lost ? h('div', {}, 'Sebahagian murid tidak dapat dipulihkan. Semak senarai murid.') : null]));
    saveDraft();
    notice.scrollIntoView({ block: 'center' }); tajuk.focus({ preventScroll: true });
  };
  const form = h('form', { class: 'card stack rep-record', oninput: saveDraft, onchange: saveDraft, onsubmit: async e => {
    e.preventDefault(); if (photoBusy || send.disabled) return;
    if (!picked.size) { status.textContent = t('Sila pilih 1 hingga 50 murid'); if (picker.hidden) addPupils.click(); group.focus(); return; }
    const data = { tajuk: tajuk.value, tarikh: tarikh.value, peringkat: level.value, anjuran: org.value, anjuranLain: other.disabled ? '' : other.value,
      ringkasan: summary.value, pencapaian: achievement.value, pengiring: teacherSelects().map(s => s.value), murid: [...picked.keys()], gambar: [...pics] };
    photoInput.disabled = true; busy(send, true, 'Menghantar'); status.replaceChildren();
    try {
      const copy = snapshot();
      await api('wakilHantar', data);
      drafSave(sentKey(data), copy); drafDrop(key);
      if (!form.isConnected) { if (location.hash === '#/wakil') route(); return; }
      form.reset(); org.dispatchEvent(new Event('change')); teacherRows.replaceChildren(); teacherCount = 0; insertTeacher(true);
      picked.clear(); rows = []; ready = false; ++request; render(); drawSelected();
      picker.hidden = true; addPupils.setAttribute('aria-expanded', 'false');
      pics.length = 0; drawPhotos(); notice.replaceChildren(); status.textContent = t('Dihantar untuk semakan admin'); readHistory();
    } catch (e) { status.textContent = t(e.message); }
    finally { photoInput.disabled = false; busy(send, false); }
  } },
    field('Nama Aktiviti / Program / Pertandingan', tajuk), h('div', { class: 'rep-fields' }, field('Tarikh', tarikh), field('Peringkat', level)),
    field('Anjuran', org), otherField,
    h('fieldset', { class: 'rep-group stack' }, h('legend', {}, 'Nama Guru Pengiring'), teacherRows, addTeacher),
    h('fieldset', { class: 'rep-group stack' }, h('legend', {}, 'Senarai Murid Terlibat'), counter, chosen, addPupils, picker),
    field('Ringkasan Aktiviti / Program / Pertandingan', summary), field('Pencapaian (jika ada)', achievement),
    h('div', { class: 'stack' }, field('Gambar Aktiviti (pilihan)', photoInput), photoNote, thumbs),
    h('p', { class: 'muted small', style: 'margin:0' }, 'Jika pencapaian berbeza, hantar rekod berasingan. Rekod hanya masuk profil selepas disahkan admin.'),
    status, send);
  host.append(notice, form, history);
  drawSelected();
  const draft = drafRead(key);
  if (draft) pics.push(...(S.pics[key] || []));
  drawPhotos();
  const restore = async () => {
    const lost = await refill(draft);
    if (!form.isConnected) return;
    notice.replaceChildren(drafBar(draft, pics.length, () => { drafDrop(key); route(); }),
      lost ? h('div', { class: 'note-box' }, 'Sebahagian murid tidak dapat dipulihkan. Semak senarai murid.') : null);
  };
  await Promise.all([draft ? restore() : null, readHistory()]);
}
function representationCard(r, reload) {
  const reason = h('input', { class: 'input', placeholder: 'Sebab pembetulan', maxlength: '200', hidden: true, 'aria-label': 'Sebab pembetulan' });
  const approve = h('button', { class: 'btn primary sm', type: 'button' }, 'Lulus');
  const change = h('button', { class: 'btn sm', type: 'button' }, 'Pembetulan');
  const decide = async decision => {
    if (decision === 'pembetulan' && (reason.hidden || !reason.value.trim())) { reason.hidden = false; reason.focus(); return; }
    approve.disabled = change.disabled = true;
    try { await api('wakilPutus', { id: r.id, keputusan: decision, sebab: reason.value }); toast(decision === 'lulus' ? 'Diluluskan' : 'Dipulangkan kepada guru'); await reload(); }
    catch (e) { toast(e.message, true); approve.disabled = change.disabled = false; }
  };
  approve.onclick = () => decide('lulus'); change.onclick = () => decide('pembetulan');
  const photos = h('div', { class: 'thumbs' });
  const reveal = h('button', { type: 'button', class: 'btn sm', onclick: async () => {
    busy(reveal, true);
    try {
      const items = await api('wakilGambar', { id: r.id });
      if (!photos.isConnected) return;
      photos.replaceChildren(...items.filter(src => /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(src)).map((src,i) => h('div', { class: 'rep-photo' }, h('img', { src, alt: t('Gambar Aktiviti') + ' ' + (i + 1) }))));
      if (photos.childElementCount) reveal.hidden = true;
      else toast('Tiada gambar laporan untuk tahun ini.');
    } catch (e) { toast(e.message, true); }
    finally { busy(reveal, false); }
  } }, ic('image'), 'Lihat gambar');
  return h('article', { class: 'card stack', style: 'min-width:0;overflow-wrap:anywhere' },
    h('div', {}, h('b', {}, raw(r.tajuk)), h('div', { class: 'muted small' }, raw(repMeta(r) + ' · ' + r.guru))),
    h('div', { class: 'muted small' }, r.murid.map(m => h('div', {}, raw(m.nama + (m.kelas ? ' · ' + m.kelas : ''))))),
    r.pencapaian ? h('div', { class: 'small' }, 'Pencapaian: ', raw(r.pencapaian)) : null,
    r.pengiring?.length ? h('div', { class: 'small' }, 'Nama Guru Pengiring', ': ', raw(r.pengiring.join(', '))) : null,
    r.ringkasan ? h('p', { class: 'small rep-summary' }, raw(r.ringkasan)) : null,
    r.jumlahGambar ? h('div', { class: 'stack' }, reveal, photos) : null,
    reason, h('div', { class: 'row rep-actions' }, approve, change));
}

/* ---------- Admin ---------- */
async function admin() {
  if (!S.sess) { location.hash = '#/guru'; return; }
  if (!S.sess.profil.admin) { view.append(h('div', { class: 'note-box' }, 'Untuk admin sahaja.')); return; }
  const seg = h('div', { class: 'seg', role: 'tablist' });
  const body = h('div', { style: 'margin-top:12px' });
  const draw = () => {
    seg.replaceChildren(...[['semak', 'Semakan'], ['guru', 'Guru'], ['murid', 'Murid'], ['unit', 'Unit'], ['ai', 'AI']].map(([k, l]) => h('button', { role: 'tab', 'aria-selected': String(S.adminTab === k), onclick: () => { S.adminTab = k; draw(); } }, l)));
    body.replaceChildren(h('div', { class: 'muted small' }, 'Memuatkan…'));
    Promise.resolve().then(() => ({ semak: adminReview, guru: adminGuru, murid: adminMurid, unit: adminUnits, ai: adminAsk })[S.adminTab](body))
      .catch(e => body.replaceChildren(h('div', { class: 'note-box' }, e.message)));
  };
  view.append(h('div', { class: 'uhead' }, h('h1', { class: 'grow' }, 'Panel admin'), h('div', { class: 'row rep-actions' }, h('a', { class: 'btn sm', href: '#/arkib' }, ic('print'), 'Arkib OPR'), h('a', { class: 'btn sm', href: '#/wakil/arkib' }, ic('print'), 'OPR Penglibatan'))), seg, body);
  draw();
}
async function adminReview(body) {
  const [list, reps] = await Promise.all([api('semakan'), api('wakilSemak')]);
  S.pending = list.length + reps.length; drawChrome();
  if (!list.length && !reps.length) { body.replaceChildren(emptyBox('Tiada laporan menunggu. Semua sudah disemak.')); return; }
  body.replaceChildren(h('div', { class: 'stack' },
    reps.length ? h('h2', {}, 'Penglibatan & Pencapaian untuk disahkan') : null,
    reps.map(r => representationCard(r, () => adminReview(body))), list.map(a => reviewCard(a, body))));
}
function reviewCard(a, body) {
  const thumbs = h('div', { class: 'thumbs' });
  const reason = h('input', { class: 'input', placeholder: 'Sebab pembetulan', maxlength: '200', hidden: true });
  const decide = async (keputusan, btn) => {
    if (keputusan === 'pembetulan' && reason.hidden) { reason.hidden = false; reason.focus(); return; }
    busy(btn, true);
    try { await api('putus', { id: a.id, keputusan, sebab: reason.value }); toast(keputusan === 'lulus' ? 'Diluluskan' : 'Dipulangkan kepada guru'); adminReview(body); }
    catch (e) { toast(e.message, true); busy(btn, false); }
  };
  const ok = h('button', { class: 'btn primary sm grow' }, ic('check'), 'Lulus');
  const back = h('button', { class: 'btn sm danger' }, 'Pembetulan');
  ok.onclick = () => decide('lulus', ok); back.onclick = () => decide('pembetulan', back);
  return h('div', { class: 'card review' },
    h('div', { class: 'meta' }, unitIcon({ id: a.unitId, nama: a.unit }, 'sm'), h('div', { class: 'grow', style: 'flex:1;min-width:0' }, h('b', {}, a.tajuk), h('div', { class: 'muted small' }, a.unit + ' · ' + fmtDate(a.tarikh)))),
    h('div', { class: 'muted small' }, [a.guru, a.peserta ? a.peserta + ' peserta' : '', a.tempat, a.awam === 'YA' ? 'awam' : 'dalaman'].filter(Boolean).join(' · ')),
    a.objektif ? h('div', { class: 'note' }, h('b', {}, 'Objektif: '), raw(a.objektif)) : null,
    a.catatan ? h('div', { class: 'note' }, raw(a.catatan)) : null,
    a.hasil ? h('div', { class: 'note' }, h('b', {}, 'Hasil: '), raw(a.hasil)) : null,
    h('a', { class: 'link', href: '#/opr/' + a.id + '/semakan' }, 'Pratonton OPR' + (a.tarikhHadir ? ' + lampiran kehadiran' : '')),
    a.gambar ? h('button', { class: 'link', onclick: async e => { const b = e.currentTarget; b.textContent = t('Memuatkan…'); try { const ps = await api('gambar', { id: a.id }); thumbs.replaceChildren(...ps.map(src => h('img', { src, alt: '' }))); b.remove(); } catch (err) { b.textContent = t('Cuba lagi'); toast(err.message, true); } } }, 'Lihat ' + a.gambar + ' gambar') : null,
    thumbs, reason, h('div', { class: 'row' }, ok, back));
}
async function adminUnits(body) {
  const st = await api('statistik');
  let jenis = 'semua';
  const chips = h('div', { class: 'chips' });
  const list = h('div', { class: 'list' });
  const draw = () => {
    chips.replaceChildren(...[['semua', 'Semua']].concat(JENIS).map(([k, l]) => h('button', { class: 'chip', 'aria-pressed': String(k === jenis), onclick: () => { jenis = k; draw(); } }, l)));
    const rows = st.units.filter(u => jenis === 'semua' || u.jenis === jenis).sort((a, b) => (b.senyap30Hari - a.senyap30Hari) || a.id.localeCompare(b.id));
    list.replaceChildren(...rows.map(u => h('div', { class: 'stat-row' }, unitIcon(u, 'sm'),
      h('div', {}, h('div', { class: 't' }, u.nama), h('div', { class: 's' }, u.ahli + ' ahli · ' + u.sesi + ' sesi' + (u.hadirPeratus != null ? ' · hadir ' + u.hadirPeratus + '%' : '') + ' · ' + u.aktiviti + ' aktiviti')),
      u.senyap30Hari ? h('span', { class: 'pill warn', title: 'Tiada aktiviti diluluskan dalam 30 hari' }, 'Senyap') : h('span', { class: 'pill ok' }, 'Aktif'))));
  };
  draw();
  const quiet = st.units.filter(u => u.senyap30Hari && u.jenis !== 'rumah').length;
  const nu = { nama: h('input', { class: 'input', maxlength: '80', placeholder: 'Nama unit baharu', 'aria-label': 'Nama unit' }), jenis: h('select', { class: 'input', 'aria-label': 'Jenis unit', style: 'width:auto' }, JENIS.map(([k, l]) => h('option', { value: k }, l))) };
  const addBtn = h('button', { class: 'btn sm', type: 'submit' }, ic('plus'), 'Unit');
  const addForm = h('form', { class: 'row', onsubmit: async e => {
    e.preventDefault(); busy(addBtn, true, '');
    try { await api('unitTambah', { nama: nu.nama.value, jenis: nu.jenis.value }); toast('Unit ditambah'); localStorage.removeItem('ko.awam'); S.awam = null; adminUnits(body); }
    catch (err) { toast(err.message, true); busy(addBtn, false); }
  } }, h('div', { class: 'grow' }, nu.nama), nu.jenis, addBtn);
  body.replaceChildren(h('div', { class: 'stack' }, addForm,
    h('div', { class: 'card row', style: 'justify-content:space-around;text-align:center' },
      h('div', {}, h('b', { class: 'num', style: 'font-size:24px' }, st.murid), h('div', { class: 'muted small' }, 'murid')),
      h('div', {}, h('b', { class: 'num', style: 'font-size:24px' }, st.menunggu), h('div', { class: 'muted small' }, 'menunggu')),
      h('div', {}, h('b', { class: 'num', style: 'font-size:24px' }, quiet), h('div', { class: 'muted small' }, 'unit senyap'))),
    chips, list));
}
function adminAsk(body) {
  const q = h('input', { class: 'input', placeholder: 'Contoh: Unit mana paling kurang aktif?', maxlength: '300', 'aria-label': 'Soalan' });
  const ans = h('div');
  const btn = h('button', { class: 'btn primary', type: 'submit', 'aria-label': 'Tanya' }, ic('send'));
  const ask = async (text) => {
    if (text) q.value = text;
    if (!q.value.trim()) return;
    busy(btn, true, '');
    try { const r = await api('tanya', { soalan: q.value, bahasa: LANG }); ans.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'ai small', style: 'margin-bottom:6px' }, ic('spark'), 'Jawapan AI'), h('div', { class: 'answer' }, raw(r.jawapan)))); }
    catch (e) { ans.replaceChildren(h('div', { class: 'note-box' }, e.message)); } finally { busy(btn, false); }
  };
  body.replaceChildren(h('div', { class: 'stack' },
    h('form', { class: 'row', onsubmit: e => { e.preventDefault(); ask(); } }, h('div', { class: 'grow' }, q), btn),
    h('div', { class: 'chips' }, ['Unit mana senyap 30 hari?', 'Ringkaskan gred PAJSK ikut tingkatan', 'Unit mana kehadiran paling rendah?'].map(t => h('button', { class: 'chip', onclick: () => ask(t) }, t))),
    ans,
    h('p', { class: 'muted small', style: 'margin:0' }, 'AI hanya melihat angka ringkasan. Nama dan MyKad murid tidak dihantar.')));
}

/* ---------- Public unit page: advisers, notes, approved activities ---------- */
const PAGE_LABEL = [['pengumuman', 'Pengumuman Semasa'], ['ajk', 'Senarai AJK'], ['info', 'Maklumat unit'], ['aktiviti', 'Aktiviti mingguan']];
const ADVISER_COMMITTEE_ROLES = {
  'ketua guru penasihat': 'Ketua',
  'guru penasihat (k)': 'Ketua',
  'penolong guru penasihat': 'Penolong',
  'guru penasihat (p)': 'Penolong',
  'guru penasihat': 'Penasihat',
};
const ADVISER_COMMITTEE_LABELS = {
  Ketua: { ms: 'Guru Penasihat (K)', en: 'Lead Teacher Adviser' },
  Penolong: { ms: 'Guru Penasihat (P)', en: 'Assistant Teacher Adviser' },
  Penasihat: { ms: 'Guru Penasihat', en: 'Teacher Adviser' },
};
function unitCommittee(text, advisers) {
  const nameKey = name => String(name || '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
  const rolesByName = new Map();
  for (const g of advisers || []) {
    const k = nameKey(g.nama);
    if (!k) continue;
    const role = rolesByName.has(k) && rolesByName.get(k) !== g.peranan ? null : g.peranan;
    rolesByName.set(k, role);
  }
  const rows = String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
    const at = line.indexOf(':');
    const role = at > 0 ? line.slice(0, at).trim() : 'AJK';
    const name = at > 0 ? line.slice(at + 1).trim() : line;
    const key = role.toLowerCase().replace(/\s+/g, ' ');
    const adviserRole = key === 'guru penasihat' ? rolesByName.get(nameKey(name)) || 'Penasihat'
      : ADVISER_COMMITTEE_ROLES[key];
    const adviserLabel = Object.hasOwn(ADVISER_COMMITTEE_LABELS, adviserRole) ? ADVISER_COMMITTEE_LABELS[adviserRole] : null;
    const rank = adviserRole === 'Ketua' ? 0 : adviserRole === 'Penolong' ? 1
      : /^(pengerusi|presiden|kapten|ketua)(?:$| )/.test(key) ? 0
      : /^(naib|timbalan)\b/.test(key) || /^penolong (pengerusi|ketua|kapten)$/.test(key) ? 1
      : /^setiausaha\b/.test(key) ? 2 : /^penolong setiausaha\b/.test(key) ? 3
      : /^bendahari\b/.test(key) ? 4 : /^penolong bendahari\b/.test(key) ? 5 : 6;
    return { role, name, rank, adviserLabel };
  }).filter(x => x.name).sort((a, b) => a.rank - b.rank);
  return rows.length ? h('ul', { class: 'unit-committee' }, rows.map(({ role, name, adviserLabel }) =>
    h('li', {}, h('b', {}, raw((adviserLabel ? adviserLabel[LANG] : t(role)) + ':')), ' ', raw(name))))
    : h('p', { class: 'unit-message' }, 'Senarai AJK belum diisi untuk tahun ini.');
}

async function unitAwam(id) {
  const year = selectedYear(), session = S.sess?.s;
  const loading = h('div', { class: 'muted small' }, 'Memuatkan…');
  view.append(loading);
  const d = await api('unitAwam', { unitId: id, tahun: year });
  if (!loading.isConnected || year !== selectedYear()) return;
  const p = S.sess?.profil;
  const mine = !!(p && (p.admin || (p.unit || []).some(x => x.id === id)));
  const body = h('div', { class: 'unit-sections' });
  let staff = null, staffError = false;
  const section = (n, title, inside, extra) => h('section', { class: 'unit-section', 'aria-labelledby': 'unit-section-' + n },
    h('header', { class: 'unit-section-head' }, h('span', { 'aria-hidden': 'true' }, String(n).padStart(2, '0')),
      h('h2', { id: 'unit-section-' + n }, title), extra || null), inside);
  const photoGrid = (sources, name) => h('div', { class: 'unit-gallery-grid' },
    sources.slice(0, 4).map((src, i) => {
      const im = h('img', { src, loading: 'lazy', alt: t('Foto aktiviti') + ' ' + (i + 1) + ' · ' + name });
      im.onerror = () => im.replaceWith(h('span', { class: 'unit-photo-fallback' }, 'Gambar tidak tersedia.'));
      return h('figure', {}, im);
    }));
  const photoCard = (a, n) => {
    const label = h('div', { class: 'unit-photo-title' }, h('b', {}, raw(a.tajuk)), h('small', {}, raw(fmtDate(a.tarikh))));
    if (!a.id) return h('article', { class: 'unit-photo-report' }, label, photoGrid(a.galeri || [a.gambar], a.tajuk));
    const photos = h('div', { class: 'unit-photo-slot', 'aria-live': 'polite' });
    const trigger = h('button', { type: 'button', class: 'btn sm' }, ic('camera'), 'Lihat ' + a.jumlahGambar + ' gambar');
    trigger.onclick = async () => {
      if (trigger.disabled) return;
      busy(trigger, true, 'Memuatkan…');
      try {
        const sources = await api('gambar', { id: a.id });
        if (!photos.isConnected || S.sess?.s !== session) return;
        photos.replaceChildren(sources.length ? photoGrid(sources, a.tajuk) : h('p', { class: 'unit-message' }, 'Gambar tidak tersedia.'));
      } catch (err) {
        if (photos.isConnected) { busy(trigger, false); toast(err.message, true); }
      }
    };
    photos.append(trigger);
    if (n === 0) queueMicrotask(() => { if (photos.isConnected) trigger.click(); });
    return h('article', { class: 'unit-photo-report' }, label, photos, oprLink(a, 'unit-' + id));
  };
  const roster = () => {
    if (!mine) {
      const names = d.namaAhliAwam;
      if (!Array.isArray(names)) return h('p', { class: 'unit-message' }, 'Senarai nama untuk guru penasihat dan admin sahaja.');
      if (!names.length) return h('p', { class: 'unit-message' }, 'Belum ada ahli yang direkodkan.');
      return h('div', { class: 'unit-roster' }, h('details', {},
        h('summary', {}, 'Lihat senarai nama', h('span', { class: 'unit-roster-count' }, names.length)),
        h('ul', {}, names.map(name => h('li', {}, h('b', {}, raw(name)))))));
    }
    if (!staff) return staffState();
    if (!staff.roster) return h('p', { class: 'unit-message' }, 'Senarai ahli belum tersedia untuk tahun ini.');
    if (!staff.ahli.length) return h('p', { class: 'unit-message' }, 'Belum ada ahli yang direkodkan.');
    const groups = new Map();
    staff.ahli.forEach(m => {
      const key = String(m.tingkatan || '');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(m);
    });
    return h('div', { class: 'unit-roster' },
      [...groups].map(([form, members]) => h('details', {},
        h('summary', {}, form ? 'Tingkatan ' + form : 'Tingkatan belum ditetapkan', h('span', { class: 'unit-roster-count' }, members.length)),
        h('ul', {}, members.map(m => h('li', {}, h('b', {}, raw(m.nama)), h('span', {}, raw([m.kelas, m.jawatan].filter(Boolean).join(' · ')))))))));
  };
  const staffState = () => staffError
    ? h('p', { class: 'unit-message' }, 'Rekod staf tidak dapat dimuatkan.', ' ', h('button', { class: 'btn sm', type: 'button', onclick: () => loadStaff() }, 'Cuba lagi'))
    : h('p', { class: 'unit-message' }, 'Memuatkan…');
  const draw = (editing = false) => {
    const photos = staff ? staff.laporan : (d.aktiviti || []).filter(a => a.galeri?.length || a.gambar);
    const notes = ['info', 'aktiviti'].filter(k => d.halaman[k]);
    body.replaceChildren(
      section(1, 'Kehadiran & Laporan', h('a', { class: 'btn primary block', href: mine ? '#/u/' + id : '#/guru' },
        ic('guru'), mine ? 'Buka rekod unit' : 'Log masuk guru')),
      h('section', { class: 'unit-section', 'aria-labelledby': 'unit-section-2' },
        h('details', { class: 'unit-adviser-disclosure', open: body.querySelector('.unit-adviser-disclosure')?.open === true },
          h('summary', { class: 'unit-section-head' },
            h('span', { 'aria-hidden': 'true' }, '02'), h('h2', { id: 'unit-section-2' }, 'Guru Penasihat'),
            h('span', { class: 'unit-adviser-chevron', 'aria-hidden': 'true' }, ic('next'))),
          d.penasihat.length ? h('ul', { class: 'unit-advisers' },
            d.penasihat.map(g => h('li', {}, h('span', { class: 'avatar initials', 'aria-hidden': 'true' }, initials(title(g.nama))),
              h('div', {}, h('b', {}, raw(title(g.nama))), h('small', {}, g.peranan)))))
            : h('p', { class: 'unit-message' }, 'Belum ada guru penasihat.'))),
      section(3, 'Pengumuman Semasa', editing ? editor() : h('div', { class: 'unit-announcement' },
        h('p', {}, d.halaman.pengumuman ? raw(d.halaman.pengumuman) : 'Tiada pengumuman untuk tahun ini.'),
        notes.length ? h('details', { class: 'unit-notes' }, h('summary', {}, 'Maklumat unit'),
          PAGE_LABEL.filter(([k]) => notes.includes(k)).map(([k, l]) => h('div', {}, h('b', {}, l), h('p', {}, raw(d.halaman[k]))))) : null),
        mine && staff && !editing ? h('button', { class: 'btn sm', type: 'button', onclick: () => draw(true) }, 'Edit halaman') : null),
      section(4, 'Gambar Laporan Semasa', photos.length
        ? h('div', { class: 'unit-photo-list' }, photos.map(photoCard))
        : h('p', { class: 'unit-message' }, 'Tiada gambar laporan untuk tahun ini.')),
      h('section', { class: 'unit-section', 'aria-labelledby': 'unit-section-5' },
        h('details', { class: 'unit-adviser-disclosure unit-committee-disclosure', open: body.querySelector('.unit-committee-disclosure')?.open === true },
          h('summary', { class: 'unit-section-head' },
            h('span', { 'aria-hidden': 'true' }, '05'), h('h2', { id: 'unit-section-5' }, 'Senarai AJK'),
            h('span', { class: 'unit-year' }, raw(year)), h('span', { class: 'unit-adviser-chevron', 'aria-hidden': 'true' }, ic('next'))),
          mine ? staff ? unitCommittee(staff.ajk || staff.ahli.filter(m => m.jawatan && !/^ahli(?: biasa)?$/i.test(String(m.jawatan).trim())).map(m => m.jawatan + ': ' + m.nama).join('\n'), year >= BASE_YEAR ? d.penasihat : []) : staffState()
            : h('p', { class: 'unit-message' }, 'Senarai AJK untuk guru penasihat dan admin sahaja.'))),
      section(6, !mine && Array.isArray(d.namaAhliAwam) ? 'Senarai Ahli Kelab' : 'Senarai Ahli Mengikut Tingkatan', roster(), h('span', { class: 'unit-year' }, raw(year))));
  };
  const editor = () => {
    const f = {}, lim = { info: 600, aktiviti: 1000, ajk: 900, pengumuman: 1000 };
    const save = h('button', { class: 'btn primary grow', type: 'submit' }, ic('check'), 'Simpan halaman');
    return h('form', { class: 'unit-editor stack', onsubmit: async e => {
      e.preventDefault(); busy(save, true, 'Menyimpan');
      const values = Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.value]));
      try {
        const nd = await api('halaman', { unitId: id, tahun: year, ...values });
        if (!body.isConnected || S.sess?.s !== session) return;
        Object.assign(d, nd); staff.ajk = values.ajk.trim(); toast('Halaman unit disimpan'); draw();
      } catch (err) { toast(err.message, true); busy(save, false); }
    } }, PAGE_LABEL.map(([k, l]) => h('label', { class: 'field' }, h('span', {}, l),
      f[k] = h('textarea', { class: 'input short', maxlength: String(lim[k]), placeholder: k === 'ajk' ? 'Satu jawatan setiap baris. Contoh: Pengerusi: Nama' : null },
        raw(k === 'ajk' ? staff.ajk : d.halaman[k])))),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => draw() }, 'Batal'), save));
  };
  const loadStaff = async () => {
    staffError = false; draw();
    try {
      const next = await unitStaff(id, year);
      if (!body.isConnected || S.sess?.s !== session || selectedYear() !== year) return;
      staff = next; draw();
    } catch (e) { if (body.isConnected) { staffError = true; draw(); } }
  };
  view.replaceChildren(
    h('div', { class: 'uhead unit-summary-head' }, h('a', { class: 'iconbtn', href: '#/', 'aria-label': 'Kembali' }, ic('back')), unitIcon(d.unit, 'lg'),
      h('div', { class: 'grow' }, h('div', { class: 'muted small' }, 'Halaman unit'), h('h1', {}, raw(d.unit.nama)),
        h('div', { class: 'muted small' }, [d.ahli == null ? '' : d.ahli + ' ahli', d.sesi + ' perjumpaan', d.aktiviti.length + ' aktiviti'].filter(Boolean).join(' · ')))),
    body);
  draw();
  if (mine) await loadStaff();
}

/* ---------- Programme calendar ---------- */
let HARI = MONTHS[LANG].days;
let BULAN_PENUH = MONTHS[LANG].long;
const EV = { acara: ['Acara', 'var(--gold)'], aktiviti: ['Aktiviti', 'var(--ok)'], perjumpaan: ['Perjumpaan', 'var(--navy-ink)'] };
async function takwim(bulan) {
  bulan = /^20\d\d-\d\d$/.test(bulan || '') ? bulan : scopeMonth();
  view.append(h('div', { class: 'muted small' }, 'Memuatkan…'));
  const here = pageGuard();
  await getAwam().catch(() => null);
  if (!here()) return;
  const withSchool = r => ({ ...r, acara: [...r.acara, ...schoolEvents(r, bulan.slice(0, 4)).filter(e => e.tarikh.slice(0, 7) === bulan)].sort((a, b) => a.tarikh.localeCompare(b.tarikh)) });
  let d = withSchool(await api('takwim', { bulan, tahun: bulan.slice(0, 4) }));
  if (!here()) return;
  const isAdmin = S.sess && S.sess.profil.admin;
  const [y, m] = bulan.split('-').map(Number);
  const shift = k => { const t = new Date(Date.UTC(y, m - 1 + k, 1)); return t.toISOString().slice(0, 7); };
  let pick = '';
  const grid = h('div', { class: 'cal', role: 'grid' });
  const list = h('div');
  const draw = () => {
    const byDay = {};
    d.acara.forEach(e => { (byDay[e.tarikh] = byDay[e.tarikh] || []).push(e); });
    const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m, 0)).getUTCDate(), today = todayISO();
    grid.replaceChildren(...HARI.map(x => h('span', { class: 'dow' }, x)), ...Array.from({ length: first }, () => h('span')),
      ...Array.from({ length: days }, (_, i) => {
        const iso = bulan + '-' + String(i + 1).padStart(2, '0'), ev = byDay[iso] || [];
        const kinds = [...new Set(ev.map(e => e.jenis))];
        return h('button', { class: 'day' + (iso === today ? ' today' : '') + (ev.length ? ' has' : ''), 'aria-pressed': String(iso === pick), 'aria-label': (i + 1) + ' ' + BULAN_PENUH[m - 1] + (ev.length ? ', ' + ev.length + ' rekod' : ''),
          onclick: () => { pick = pick === iso ? '' : iso; draw(); } }, h('b', {}, i + 1), h('span', { class: 'dots' }, kinds.map(k => h('i', { style: 'background:' + EV[k][1] }))));
      }));
    const shown = d.acara.filter(e => !pick || e.tarikh === pick);
    list.replaceChildren(shown.length ? h('div', { class: 'list' }, shown.map(e => { const x = dmy(e.tarikh); const un = UNIT_BY_ID[e.unitId];
      return h('div', { class: 'li' }, h('div', { class: 'date' }, h('b', {}, x.d), h('span', {}, x.m)),
        h('div', { class: 'grow' }, h('div', { class: 't wrap' }, e.tajuk || (un ? un.nama : e.unitId)), h('div', { class: 's' }, h('i', { class: 'dot', style: 'background:' + EV[e.jenis][1] + ';margin-right:6px' }), [t(EV[e.jenis][0]), e.tajuk && un ? un.nama : '', e.tempat].filter(Boolean).join(' · '))),
        isAdmin && e.jenis === 'acara' && e.id ? h('button', { class: 'iconbtn', 'aria-label': 'Padam acara', onclick: async ev => { const b = ev.currentTarget; if (!confirm(t('Padam acara "' + e.tajuk + '"?'))) return; busy(b, true, ''); try { d = withSchool(await api('acara', { padam: e.id, bulan, tahun: bulan.slice(0, 4) })); draw(); toast('Acara dipadam'); } catch (err) { toast(err.message, true); busy(b, false); } } }, ic('x')) : null); }))
      : emptyBox(pick ? 'Tiada rekod pada ' + fmtDate(pick) + '.' : 'Tiada rekod program bulan ini.'));
  };
  draw();
  let addForm = null;
  if (isAdmin) {
    const f = { tarikh: h('input', { class: 'input', type: 'date', value: bulan === todayISO().slice(0, 7) ? todayISO() : bulan + '-01', required: true, 'aria-label': 'Tarikh', style: 'width:auto' }),
      tajuk: h('input', { class: 'input', maxlength: '100', placeholder: 'Nama acara', required: true, 'aria-label': 'Nama acara' }),
      tempat: h('input', { class: 'input', maxlength: '80', placeholder: 'Tempat', 'aria-label': 'Tempat' }),
      unitId: h('select', { class: 'input', 'aria-label': 'Unit', style: 'width:auto;max-width:48%' }, h('option', { value: '' }, 'Semua unit'), Object.values(UNIT_BY_ID).map(u => h('option', { value: u.id }, u.nama))) };
    const go = h('button', { class: 'btn primary', type: 'submit' }, ic('plus'), 'Tambah');
    addForm = h('details', { class: 'more' }, h('summary', {}, 'Tambah acara', h('span', {}, 'admin')), h('form', { class: 'stack', onsubmit: async e => {
      e.preventDefault(); busy(go, true, '');
      try { const nd = await api('acara', { tahun: bulan.slice(0, 4), tarikh: f.tarikh.value, tajuk: f.tajuk.value, tempat: f.tempat.value, unitId: f.unitId.value }); toast('Acara ditambah');
        if (nd.bulan === bulan) { d = withSchool(nd); f.tajuk.value = ''; f.tempat.value = ''; draw(); } else location.hash = '#/takwim/' + nd.bulan; }
      catch (err) { toast(err.message, true); } finally { busy(go, false); }
    } }, h('div', { class: 'row' }, h('div', { class: 'grow' }, f.tajuk), f.tarikh), h('div', { class: 'row' }, h('div', { class: 'grow' }, f.tempat), f.unitId), go));
  }
  view.replaceChildren(
    h('div', { class: 'calhead' }, h('a', { class: 'iconbtn', href: '#/takwim/' + shift(-1), 'aria-label': 'Bulan sebelum' }, ic('back')),
      h('h1', {}, BULAN_PENUH[m - 1] + ' ' + y), h('a', { class: 'iconbtn', href: '#/takwim/' + shift(1), 'aria-label': 'Bulan seterusnya' }, ic('next'))),
    h('div', { class: 'card', style: 'padding:12px' }, grid, h('div', { class: 'legend', style: 'margin-top:8px' }, Object.values(EV).map(([l, c]) => h('span', {}, h('i', { class: 'dot', style: 'background:' + c }), l)))),
    h('div', { style: 'margin-top:12px' }, list), addForm ? h('div', { style: 'margin-top:12px' }, addForm) : null);
}

/* ---------- Class PAJSK roster (teachers, reference only) ---------- */
async function kelas(kod) {
  if (!S.sess) { location.hash = '#/guru'; return; }
  const here = pageGuard();
  const d = await getAwam();
  if (!here()) return;
  kod = (kod || sessionStorage.getItem('ko.kelasGuru') || '').toUpperCase();
  const forms = {};
  (d.kelas || []).forEach(k => { (forms[k.tingkatan] = forms[k.tingkatan] || []).push(k); });
  const grid = h('div', { class: 'classgrid' }, Object.keys(forms).sort().map(t => h('div', { class: 'classrow' }, h('b', {}, 'T' + t),
    forms[t].map(k => h('a', { class: 'kls', href: '#/kelas/' + k.kod, 'aria-pressed': String(k.kod === kod) }, h('b', {}, classCode(k.kod)), h('span', {}, k.nama.toLowerCase()))))));
  const out = h('div');
  view.append(h('div', { class: 'uhead' }, h('a', { class: 'iconbtn', href: '#/guru', 'aria-label': 'Kembali' }, ic('back')),
    h('div', { class: 'grow' }, h('h1', { style: 'font-size:19px' }, 'PAJSK kelas'), h('div', { class: 'muted small' }, 'Rujukan sahaja · tidak dihantar ke KPM'))),
    h('div', { class: 'card' }, grid), out);
  if (!kod) return;
  sessionStorage.setItem('ko.kelasGuru', kod);
  out.append(h('div', { class: 'muted small', style: 'margin-top:12px' }, 'Memuatkan…'));
  if (d.roster === false) { out.replaceChildren(h('p', { class: 'note-box' }, 'Markah PAJSK hanya tersedia untuk 2026.')); return; }
  const rows = await api('kelas', { kelasKod: kod });
  const q = h('input', { class: 'input', type: 'search', placeholder: 'Cari nama', 'aria-label': 'Cari murid' });
  const list = h('div', { class: 'list' });
  const draw = () => {
    const find = q.value.trim().toUpperCase();
    const shown = rows.filter(r => !find || r.nama.toUpperCase().includes(find));
    list.replaceChildren(...(shown.length ? shown.map(r => {
      const det = h('details', { class: 'li roster' }, h('summary', {},
        h('span', { class: 'gpill g' + (r.gred || 'x') }, r.gred || '–'),
        h('span', { class: 'grow' }, h('span', { class: 't' }, title(r.nama)), h('span', { class: 's' }, (r.gpa !== '' ? Number(r.gpa).toFixed(1) + '%' : t('Tiada markah')) + ' · ' + r.unit.length + ' unit · ••' + r.mykad4))),
        h('div', { class: 'scores' }, [['Sukan', 0, 100], ['Kelab', 1, 100], ['Beruniform', 2, 100], ['Ekstra', 3, 10]].map(([l, i, max]) => h('div', { class: 'score' }, h('span', {}, l, h('b', {}, r.skor[i] === '' ? '–' : Number(r.skor[i]).toFixed(0))),
          h('div', { class: 'bar' }, h('i', { style: `width:${Math.min(100, 100 * (Number(r.skor[i]) || 0) / max)}%` }))))),
        r.unit.length ? h('div', { class: 's', style: 'margin-top:8px' }, r.unit.join(' · ')) : null);
      return det;
    }) : [h('div', { class: 'li muted small' }, 'Tiada murid sepadan.')]));
  };
  q.addEventListener('input', draw);
  draw();
  const withGpa = rows.filter(r => r.gpa !== '');
  const avg = withGpa.length ? (withGpa.reduce((a, r) => a + Number(r.gpa), 0) / withGpa.length).toFixed(1) : '–';
  const g = rows.reduce((o, r) => { o[r.gred || '–'] = (o[r.gred || '–'] || 0) + 1; return o; }, {});
  out.replaceChildren(h('div', { class: 'card row', style: 'justify-content:space-around;text-align:center;margin-top:12px' },
    h('div', {}, h('b', { class: 'num', style: 'font-size:22px' }, rows.length), h('div', { class: 'muted small' }, 'murid')),
    h('div', {}, h('b', { class: 'num', style: 'font-size:22px' }, avg), h('div', { class: 'muted small' }, 'purata %')),
    ...['A', 'B', 'C'].filter(x => g[x]).map(x => h('div', {}, h('b', { class: 'num', style: 'font-size:22px' }, g[x]), h('div', { class: 'muted small' }, 'gred ' + x)))),
    h('div', { style: 'margin:12px 0 8px' }, q), list);
}

/* ---------- Approved reports archive ---------- */
function oprLink(a, from) {
  return h('a', { class: 'btn sm primary opr-action', href: '#/opr/' + encodeURIComponent(a.id) + (from ? '/' + from : ''),
    'aria-label': t('Jana OPR') + ': ' + a.tajuk }, ic('print'), 'Jana OPR');
}
async function oprArkib(unitId) {
  if (!S.sess) return signInView();
  const box = h('section', { class: 'stack' });
  const output = h('div', { class: 'stack', 'aria-live': 'polite' });
  const q = h('input', { class: 'input', type: 'search', placeholder: 'Cari tajuk atau unit', 'aria-label': 'Cari tajuk atau unit' });
  const unit = h('select', { class: 'input', 'aria-label': 'Tapis mengikut unit' }, h('option', { value: '' }, 'Semua unit'));
  let latest = 0, initialized = false, next = null, loading = false;
  const more = h('button', { type: 'button', class: 'btn block', hidden: true }, 'Tunjuk lagi');
  const list = h('div', { class: 'list' });
  const fetchPage = async (offset = 0) => {
    const seq = ++latest;
    loading = true; more.hidden = true;
    if (!offset) { list.replaceChildren(); output.replaceChildren(h('p', { class: 'muted small' }, 'Memuatkan…')); }
    try {
      const d = await api('laporanLulus', { unitId: initialized ? unit.value : unitId || '', q: q.value, offset });
      if (seq !== latest || !box.isConnected) return;
      if (!initialized) {
        initialized = true;
        unit.append(...d.units.map(u => h('option', { value: u.id }, raw(u.nama))));
        unit.value = unitId || '';
      }
      if (!d.laporan.length && !offset) { output.replaceChildren(emptyBox('Tiada laporan disahkan')); return; }
      list.append(...d.laporan.map(a => h('div', { class: 'li opr-row' },
        h('div', { class: 'grow' }, h('b', {}, raw(a.tajuk)), h('div', { class: 'muted small' }, raw(a.unit + ' · ' + fmtDate(a.tarikh)))),
        oprLink(a, unit.value ? 'arkib-' + unit.value : 'arkib'))));
      output.replaceChildren(list);
      next = d.next; more.hidden = next == null;
    } catch (e) {
      if (seq === latest && box.isConnected) output.replaceChildren(h('div', { class: 'note-box' }, e.message));
    } finally { if (seq === latest) loading = false; }
  };
  more.onclick = () => { if (!loading && next != null) fetchPage(next); };
  unit.onchange = () => fetchPage();
  box.append(h('a', { class: 'link', href: unitId ? '#/u/' + unitId : '#/guru' }, 'Kembali'),
    h('h1', {}, 'Arkib OPR'),
    h('form', { class: 'opr-filters', onsubmit: e => { e.preventDefault(); fetchPage(); } }, unit, q,
      h('button', { class: 'btn primary', type: 'submit' }, 'Cari')),
    output, more);
  view.append(box);
  await fetchPage();
}

/* ---------- One-page report (OPR), printable ---------- */
async function opr(rid, from) {
  if (!S.sess) return signInView();
  const session = S.sess.s, load = h('div', { class: 'muted small' }, 'Memuatkan…');
  view.append(load);
  const r = await api('opr', { id: rid });
  const ry = String(r.tarikh).slice(0, 4);
  if (ry > BASE_YEAR && (r.kehadiran || []).length) {
    const aw = await getAwam().catch(() => null);
    if (aw?.bawaan && aw.tahun === ry) r.kehadiran.forEach(k => { k.kelas = classUp(k.kelas, ry); });
  }
  if (!load.isConnected || S.sess?.s !== session) return;
  const approved = r.status === 'LULUS';
  const appendix = h('input', { type: 'checkbox' });
  const ref = String(r.id || '').replace(/^A/, 'OPR-');
  const sections = [['Objektif', r.objektif], ['Pelaksanaan', r.catatan], ['Hasil', r.hasil]].filter(([, v]) => String(v || '').trim());
  const photos = (r.gambar || []).slice(0, 4).map((src, i) => h('figure', {}, h('img', { src, alt: t('Foto aktiviti') + ' ' + (i + 1), loading: 'eager' })));
  const meta = [['Unit', r.unit], ['Tarikh', fmtDate(r.tarikh)], ['Tempat', r.tempat || '—'], ['Peserta', r.peserta === 0 ? 0 : r.peserta || '—']];
  const paper = h('article', { class: 'opr' },
    h('header', { class: 'opr-brand' },
      h('img', { class: 'opr-crest', src: 'icons/school-crest.svg', alt: 'Lencana SMK Katholik' }),
      h('div', { class: 'opr-brand-name' }, h('b', {}, 'SMK Katholik'), h('small', {}, 'Unit Kokurikulum')),
      h('div', { class: 'opr-ref' }, h('small', {}, 'Rujukan laporan'), h('b', {}, raw(ref)))),
    h('div', { class: 'opr-title' }, h('p', {}, 'Laporan Satu Halaman (OPR)'), h('h1', {}, raw(r.tajuk)),
      h('span', { class: 'opr-state' }, approved ? 'Laporan disahkan' : 'Pratonton · Belum disahkan')),
    h('div', { class: 'opr-grid' },
      h('aside', { class: 'opr-rail' }, h('h2', {}, 'Butiran program'),
        h('dl', {}, meta.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, raw(v)))))),
      h('div', { class: 'opr-main' },
        photos.length ? h('section', { class: 'opr-evidence' }, h('h2', {}, 'Gambar Aktiviti'), h('div', { class: 'pics n' + photos.length }, photos)) : null,
        sections.length ? h('div', { class: 'opr-copy' }, sections.map(([k, v], i) => h('section', {},
          h('h2', {}, h('span', { 'aria-hidden': 'true' }, raw(String(i + 1).padStart(2, '0'))), k), h('p', {}, raw(v))))) : null)),
    h('footer', { class: 'opr-signoffs' },
      [['Disediakan oleh', raw('Setiausaha' + (r.unit ? ' ' + r.unit : ''))],
       ['Disemak oleh', 'Guru Penasihat'], ['Disahkan oleh', 'Penolong Kanan Kokurikulum']]
        .map(([label, role]) => h('div', {}, h('small', {}, label), h('span', { 'aria-hidden': 'true' }), h('b', {}, role)))),
    r.kehadiran.length ? h('section', { class: 'appx' }, h('h2', {}, 'Lampiran kehadiran'),
      h('p', { class: 'opr-appx-summary' }, raw(fmtDate(r.tarikhHadir) + ' · ' + r.kehadiran.filter(k => k.hadir).length + '/' + r.kehadiran.length + ' ' + t('Hadir'))),
      h('ol', {}, r.kehadiran.map(k => h('li', { class: k.hadir ? '' : 'absent' }, h('span', {}, raw(k.nama)), h('span', {}, raw(k.kelas)), h('b', {}, k.hadir ? 'Hadir' : 'Tidak hadir'))))) : null);
  appendix.onchange = () => paper.classList.toggle('with-appx', appendix.checked);
  const print = h('button', { class: 'btn primary sm', onclick: async () => {
    print.disabled = true;
    try {
      await Promise.race([Promise.allSettled([...paper.querySelectorAll('img')].map(img => img.decode())), new Promise(resolve => setTimeout(resolve, 2500))]);
      if (!paper.isConnected || S.sess?.s !== session) return;
      const oldTitle = document.title;
      document.title = ref + ' - ' + r.tajuk;
      try { window.print(); } finally { document.title = oldTitle; }
    } finally { print.disabled = false; }
  } }, ic('print'), 'Cetak / PDF');
  const fallback = from === 'arkib' ? '#/arkib' : /^arkib-[A-Z]\d+$/i.test(from || '') ? '#/arkib/' + from.slice(6)
    : /^unit-[A-Z]\d+$/i.test(from || '') ? '#/unit/' + from.slice(5) : from === 'semakan' ? '#/admin' : r.unitId ? '#/u/' + r.unitId : '#/guru';
  view.replaceChildren(h('div', { class: 'uhead no-print opr-toolbar' },
      h('a', { class: 'iconbtn', href: fallback, 'aria-label': 'Kembali', onclick: () => { if (r.unitId && !from) S.unitTab = 'lapor'; } }, ic('back')),
      h('div', { class: 'grow' }, h('b', {}, approved ? 'OPR' : 'Pratonton OPR'), h('div', { class: 'muted small' }, raw(r.unit))),
      approved ? print : null),
    r.kehadiran.length ? h('label', { class: 'switch no-print', style: 'margin-bottom:12px' }, appendix, h('span', { class: 'grow' }, 'Sertakan lampiran kehadiran', h('span', {}, 'Staf sahaja. Nama murid tidak dipaparkan kepada umum.'))) : null,
    r.sebab && r.status === 'PEMBETULAN' ? h('div', { class: 'note-box no-print', style: 'margin-bottom:12px' }, 'Catatan admin: ' + r.sebab) : null,
    paper);
}

/* ---------- Admin: teachers, roles and coverage ---------- */
const PERANAN = ['Ketua', 'Penolong', 'Penasihat'];
async function adminGuru(body, focusId) {
  const d = await api('rekod');
  const L = d.liputan, unitName = id => (d.units.find(u => u.id === id) || {}).nama || id;
  let filter = '';
  const q = h('input', { class: 'input', type: 'search', placeholder: 'Cari guru', 'aria-label': 'Cari guru' });
  const list = h('div', { class: 'list' });
  const note = h('div');
  const tile = (key, n, label) => h('button', { class: 'tile' + (n ? ' warn' : ''), 'aria-pressed': String(filter === key), onclick: () => { filter = filter === key ? '' : key; draw(); } }, h('b', { class: 'num' }, n), h('span', {}, label));
  const tiles = h('div', { class: 'tiles' });
  const draw = () => {
    tiles.replaceChildren(tile('emel', L.guruTanpaEmel.length, 'tiada e-mel'), tile('tanpaUnit', L.guruTanpaUnit.length, 'guru tanpa unit'),
      tile('unitKosong', L.unitTanpaGuru.length + L.unitTanpaKetua.length, 'unit tanpa ketua'), tile('murid', L.muridTanpaUnit, 'murid tanpa unit'));
    note.replaceChildren();
    if (filter === 'unitKosong') note.append(h('div', { class: 'note-box' }, [...L.unitTanpaGuru.map(id => unitName(id) + ' (tiada guru)'), ...L.unitTanpaKetua.map(id => unitName(id) + ' (tiada ketua)')].join(' · ') || 'Semua unit ada ketua.'));
    if (filter === 'murid') note.append(h('div', { class: 'note-box' }, Object.entries(L.muridTanpaUnitIkutKelas).sort().map(([k, n]) => k + ': ' + n).join(' · ') || 'Semua murid ada unit.', ' ',
      h('button', { class: 'link', onclick: () => { S.adminTab = 'murid'; $('.seg button:nth-child(3)').click(); } }, 'Buka Murid')));
    note.hidden = !note.childNodes.length;
    const t = q.value.trim().toUpperCase();
    const shown = d.guru.filter(g => (!t || g.nama.toUpperCase().includes(t) || String(g.email).toUpperCase().includes(t))
      && (filter !== 'emel' || L.guruTanpaEmel.includes(g.id)) && (filter !== 'tanpaUnit' || L.guruTanpaUnit.includes(g.id)));
    list.replaceChildren(...shown.map(g => h('button', { class: 'li rowbtn' + (g.aktif ? '' : ' dim'), onclick: () => editGuru(g) },
      h('span', { class: 'avatar initials' }, initials(title(g.nama))),
      h('span', { class: 'grow' }, h('span', { class: 't' }, title(g.nama)), h('span', { class: 's' + (g.email ? '' : ' warn-t') }, g.email || 'Tiada e-mel')),
      g.admin ? h('span', { class: 'pill n' }, 'Admin') : null, h('span', { class: 'pill n' }, g.peranan.length + ' unit'), ic('next'))));
  };
  q.addEventListener('input', draw);
  const editGuru = (g) => {
    g = g || { id: '', nama: '', email: '', aktif: true, admin: false, peranan: [] };
    const f = { nama: h('input', { class: 'input', value: title(g.nama), maxlength: '80', required: true }), email: h('input', { class: 'input', type: 'email', value: g.email, placeholder: 'nama@moe-dl.edu.my', autocomplete: 'off' }),
      aktif: h('input', { type: 'checkbox', checked: g.aktif }), admin: h('input', { type: 'checkbox', checked: g.admin }) };
    const save = h('button', { class: 'btn primary block', type: 'submit' }, ic('check'), g.id ? 'Simpan' : 'Tambah guru');
    const roles = h('div');
    const drawRoles = (gg) => {
      const unitSel = h('select', { class: 'input', 'aria-label': 'Unit' }, h('option', { value: '' }, 'Pilih unit'), JENIS.map(([k, l]) => h('optgroup', { label: l }, d.units.filter(u => u.jenis === k && !gg.peranan.some(p => p.unitId === u.id)).map(u => h('option', { value: u.id }, u.nama)))));
      const roleSel = () => h('select', { class: 'input', style: 'width:auto', 'aria-label': 'Peranan' }, PERANAN.map(r => h('option', { value: r }, r)));
      const newRole = roleSel(); newRole.value = 'Penasihat';
      const setRole = async (unitId, peranan, el) => {
        busy(el, true, '');
        try { const nd = await api('peranan', { guruId: gg.id, unitId, peranan }); Object.assign(d, nd); const ng = d.guru.find(x => x.id === gg.id); toast(peranan ? 'Peranan disimpan' : 'Dibuang daripada unit'); drawRoles(ng); }
        catch (err) { toast(err.message, true); busy(el, false); }
      };
      roles.replaceChildren(h('div', { class: 'sec-h', style: 'margin-top:16px' }, h('h2', {}, 'Unit & peranan'), h('span', { class: 'muted small' }, 'Tugasan sahaja, bukan akses tambahan')),
        h('div', { class: 'list' }, gg.peranan.map(p => { const sel = roleSel(); sel.value = p.peranan; sel.onchange = () => setRole(p.unitId, sel.value, sel);
          const x = h('button', { class: 'iconbtn', 'aria-label': 'Buang', onclick: e => setRole(p.unitId, '', e.currentTarget) }, ic('x'));
          return h('div', { class: 'li' }, unitIcon({ id: p.unitId, nama: unitName(p.unitId), jenis: (d.units.find(u => u.id === p.unitId) || {}).jenis }, 'sm'), h('div', { class: 'grow' }, h('div', { class: 't' }, unitName(p.unitId))), sel, x); }),
          h('div', { class: 'li' }, h('div', { class: 'grow' }, unitSel), newRole, h('button', { class: 'btn sm', onclick: e => unitSel.value ? setRole(unitSel.value, newRole.value, e.currentTarget) : toast('Pilih unit', true) }, ic('plus')))));
    };
    body.replaceChildren(h('div', { class: 'stack' },
      h('button', { class: 'link', style: 'justify-self:start', onclick: () => adminGuru(body) }, '← Semua guru'),
      h('form', { class: 'card stack', onsubmit: async e => {
        e.preventDefault(); busy(save, true, 'Menyimpan');
        try { const nd = await api('guruSimpan', { id: g.id, nama: f.nama.value, email: f.email.value, aktif: f.aktif.checked, admin: f.admin.checked });
          Object.assign(d, nd); toast('Rekod guru disimpan');
          const ng = g.id ? d.guru.find(x => x.id === g.id) : d.guru.find(x => x.nama.toUpperCase() === f.nama.value.trim().toUpperCase());
          if (!g.id && ng) editGuru(ng); else busy(save, false); }
        catch (err) { toast(err.message, true); busy(save, false); }
      } }, h('label', { class: 'field' }, h('span', {}, 'Nama'), f.nama), h('label', { class: 'field' }, h('span', {}, 'E-mel Google (DELIMa atau Gmail)'), f.email),
        h('label', { class: 'switch' }, f.aktif, h('span', { class: 'grow' }, 'Aktif', h('span', {}, 'Guru tidak aktif tidak boleh log masuk'))),
        h('label', { class: 'switch' }, f.admin, h('span', { class: 'grow' }, 'Admin', h('span', {}, 'Boleh luluskan laporan dan urus rekod'))), save),
      g.id ? roles : null));
    if (g.id) drawRoles(g);
  };
  const bulk = () => {
    const ta = h('textarea', { class: 'input', placeholder: 'Satu guru setiap baris:\nNama Guru, nama@moe-dl.edu.my', 'aria-label': 'Senarai e-mel' });
    const out = h('div');
    const check = h('button', { class: 'btn', type: 'button' }, 'Semak padanan');
    const run = async (apply, btn) => {
      busy(btn, true, apply ? 'Menyimpan' : 'Menyemak');
      try {
        const rows = await api('emelPukal', { teks: ta.value, apply });
        const n = rows.filter(r => r.status === 'kemas kini').length;
        const ok = { 'kemas kini': 'warn', disimpan: 'ok', sama: 'n' };
        out.replaceChildren(h('div', { class: 'list' }, rows.map(r => h('div', { class: 'li' }, h('div', { class: 'grow' }, h('div', { class: 't' }, r.nama ? title(r.nama) : r.baris), h('div', { class: 's' }, r.email || '')), h('span', { class: 'pill ' + (ok[r.status] || 'bad') }, r.status)))),
          !apply && n ? h('button', { class: 'btn primary block', style: 'margin-top:12px', onclick: e => run(true, e.currentTarget) }, ic('check'), 'Simpan ' + n + ' e-mel') : null);
        if (apply) { toast(rows.filter(r => r.status === 'disimpan').length + ' e-mel disimpan'); Object.assign(d, await api('rekod')); }
      } catch (err) { toast(err.message, true); } finally { busy(btn, false); }
    };
    check.onclick = () => run(false, check);
    body.replaceChildren(h('div', { class: 'stack' }, h('button', { class: 'link', style: 'justify-self:start', onclick: () => adminGuru(body) }, '← Semua guru'),
      h('div', { class: 'card stack' }, h('h2', {}, 'Tampal senarai e-mel'), h('p', { class: 'muted small', style: 'margin:0' }, 'Salin dari Excel atau WhatsApp. Nama dipadankan sendiri. Tiada apa disimpan sehingga anda tekan Simpan.'), ta, check), out));
  };
  draw();
  body.replaceChildren(h('div', { class: 'stack' }, tiles, note,
    h('div', { class: 'row' }, h('div', { class: 'grow' }, q), h('button', { class: 'btn sm', onclick: bulk, title: 'Tampal e-mel' }, ic('mail'), 'E-mel'), h('button', { class: 'btn sm', onclick: () => editGuru(null) }, ic('plus'), 'Guru')),
    list));
  if (focusId) { const g = d.guru.find(x => x.id === focusId); if (g) editGuru(g); }
}

/* ---------- Admin: students and unit membership ---------- */
// Student list of a new year, read from the school's own Google Sheet: check first, then apply.
async function adminImport(body) {
  const year = selectedYear(), out = h('div', { class: 'stack', 'aria-live': 'polite' });
  const line = (label, n) => h('div', { class: 'li' }, h('span', { class: 'grow' }, label), h('b', {}, raw(n)));
  const notes = (label, list, total) => list.length ? h('details', { class: 'card', open: true }, h('summary', {}, label + ' (', raw(total), ')'),
    h('ul', { class: 'small' }, list.map(x => h('li', {}, raw(x))), total > list.length ? h('li', {}, raw('… +' + (total - list.length))) : null)) : null;
  const check = h('button', { class: 'btn primary block', type: 'button' }, ic('check'), 'Semak senarai');
  check.onclick = async () => {
    busy(check, true, 'Menyemak');
    try {
      const r = await api('importMurid', { tahun: year });
      if (!out.isConnected) return;
      const go = r.bilSalah ? null : h('button', { class: 'btn primary block', type: 'button' }, ic('check'), 'Sahkan dan simpan');
      if (go) go.onclick = async () => {
        busy(go, true, 'Menyimpan'); check.disabled = true;
        try {
          const done = await api('importMurid', { tahun: year, jalankan: true, tanda: r.tanda });
          localStorage.removeItem('ko.awam'); S.awam = null; S.unitCache = {};
          toast('Senarai murid disimpan');
          if (out.isConnected) out.replaceChildren(h('p', { class: 'note-box' }, 'Siap. Senarai baharu kini digunakan dalam aplikasi.'), h('div', { class: 'list' }, line('Murid dalam senarai', done.jumlah), line('Murid baharu', done.baharu), line('Masih tanpa kelas', done.tanpaKelas)));
        } catch (err) { toast(err.message, true); busy(go, false); } finally { check.disabled = false; }
      };
      out.replaceChildren(h('div', { class: 'list' }, line('Murid dalam senarai', r.jumlah), line('Murid baharu', r.baharu), line('Kelas akan ditetapkan', r.kelas), line('Masih tanpa kelas', r.tanpaKelas), line('Unit akan berubah', r.unit), line('Murid keluar', r.keluar)),
        ...[notes('Perlu dibetulkan', r.salah, r.bilSalah), notes('Perhatian', r.amaran, r.bilAmaran),
          r.bilSalah ? h('p', { class: 'note-box' }, 'Betulkan helaian, kemudian semak sekali lagi. Belum ada apa yang disimpan.') : h('p', { class: 'muted small' }, 'Salinan sandaran dibuat dahulu. Rekod 2026 tidak diubah.'), go,
          h('a', { class: 'btn block', href: r.pautan, target: '_blank', rel: 'noopener' }, 'Buka helaian')].filter(Boolean));
    } catch (err) { if (out.isConnected) out.replaceChildren(h('p', { class: 'note-box' }, err.message)); } finally { busy(check, false); }
  };
  body.replaceChildren(h('div', { class: 'stack' }, h('button', { class: 'link', style: 'justify-self:start', onclick: () => adminMurid(body) }, '← Senarai murid'),
    h('div', { class: 'card stack' }, h('h2', {}, 'Import senarai ' + year), h('p', { class: 'muted small', style: 'margin:0' }, 'Senarai dibaca daripada helaian Google sekolah. Semak dahulu, tiada apa disimpan sehingga anda sahkan.'), check), out));
}
async function adminMurid(body) {
  const aw = await getAwam();
  let kod = sessionStorage.getItem('ko.adminKelas') || '';
  const q = h('input', { class: 'input', type: 'search', placeholder: 'Cari nama (3 huruf)', 'aria-label': 'Cari murid' });
  const sel = h('select', { class: 'input', style: 'width:auto', 'aria-label': 'Kelas' }, h('option', { value: '' }, 'Semua kelas'), (aw.kelas || []).map(k => h('option', { value: k.kod }, classCode(k.kod) + ' ' + title(k.nama))));
  sel.value = kod;
  if (sel.selectedIndex < 0) sel.value = kod = '';
  // Every class a student can be placed in, including classes that are still empty in a new year.
  const choices = () => (aw.pilihanKelas || aw.kelas || []).map(k => h('option', { value: k.kod }, k.kod + ' ' + title(k.nama)));
  const list = h('div', { class: 'list' });
  let rows = [];
  const unitOpts = () => JENIS.map(([k, l]) => h('optgroup', { label: l }, aw.units.filter(u => u.jenis === k).map(u => h('option', { value: u.id }, u.nama))));
  const load = async () => {
    kod = sel.value; sessionStorage.setItem('ko.adminKelas', kod);
    if (!kod && q.value.trim().length < 3) { list.replaceChildren(h('div', { class: 'li muted small' }, 'Pilih kelas atau taip nama.')); return; }
    list.replaceChildren(h('div', { class: 'li muted small' }, 'Memuatkan…'));
    try { rows = await api('muridCari', { kelasKod: kod, q: q.value.trim() }); draw(); } catch (err) { list.replaceChildren(h('div', { class: 'li muted small' }, err.message)); }
  };
  const draw = () => list.replaceChildren(...(rows.length ? rows.map(m => h('button', { class: 'li rowbtn' + (m.aktif ? '' : ' dim'), onclick: () => edit(m) },
    h('span', { class: 'grow' }, h('span', { class: 't' }, title(m.nama)), h('span', { class: 's' }, (/^L/.test(m.kelasKod) ? m.kelas : m.kelasKod) + ' · ••' + m.mykad4 + (m.aktif ? '' : ' · tidak aktif'))),
    h('span', { class: 'pill ' + (m.unit.length ? 'n' : 'warn') }, m.unit.length + ' unit'), ic('next'))) : [h('div', { class: 'li muted small' }, 'Tiada murid sepadan.')]));
  let t;
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(load, 350); });
  sel.addEventListener('change', load);
  const edit = (m) => {
    const kls = h('select', { class: 'input', 'aria-label': 'Kelas' }, /^L/.test(m.kelasKod) ? h('option', { value: m.kelasKod }, 'Belum ditetapkan') : null, choices());
    kls.value = m.kelasKod;
    const aktif = h('input', { type: 'checkbox', checked: m.aktif });
    const save = h('button', { class: 'btn primary', type: 'submit' }, ic('check'), 'Simpan');
    const units = h('div');
    const drawUnits = (mm) => {
      const us = h('select', { class: 'input', 'aria-label': 'Unit' }, h('option', { value: '' }, 'Tambah ke unit'), unitOpts());
      const jw = h('input', { class: 'input', placeholder: 'Jawatan', maxlength: '40', style: 'width:110px', 'aria-label': 'Jawatan' });
      const call = async (args, el) => { busy(el, true, ''); try { const nm = await api('ahli', Object.assign({ muridId: mm.id }, args)); toast(args.buang ? 'Dibuang daripada unit' : 'Ditambah ke unit'); drawUnits(nm); Object.assign(m, nm); } catch (err) { toast(err.message, true); busy(el, false); } };
      units.replaceChildren(h('div', { class: 'sec-h', style: 'margin-top:16px' }, h('h2', {}, 'Unit')),
        h('div', { class: 'list' }, mm.unit.map(u => h('div', { class: 'li' }, unitIcon(UNIT_BY_ID[u.id] || u, 'sm'), h('div', { class: 'grow' }, h('div', { class: 't' }, u.nama)),
          h('button', { class: 'iconbtn', 'aria-label': 'Buang daripada ' + u.nama, onclick: e => call({ unitId: u.id, buang: true }, e.currentTarget) }, ic('x')))),
          h('div', { class: 'li' }, h('div', { class: 'grow' }, us), jw, h('button', { class: 'btn sm', 'aria-label': 'Tambah', onclick: e => us.value ? call({ unitId: us.value, jawatan: jw.value }, e.currentTarget) : toast('Pilih unit', true) }, ic('plus')))));
    };
    body.replaceChildren(h('div', { class: 'stack' }, h('button', { class: 'link', style: 'justify-self:start', onclick: () => adminMurid(body) }, '← Senarai murid'),
      h('form', { class: 'card stack', onsubmit: async e => {
        e.preventDefault(); busy(save, true, 'Menyimpan');
        try { Object.assign(m, await api('muridSimpan', { id: m.id, kelasKod: kls.value, aktif: aktif.checked })); toast('Rekod murid disimpan'); localStorage.removeItem('ko.awam'); }
        catch (err) { toast(err.message, true); } finally { busy(save, false); }
      } }, h('div', {}, h('h2', {}, title(m.nama)), h('div', { class: 'muted small' }, m.id + ' · MyKad ••' + m.mykad4)),
        h('label', { class: 'field' }, h('span', {}, 'Kelas'), kls),
        h('label', { class: 'switch' }, aktif, h('span', { class: 'grow' }, 'Aktif', h('span', {}, 'Murid tidak aktif tidak dikira dan tidak boleh semak'))), save),
      units));
    drawUnits(m);
  };
  const add = () => {
    const f = { nama: h('input', { class: 'input', maxlength: '100', required: true }), mykad: h('input', { class: 'input mykad', inputmode: 'numeric', maxlength: '14', placeholder: '000000-00-0000', autocomplete: 'off', required: true }),
      kelas: h('select', { class: 'input' }, choices()) };
    if (kod && !/^L/.test(kod)) f.kelas.value = kod;
    f.mykad.addEventListener('input', () => { const v = f.mykad.value.replace(/\D/g, '').slice(0, 12); f.mykad.value = [v.slice(0, 6), v.slice(6, 8), v.slice(8)].filter(Boolean).join('-'); });
    const go = h('button', { class: 'btn primary block', type: 'submit' }, ic('plus'), 'Tambah murid');
    body.replaceChildren(h('div', { class: 'stack' }, h('button', { class: 'link', style: 'justify-self:start', onclick: () => adminMurid(body) }, '← Senarai murid'),
      h('form', { class: 'card stack', onsubmit: async e => {
        e.preventDefault(); busy(go, true, 'Menyimpan');
        try { const m = await api('muridTambah', { nama: f.nama.value, mykad: f.mykad.value, kelasKod: f.kelas.value }); f.mykad.value = ''; toast('Murid ditambah'); localStorage.removeItem('ko.awam'); edit(m); }
        catch (err) { toast(err.message, true); busy(go, false); }
      } }, h('h2', {}, 'Murid baharu'), h('label', { class: 'field' }, h('span', {}, 'Nama penuh'), f.nama), h('label', { class: 'field' }, h('span', {}, 'MyKad'), f.mykad),
        h('label', { class: 'field' }, h('span', {}, 'Kelas'), f.kelas), h('p', { class: 'muted small', style: 'margin:0' }, 'MyKad disimpan sebagai kod rahsia dan 4 digit akhir sahaja.'), go)));
  };
  body.replaceChildren(h('div', { class: 'stack' }, h('div', { class: 'row' }, sel, h('div', { class: 'grow' }, q), aw.bawaan ? null : h('button', { class: 'btn sm', onclick: add }, ic('plus'), 'Murid')),
    aw.bawaan ? h('p', { class: 'note-box' }, 'Tahun ini masih menggunakan senarai 2026. Perubahan di sini juga mengubah rekod 2026. Murid Tingkatan 1 baharu ditambah kemudian.') : null,
    aw.import ? h('button', { class: 'btn block', type: 'button', onclick: () => adminImport(body) }, ic('murid'), 'Import senarai ' + aw.tahun) : null, list));
  load();
}

/* ---------- start ---------- */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.install = e; drawChrome(); });
window.addEventListener('hashchange', route);
(async function start() {
  applyTheme();
  setLang(LANG);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); drawChrome(); });
  loadSession();
  drafPurge();
  try { S.cfg = await fetch('config.json', { cache: 'no-store' }).then(r => r.json()); } catch (e) { S.cfg = { api: '' }; }
  try { const a = await fetch('art/manifest.json', { cache: 'no-store' }).then(r => r.json()); Object.entries(a.files || {}).forEach(([k, v]) => { S.art[k] = 'art/' + v; }); } catch (e) { /* no art yet */ }
  route();
  if (location.hash.replace(/^#\/?/, '') !== '') getAwam().catch(() => {});
  if ('serviceWorker' in navigator && !S.cfg.dev) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
