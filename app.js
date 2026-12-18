'use strict';
/* KoSEMKA v2 · one small script, no framework. Screens: Utama, Murid, Guru (unit, laporan), Admin. */

const VER = '2.0.0';
const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');
const S = { cfg: null, art: {}, awam: null, sess: null, gis: false, install: null, unitTab: 'hadir', adminTab: 'semak' };

/* ---------- tiny helpers ---------- */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}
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
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'
};
function ic(name) {
  const s = h('span', { class: 'ic', 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  s.firstChild.setAttribute('class', 'i');
  return s.firstChild;
}
let toastT;
function toast(msg, bad) {
  const t = $('#toast');
  t.textContent = msg; t.className = 'toast on' + (bad ? ' bad' : '');
  clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'toast' + (bad ? ' bad' : ''); }, 3200);
}
const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
function dmy(iso) { const [y, m, d] = String(iso).split('-'); return { d: +d, m: BULAN[+m - 1] || '', y }; }
function fmtDate(iso) { const x = dmy(iso); return x.d + ' ' + x.m + ' ' + x.y; }
function todayISO() { const d = new Date(Date.now() + 8 * 3600e3); return d.toISOString().slice(0, 10); }
function title(s) { return String(s || '').toLowerCase().replace(/(^|[\s(/'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()); }
function shortName(n) { return String(n).replace(/\s*\(.*?\)/, '').replace(/^(Kelab|Persatuan|Kor) /, ''); }
function initials(n) { const w = shortName(n).split(/[\s&]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); }
function busy(btn, on, label) {
  if (!btn) return;
  if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.replaceChildren(h('span', { class: 'spin' }), label || 'Sebentar'); }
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
    const r = await fetch(S.cfg.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args: args || {}, s: S.sess && S.sess.s }), redirect: 'follow' });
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
  S.sess = null; localStorage.removeItem('ko.sess');
  if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect();
  if (!quiet) { toast('Anda telah log keluar'); location.hash = '#/guru'; }
  drawChrome();
}

/* ---------- chrome: top actions and tabs ---------- */
function drawChrome() {
  const route = (location.hash.replace(/^#\/?/, '').split('/')[0]) || '';
  const p = S.sess && S.sess.profil;
  const tabs = [['', 'home', 'Utama'], ['murid', 'murid', 'Murid'], ['guru', 'guru', p ? 'Guru' : 'Guru']];
  if (p && p.admin) tabs.push(['admin', 'admin', 'Admin']);
  const cur = route === 'u' || route === 'lapor' ? 'guru' : route;
  $('#tabs').replaceChildren(...tabs.map(([r, icon, label]) => {
    const a = h('a', { href: '#/' + r, 'aria-current': cur === r ? 'page' : null }, ic(icon), label);
    if (r === 'admin' && S.pending) a.append(h('span', { class: 'badge' }, S.pending));
    return a;
  }));
  const acts = $('#topActions');
  acts.replaceChildren();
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
const ROUTES = { '': home, murid: murid, guru: guru, u: unitPage, lapor: lapor, admin: admin };
async function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const fn = ROUTES[parts[0]] || home;
  drawChrome();
  view.replaceChildren();
  view.className = 'view-in';
  void view.offsetWidth;
  try { await fn(...parts.slice(1)); } catch (e) { view.replaceChildren(h('div', { class: 'note-box' }, e.message)); }
  if (document.activeElement && document.activeElement !== document.body && !view.contains(document.activeElement)) view.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

/* ---------- public data ---------- */
// Show the last copy at once, then refresh in the background (at most every 30 s) and redraw Utama if it changed.
let awamAt = 0;
async function getAwam(fresh) {
  const cached = S.awam || JSON.parse(localStorage.getItem('ko.awam') || 'null');
  if (cached && !S.awam) { S.awam = cached; indexUnits(cached.units); }
  if (cached && !fresh && Date.now() - awamAt < 30e3) return cached;
  awamAt = Date.now();
  const load = api('awam').then(d => {
    const changed = JSON.stringify(d) !== JSON.stringify(S.awam);
    S.awam = d; localStorage.setItem('ko.awam', JSON.stringify(d)); indexUnits(d.units);
    if (cached && changed && location.hash.replace(/^#\/?/, '') === '') route();
    return d;
  });
  if (cached && !fresh) { load.catch(() => {}); return cached; }
  return load;
}
function indexUnits(list) { UNIT_BY_ID = {}; (list || []).forEach(u => { UNIT_BY_ID[u.id] = u; }); }

/* ---------- Utama ---------- */
const JENIS = [['sukan', 'Sukan'], ['kelab', 'Kelab'], ['beruniform', 'Beruniform'], ['rumah', 'Rumah']];
async function home() {
  view.append(h('div', { class: 'muted small' }, 'Memuatkan…'));
  const d = await getAwam();
  const total = Math.max(1, d.murid);
  const hero = h('section', { class: 'hero' + (S.art.hero ? '' : ' noart'), style: S.art.hero ? `background-image:url("${S.art.hero}")` : '' },
    h('h1', { class: 'sr' }, 'Kokurikulum SMK Katholik'),
    h('div', { class: 'k' },
      h('div', {}, h('b', {}, d.murid), h('span', {}, 'murid')),
      h('div', {}, h('b', {}, d.unit), h('span', {}, 'unit')),
      h('div', {}, h('b', {}, d.aktiviti), h('span', {}, 'aktiviti'))),
    h('div', { class: 'gradebar', role: 'img', 'aria-label': `Gred PAJSK: A ${d.gred.A}, B ${d.gred.B}, C ${d.gred.C}` },
      ['A', 'B', 'C', 'D', 'E'].filter(g => d.gred[g]).map((g, i) => h('i', { style: `width:${100 * d.gred[g] / total}%;background:${['#e3a82f', '#f3d58d', '#fff3', '#fff2', '#fff1'][i]}` }))),
    h('div', { class: 'gradelab' }, ['A', 'B', 'C'].filter(g => d.gred[g]).map(g => h('span', {}, 'Gred ' + g + ' · ' + d.gred[g]))));
  const act = (href, key, label, sub, icon) => h('a', { class: 'act' + (S.art[key] ? ' has-art' : ''), href, style: S.art[key] ? `background-image:url("${S.art[key]}")` : '' },
    h('span', { class: 'glyph' }, ic(icon)), h('b', {}, label), h('span', {}, sub));
  const acts = h('div', { class: 'acts' },
    act('#/murid', 'murid', 'Murid', 'Semak PAJSK & unit', 'murid'),
    act('#/guru', 'guru', 'Guru', 'Kehadiran & laporan', 'guru'));

  let jenis = sessionStorage.getItem('ko.jenis') || 'sukan';
  const grid = h('div', { class: 'units' });
  const chips = h('div', { class: 'chips fit', role: 'toolbar', 'aria-label': 'Jenis unit' });
  const drawUnits = () => {
    chips.replaceChildren(...JENIS.map(([k, label]) => h('button', { class: 'chip', 'aria-pressed': String(k === jenis), onclick: () => { jenis = k; sessionStorage.setItem('ko.jenis', k); drawUnits(); } },
      label, h('span', { class: 'n' }, d.units.filter(u => u.jenis === k).length))));
    grid.replaceChildren(...d.units.filter(u => u.jenis === jenis).map(u => h('div', { class: 'unit', title: u.nama },
      unitIcon(u), h('span', { class: 'nm' }, shortName(u.nama)), h('span', { class: 'ct' }, u.jenis === 'rumah' && !u.ahli ? 'Rumah sukan' : u.ahli + ' ahli'))));
  };
  drawUnits();

  const gal = d.galeri.length
    ? h('div', { class: 'gallery' }, d.galeri.map(g => h('figure', { class: 'shot', style: 'margin:0' },
        h('div', { class: 'ph', role: 'img', 'aria-label': g.tajuk, style: `background-image:url("${g.gambar}")` }),
        h('figcaption', { class: 'cap' }, unitIcon({ id: g.unitId }, 'sm'), h('div', { style: 'min-width:0' }, h('b', {}, g.tajuk), h('span', {}, fmtDate(g.tarikh) + (g.peserta ? ' · ' + g.peserta + ' peserta' : '')))))))
    : emptyBox('Gambar aktiviti yang diluluskan akan muncul di sini.');

  const kal = d.kalendar.length
    ? h('div', { class: 'list' }, d.kalendar.slice(0, 4).map(k => { const x = dmy(k.tarikh); return h('div', { class: 'li' },
        h('div', { class: 'date' }, h('b', {}, x.d), h('span', {}, x.m)),
        h('div', { class: 'grow' }, h('div', { class: 't' }, k.tajuk), h('div', { class: 's' }, [k.tempat, UNIT_BY_ID[k.unitId] && UNIT_BY_ID[k.unitId].nama].filter(Boolean).join(' · ')))); }))
    : null;

  view.replaceChildren(hero, acts,
    h('section', { class: 'sec' }, h('div', { class: 'sec-h' }, h('h2', {}, 'Unit')), chips, grid),
    h('section', { class: 'sec' }, h('div', { class: 'sec-h' }, h('h2', {}, 'Galeri')), gal),
    kal && h('section', { class: 'sec' }, h('div', { class: 'sec-h' }, h('h2', {}, 'Akan datang')), kal));
}
function emptyBox(text) {
  return h('div', { class: 'empty' }, S.art.kosong ? h('img', { src: S.art.kosong, alt: '' }) : ic('image'), h('span', {}, text));
}

/* ---------- Murid ---------- */
async function murid() {
  const d = await getAwam();
  let kod = sessionStorage.getItem('ko.kelas') || '';
  const forms = {};
  (d.kelas || []).forEach(k => { (forms[k.tingkatan] = forms[k.tingkatan] || []).push(k); });
  const grid = h('div', { class: 'classgrid', role: 'group', 'aria-label': 'Pilih kelas' });
  const drawGrid = () => grid.replaceChildren(...Object.keys(forms).sort().map(t => h('div', { class: 'classrow' }, h('b', {}, 'T' + t),
    forms[t].map(k => h('button', { type: 'button', class: 'kls', 'aria-pressed': String(k.kod === kod), onclick: () => { kod = k.kod; sessionStorage.setItem('ko.kelas', kod); drawGrid(); input.focus(); } },
      h('b', {}, k.kod), h('span', {}, k.nama.toLowerCase()))))));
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
    try { const m = await api('murid', { mykad, kelasKod: kod }); input.value = ''; form.hidden = true; out.replaceChildren(studentCard(m, () => { out.replaceChildren(); form.hidden = false; input.focus(); })); }
    catch (err) { toast(err.message, true); }
    finally { busy(btn, false); }
  } },
    h('div', { class: 'row' }, S.art.murid ? h('img', { src: S.art.murid, alt: '', style: 'width:56px;height:56px;object-fit:contain' }) : h('span', { class: 'uicon t-kelab' }, ic('murid')),
      h('div', { class: 'grow' }, h('h1', {}, 'Semak rekod murid'), h('div', { class: 'muted small' }, 'Pilih kelas, masukkan MyKad'))),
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
      h('div', { class: 'scores' }, sc.map(([l, v, max]) => h('div', { class: 'score' }, h('span', {}, l, h('b', {}, v === '' || v == null ? '–' : Number(v).toFixed(0) + (max === 10 ? '/10' : ''))),
        h('div', { class: 'bar' }, h('i', { style: `width:${Math.max(0, Math.min(100, 100 * (Number(v) || 0) / max))}%` })))))),
    h('div', { class: 'list' }, m.unit.map(u => {
      const p = u.sesi ? Math.round(100 * u.hadir / u.sesi) : 0;
      return h('div', { class: 'li' }, unitIcon(u, 'sm'), h('div', { class: 'grow' }, h('div', { class: 't' }, u.nama), h('div', { class: 's' }, u.jawatan || title(u.jenis))),
        u.sesi ? h('div', { class: 'ring', style: '--p:' + p, title: 'Hadir ' + u.hadir + ' daripada ' + u.sesi }, h('b', {}, u.hadir + '/' + u.sesi)) : h('span', { class: 'pill n' }, 'Tiada sesi'));
    })),
    m.aktiviti.length ? h('div', { class: 'list' }, m.aktiviti.map(a => { const x = dmy(a.tarikh); return h('div', { class: 'li' },
      h('div', { class: 'date' }, h('b', {}, x.d), h('span', {}, x.m)), h('div', { class: 'grow' }, h('div', { class: 't' }, a.tajuk), h('div', { class: 's' }, (UNIT_BY_ID[a.unitId] || {}).nama || a.unitId))); })) : null,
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
  box.append(head);
  const tiles = (list) => h('div', { class: 'myunits' }, list.map(u => h('a', { class: 'myunit', href: '#/u/' + u.id }, unitIcon(u, 'sm'),
    h('div', { class: 'grow' }, h('b', {}, shortName(u.nama)), h('span', {}, u.peranan === 'ADMIN' ? u.jenis : u.peranan)))));
  if (p.admin) {
    box.append(h('a', { class: 'card row', href: '#/admin', style: 'text-decoration:none' }, h('span', { class: 'uicon sm t-kelab' }, ic('admin')),
      h('div', { class: 'grow' }, h('b', {}, 'Panel admin'), h('div', { class: 'muted small' }, 'Semak laporan, statistik, tanya AI')), h('span', { class: 'pill warn', id: 'pendPill', hidden: true })));
    JENIS.forEach(([k, label]) => { const l = p.unit.filter(u => u.jenis === k); if (l.length) box.append(h('section', {}, h('div', { class: 'sec-h' }, h('h2', {}, label)), tiles(l))); });
  } else {
    box.append(h('section', {}, h('div', { class: 'sec-h' }, h('h2', {}, 'Unit saya')), p.unit.length ? tiles(p.unit) : h('div', { class: 'note-box' }, 'Tiada unit didaftarkan untuk anda. Hubungi admin.')));
  }
  api('saya').then(me => {
    saveSession({ s: S.sess.s, profil: Object.assign({}, me, { gambar: p.gambar }) });
    S.pending = p.admin ? me.menunggu : 0; drawChrome();
    const pill = $('#pendPill'); if (pill && me.menunggu) { pill.hidden = false; pill.textContent = me.menunggu + ' menunggu'; }
  }).catch(() => {});
}
function signInView() {
  const holder = h('div', { id: 'gbtn' });
  const card = h('div', { class: 'card signin' },
    S.art.guru ? h('img', { class: 'art', src: S.art.guru, alt: '' }) : h('div', { class: 'glyph' }, ic('guru')),
    h('h1', {}, 'Log masuk guru'), h('p', { class: 'muted small', style: 'margin:4px 0 0' }, 'Guna akaun Google (DELIMa atau Gmail) yang didaftarkan admin'), holder);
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
      google.accounts.id.renderButton(holder, { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: 'ms', width: 260 });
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
  let tarikh = sessionStorage.getItem('ko.tarikh') || todayISO();
  view.append(h('div', { class: 'muted small' }, 'Memuatkan…'));
  const d = await api('unit', { unitId: id, tarikh });
  const u = d.unit;
  const present = new Set(d.hadir || []);
  const fresh = d.hadir === null;
  const head = h('div', { class: 'uhead' }, h('a', { class: 'iconbtn', href: '#/guru', 'aria-label': 'Kembali' }, ic('back')), unitIcon(u),
    h('div', { class: 'grow' }, h('h1', { style: 'font-size:19px' }, u.nama), h('div', { class: 'muted small' }, d.ahli.length + ' ahli · ' + d.sesi.length + ' sesi direkod')));
  const seg = h('div', { class: 'seg', role: 'tablist' });
  const body = h('div');
  const draw = () => {
    seg.replaceChildren(...[['hadir', 'Kehadiran'], ['lapor', 'Laporan']].map(([k, l]) => h('button', { role: 'tab', 'aria-selected': String(S.unitTab === k), onclick: () => { S.unitTab = k; draw(); } }, l)));
    body.replaceChildren(S.unitTab === 'hadir' ? attendance() : reports());
  };
  const attendance = () => {
    const count = h('span', { class: 'big' });
    const upd = () => { count.textContent = present.size + '/' + d.ahli.length; };
    upd();
    const date = h('input', { class: 'input', type: 'date', value: d.tarikh, max: todayISO(), 'aria-label': 'Tarikh sesi', style: 'width:auto' });
    date.addEventListener('change', () => { if (date.value) { sessionStorage.setItem('ko.tarikh', date.value); route(); } });
    const rows = d.ahli.map(a => {
      const b = h('button', { class: 'who', role: 'checkbox', 'aria-checked': String(present.has(a.id)), type: 'button', onclick: () => {
        present.has(a.id) ? present.delete(a.id) : present.add(a.id); b.setAttribute('aria-checked', String(present.has(a.id))); upd();
      } }, h('span', { class: 'tick' }, ic('check')), h('span', { class: 'grow' }, h('div', { class: 't' }, String(a.nama).toLowerCase()), h('div', { class: 's' }, a.kelas.toLowerCase() + (a.jawatan ? ' · ' + a.jawatan : ''))));
      return b;
    });
    const save = h('button', { class: 'btn primary block' }, ic('check'), fresh ? 'Simpan kehadiran' : 'Kemas kini kehadiran');
    save.addEventListener('click', async () => {
      busy(save, true, 'Menyimpan');
      try { const r = await api('hadir', { unitId: id, tarikh: date.value, hadir: [...present] }); toast('Disimpan: ' + r.hadir + '/' + r.jumlah + ' hadir'); }
      catch (e) { toast(e.message, true); } finally { busy(save, false); }
    });
    return h('div', {},
      h('div', { class: 'att-sum' }, h('div', { class: 'grow', style: 'flex:1' }, count, h('div', { class: 'muted small' }, fresh ? 'Belum direkod' : 'Sudah direkod')), date),
      h('div', { class: 'row', style: 'margin-bottom:8px' },
        h('button', { class: 'btn sm', onclick: () => { d.ahli.forEach(a => present.add(a.id)); rows.forEach(r => r.setAttribute('aria-checked', 'true')); upd(); } }, 'Semua hadir'),
        h('button', { class: 'btn sm ghost', onclick: () => { present.clear(); rows.forEach(r => r.setAttribute('aria-checked', 'false')); upd(); } }, 'Kosongkan')),
      h('div', { class: 'list' }, rows),
      h('div', { class: 'sticky-save' }, save));
  };
  const reports = () => h('div', { class: 'stack', style: 'margin-top:12px' },
    h('a', { class: 'btn gold block', href: '#/lapor/' + id }, ic('plus'), 'Laporan aktiviti baharu'),
    d.aktiviti.length ? h('div', { class: 'list' }, d.aktiviti.map(a => { const x = dmy(a.tarikh); return h('div', { class: 'li' },
      h('div', { class: 'date' }, h('b', {}, x.d), h('span', {}, x.m)),
      h('div', { class: 'grow' }, h('div', { class: 't' }, a.tajuk), h('div', { class: 's' }, [a.peserta ? a.peserta + ' peserta' : '', a.gambar ? a.gambar + ' gambar' : '', a.sebab ? 'Pembetulan: ' + a.sebab : ''].filter(Boolean).join(' · '))),
      statusPill(a.status)); })) : emptyBox('Belum ada laporan untuk unit ini.'));
  view.replaceChildren(head, seg, body);
  draw();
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
async function lapor(id) {
  if (!S.sess) { location.hash = '#/guru'; return; }
  const u = (S.sess.profil.unit || []).find(x => x.id === id) || { id, nama: id };
  const pics = [];
  const f = {
    tajuk: h('input', { class: 'input', required: true, maxlength: '100', placeholder: 'Contoh: Latihan mingguan' }),
    tarikh: h('input', { class: 'input', type: 'date', value: todayISO(), max: todayISO(), required: true }),
    peserta: h('input', { class: 'input', type: 'number', inputmode: 'numeric', min: '0', max: '500', placeholder: '0' }),
    catatan: h('textarea', { class: 'input', maxlength: '1200', placeholder: 'Apa yang berlaku? Tulis ringkas, AI boleh kemaskan.' }),
    awam: h('input', { type: 'checkbox' })
  };
  const photos = h('div', { class: 'photos' });
  const drawPhotos = () => photos.replaceChildren(...[0, 1, 2].map(i => pics[i]
    ? h('div', { class: 'photo filled', style: `background-image:url("${pics[i]}")` }, h('button', { type: 'button', class: 'x', 'aria-label': 'Buang gambar', onclick: () => { pics.splice(i, 1); drawPhotos(); } }, ic('x')))
    : i === pics.length ? h('label', { class: 'photo' }, ic('camera'), h('span', { class: 'sr' }, 'Tambah gambar'),
        h('input', { type: 'file', accept: 'image/*', onchange: async e => { const file = e.target.files[0]; if (!file) return; try { pics.push(await compress(file)); drawPhotos(); } catch (err) { toast('Gambar tidak dapat dibaca', true); } } }))
      : h('div', { class: 'photo', style: 'opacity:.4' })));
  drawPhotos();
  const aiBtn = h('button', { type: 'button', class: 'btn sm ghost ai' }, ic('spark'), 'Kemaskan dengan AI');
  aiBtn.addEventListener('click', async () => {
    if (!f.tajuk.value.trim()) return toast('Tulis tajuk dahulu', true);
    busy(aiBtn, true, 'AI sedang menulis');
    try {
      const r = await api('draf', { unitId: id, tajuk: f.tajuk.value, tarikh: f.tarikh.value, peserta: f.peserta.value, catatan: f.catatan.value });
      f.catatan.value = [['Objektif', r.objektif], ['Aktiviti', r.aktiviti], ['Hasil', r.hasil], ['Cadangan', r.cadangan]].filter(x => x[1]).map(x => x[0] + ': ' + x[1]).join('\n');
      toast('Draf siap. Semak sebelum hantar.');
    } catch (e) { toast(e.message, true); } finally { busy(aiBtn, false); }
  });
  const send = h('button', { class: 'btn primary block', type: 'submit' }, ic('send'), 'Hantar laporan');
  const form = h('form', { class: 'stack', onsubmit: async e => {
    e.preventDefault();
    busy(send, true, pics.length ? 'Memuat naik gambar' : 'Menghantar');
    try {
      const r = await api('hantar', { unitId: id, tajuk: f.tajuk.value, tarikh: f.tarikh.value, peserta: f.peserta.value, catatan: f.catatan.value, awam: f.awam.checked, gambar: pics });
      toast(r.status === 'LULUS' ? 'Laporan disimpan' : 'Dihantar untuk semakan admin');
      S.unitTab = 'lapor'; location.hash = '#/u/' + id;
    } catch (err) { toast(err.message, true); busy(send, false); }
  } },
    h('div', { class: 'uhead' }, h('a', { class: 'iconbtn', href: '#/u/' + id, 'aria-label': 'Kembali' }, ic('back')), unitIcon(u, 'sm'),
      h('div', { class: 'grow' }, h('h1', { style: 'font-size:19px' }, 'Laporan aktiviti'), h('div', { class: 'muted small' }, u.nama))),
    photos,
    h('label', { class: 'field' }, h('span', {}, 'Tajuk'), f.tajuk),
    h('div', { class: 'row' }, h('label', { class: 'field grow' }, h('span', {}, 'Tarikh'), f.tarikh), h('label', { class: 'field', style: 'width:112px' }, h('span', {}, 'Peserta'), f.peserta)),
    h('label', { class: 'field' }, h('span', { style: 'display:flex;justify-content:space-between;align-items:center' }, 'Catatan', aiBtn), f.catatan),
    h('label', { class: 'switch' }, f.awam, h('span', { class: 'grow' }, 'Papar gambar kepada umum', h('span', {}, 'Hanya selepas diluluskan admin. Pastikan ibu bapa bersetuju.'))),
    send);
  view.append(form);
  if (S.cfg.ai === undefined) api('config').then(c => { S.cfg.ai = c.ai; aiBtn.hidden = !c.ai; }).catch(() => {});
  else aiBtn.hidden = !S.cfg.ai;
}

/* ---------- Admin ---------- */
async function admin() {
  if (!S.sess) { location.hash = '#/guru'; return; }
  if (!S.sess.profil.admin) { view.append(h('div', { class: 'note-box' }, 'Untuk admin sahaja.')); return; }
  const seg = h('div', { class: 'seg', role: 'tablist' });
  const body = h('div', { style: 'margin-top:12px' });
  const draw = () => {
    seg.replaceChildren(...[['semak', 'Semakan'], ['unit', 'Unit'], ['ai', 'Tanya AI']].map(([k, l]) => h('button', { role: 'tab', 'aria-selected': String(S.adminTab === k), onclick: () => { S.adminTab = k; draw(); } }, l)));
    body.replaceChildren(h('div', { class: 'muted small' }, 'Memuatkan…'));
    ({ semak: adminReview, unit: adminUnits, ai: adminAsk })[S.adminTab](body);
  };
  view.append(h('h1', { style: 'margin-bottom:12px' }, 'Panel admin'), seg, body);
  draw();
}
async function adminReview(body) {
  const list = await api('semakan');
  S.pending = list.length; drawChrome();
  if (!list.length) { body.replaceChildren(emptyBox('Tiada laporan menunggu. Semua sudah disemak.')); return; }
  body.replaceChildren(h('div', { class: 'stack' }, list.map(a => reviewCard(a, body))));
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
    h('div', { class: 'muted small' }, [a.guru, a.peserta ? a.peserta + ' peserta' : '', a.awam === 'YA' ? 'awam' : 'dalaman'].filter(Boolean).join(' · ')),
    a.catatan ? h('div', { class: 'note' }, a.catatan) : null,
    a.gambar ? h('button', { class: 'link', onclick: async e => { const b = e.currentTarget; b.textContent = 'Memuatkan…'; try { const ps = await api('gambar', { id: a.id }); thumbs.replaceChildren(...ps.map(src => h('img', { src, alt: '' }))); b.remove(); } catch (err) { b.textContent = 'Cuba lagi'; toast(err.message, true); } } }, 'Lihat ' + a.gambar + ' gambar') : null,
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
  body.replaceChildren(h('div', { class: 'stack' },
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
    try { const r = await api('tanya', { soalan: q.value }); ans.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'ai small', style: 'margin-bottom:6px' }, ic('spark'), 'Jawapan AI'), h('div', { class: 'answer' }, r.jawapan))); }
    catch (e) { ans.replaceChildren(h('div', { class: 'note-box' }, e.message)); } finally { busy(btn, false); }
  };
  body.replaceChildren(h('div', { class: 'stack' },
    h('form', { class: 'row', onsubmit: e => { e.preventDefault(); ask(); } }, h('div', { class: 'grow' }, q), btn),
    h('div', { class: 'chips' }, ['Unit mana senyap 30 hari?', 'Ringkaskan gred PAJSK ikut tingkatan', 'Unit mana kehadiran paling rendah?'].map(t => h('button', { class: 'chip', onclick: () => ask(t) }, t))),
    ans,
    h('p', { class: 'muted small', style: 'margin:0' }, 'AI hanya melihat angka ringkasan. Nama dan MyKad murid tidak dihantar.')));
}

/* ---------- start ---------- */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.install = e; drawChrome(); });
window.addEventListener('hashchange', route);
(async function start() {
  loadSession();
  try { S.cfg = await fetch('config.json', { cache: 'no-store' }).then(r => r.json()); } catch (e) { S.cfg = { api: '' }; }
  try { const a = await fetch('art/manifest.json', { cache: 'no-store' }).then(r => r.json()); Object.entries(a.files || {}).forEach(([k, v]) => { S.art[k] = 'art/' + v; }); } catch (e) { /* no art yet */ }
  route();
  if (location.hash.replace(/^#\/?/, '') !== '') getAwam().catch(() => {});
  if ('serviceWorker' in navigator && !S.cfg.dev) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
