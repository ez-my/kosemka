/* Printable, staff-only record for Penglibatan & Pencapaian. */
async function wakilOpr(rid, from) {
  if (!S.sess) return signInView();
  const session = S.sess.s;
  const loading = h('p', { class: 'muted small', role: 'status' }, 'Memuatkan OPR…');
  view.append(loading);
  const back = from === 'arkib' ? '#/wakil/arkib' : ['admin', 'semakan'].includes(from) ? '#/admin' : '#/wakil';
  let r;
  try {
    r = await api('wakilOpr', { id: rid });
    if (!r || r.status !== 'LULUS') throw new Error('OPR hanya tersedia selepas laporan disahkan.');
  } catch (e) {
    if (loading.isConnected && S.sess?.s === session) {
      loading.replaceWith(h('div', { class:'stack' },
        h('a', { class:'link', href:back }, '← Kembali'),
        h('div', { class:'note-box' }, raw(e.message || 'OPR tidak dapat dibuka.'))));
    }
    return;
  }
  if (!loading.isConnected || S.sess?.s !== session) return;
  const fallback = '—';
  const ref = 'OPR-' + String(r.id || rid);
  const pupils = Array.isArray(r.murid) ? r.murid : [];
  const escorts = Array.isArray(r.pengiring) ? r.pengiring : [];
  const appendix = pupils.length > 8 || escorts.length > 4 ||
    pupils.reduce((n, item) => n + String(item.nama || '').length, 0) > 240 ||
    escorts.reduce((n, name) => n + String(name || '').length, 0) > 160;
  const pupilList = () => h('ol', { class:'wakil-opr-pupil-list' },
    pupils.map(p => h('li', {}, raw(p.nama || fallback), p.kelas ? h('small', {}, raw(p.kelas)) : null)));
  const escortList = () => h('ul', { class:'wakil-opr-escort-list' },
    escorts.map(name => h('li', {}, raw(name))));
  const photos = (Array.isArray(r.gambar) ? r.gambar : [])
    .filter(src => typeof src === 'string' && /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(src))
    .slice(0, 4).map((src, i) =>
      h('figure', {}, h('img', { src, alt: 'Gambar Aktiviti ' + (i + 1), loading: 'eager' })));
  const metadata = [
    ['Tarikh', r.tarikh ? fmtDate(r.tarikh) : fallback],
    ['Peringkat', r.peringkat || fallback],
    ['Anjuran', r.anjuran || fallback],
    ['Murid terlibat', String(pupils.length)]
  ];
  const paragraph = (heading, value) =>
    h('section', { class:'wakil-opr-notes' }, h('h2', {}, heading), h('p', {}, raw(value || fallback)));
  const paper = h('article', { class:'opr wakil-opr' },
    h('header', { class:'opr-brand' },
      h('img', { class:'opr-crest', src:'icons/school-crest.svg', alt:'Lencana SMK Katholik' }),
      h('div', { class:'opr-brand-name' }, h('b', {}, 'SMK Katholik'), h('small', {}, 'Unit Kokurikulum')),
      h('div', { class:'opr-ref' }, h('small', {}, 'Rujukan laporan'), h('b', {}, raw(ref)))),
    h('div', { class:'opr-title' }, h('p', {}, 'Laporan Satu Halaman · Penglibatan & Pencapaian'),
      h('h1', {}, raw(r.tajuk)), h('span', { class:'opr-state' }, 'Laporan disahkan')),
    h('div', { class:'opr-grid' },
      h('aside', { class:'opr-rail' }, h('h2', {}, 'Butiran program'),
        h('dl', {}, metadata.map(([key, value]) => h('div', {}, h('dt', {}, key), h('dd', {}, raw(value)))))),
      h('div', { class:'opr-main' },
        h('section', { class:'opr-evidence' }, h('h2', {}, 'Gambar Aktiviti'),
          photos.length ? h('div', { class:'pics n' + photos.length }, photos) :
            h('p', { class:'wakil-opr-empty' }, 'Tiada gambar dilampirkan.')),
        h('div', { class:'opr-copy' },
          paragraph('Ringkasan Aktiviti / Program / Pertandingan', r.ringkasan),
          paragraph('Pencapaian', r.pencapaian)),
        appendix ? h('p', { class:'wakil-opr-people-ref' }, 'Senarai guru pengiring dan murid terlibat disertakan dalam lampiran.') :
          h('div', { class:'wakil-opr-people' },
            h('section', {}, h('h2', {}, 'Guru Pengiring'), escorts.length ? escortList() : h('p', {}, fallback)),
            h('section', {}, h('h2', {}, 'Senarai Murid Terlibat'), pupils.length ? pupilList() : h('p', {}, fallback))))),
    h('footer', { class:'wakil-opr-foot' },
      h('div', {}, h('small', {}, 'Disediakan oleh'), h('b', {}, 'Guru Pengiring')),
      h('div', {}, h('small', {}, 'Disahkan oleh'), h('b', {}, 'Penolong Kanan Kokurikulum'))),
    appendix ? h('section', { class:'wakil-opr-appendix' },
      h('header', {}, h('h2', {}, 'Lampiran · Guru dan Murid Terlibat'), h('p', {}, raw(ref + ' · ' + r.tajuk))),
      h('section', {}, h('h2', {}, 'Guru Pengiring'), escorts.length ? escortList() : h('p', {}, fallback)),
      h('section', {}, h('h2', {}, 'Senarai Murid Terlibat'), pupils.length ? pupilList() : h('p', {}, fallback))) : null);
  const printButton = h('button', { class:'btn primary sm', type:'button', onclick: async () => {
    printButton.disabled = true;
    try {
      await Promise.race([
        Promise.allSettled([...paper.querySelectorAll('img')].map(img => img.decode())),
        new Promise(resolve => setTimeout(resolve, 2500))
      ]);
      if (!paper.isConnected || S.sess?.s !== session) return;
      const previous = document.title;
      document.title = ref + ' - ' + r.tajuk;
      try { window.print(); } finally { document.title = previous; }
    } finally { printButton.disabled = false; }
  } }, ic('print'), 'Cetak / PDF');
  view.replaceChildren(
    h('div', { class:'uhead no-print opr-toolbar' }, h('a', { class:'iconbtn', href:back, 'aria-label':'Kembali' }, ic('back')),
      h('div', { class:'grow' }, h('b', {}, 'OPR Penglibatan & Pencapaian'), h('div', { class:'muted small' }, 'Rekod dalaman · Staf sahaja')),
      printButton),
    paper);
}
