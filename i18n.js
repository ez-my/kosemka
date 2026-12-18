'use strict';
/* KoSEMKA · English for the BM/EN switch.
 * The app is written in Bahasa Melayu. t() turns a BM interface string into English:
 * first an exact match in EN, then the EN_RE patterns for strings built with numbers.
 * Names, unit names and what teachers type are never translated (see raw() in app.js). */

let LANG = localStorage.getItem('ko.bahasa') === 'en' ? 'en' : 'ms';

const EN = {
  'Analisis PAJSK staf': 'Staff PAJSK analysis',
  'Rekod tidak mencukupi untuk perbandingan.': 'Not enough records to compare.',
  'Tidak dapat memuatkan analisis. Tutup dan buka semula.': 'Could not load the analysis. Close and reopen this section.',
  // chrome and navigation
  'Utama': 'Home', 'Murid': 'Students', 'Guru': 'Teachers', 'Admin': 'Admin',
  'Mod cerah': 'Light mode', 'Mod gelap': 'Dark mode', 'Pasang': 'Install',
  'KoSEMKA, laman utama': 'KoSEMKA, home', 'Menu utama': 'Main menu',
  'Memuatkan…': 'Loading…', 'Sebentar': 'One moment', 'Kembali': 'Back', 'Ralat': 'Error',
  'Tiada sambungan. Cuba lagi.': 'No connection. Try again.',
  'Sesi tamat. Sila log masuk semula.': 'Session ended. Please sign in again.',
  'Anda telah log keluar': 'You have signed out',
  'Aplikasi belum disambung ke pelayan. Admin perlu isi config.json.': 'The app is not connected to the server yet. The admin needs to fill in config.json.',
  // unit types and roles
  'Sukan': 'Sports', 'Kelab': 'Clubs', 'Beruniform': 'Uniformed', 'Rumah': 'Houses',
  'sukan': 'sports', 'kelab': 'club', 'beruniform': 'uniformed', 'rumah': 'house',
  'Rumah sukan': 'Sports house', 'Jenis unit': 'Unit type',
  'Ketua': 'Leader', 'Penolong': 'Assistant', 'Penasihat': 'Adviser', 'Guru penasihat': 'Teacher adviser',
  // home
  'Kokurikulum SMK Katholik': 'SMK Katholik co-curriculum',
  'murid': 'students', 'unit': 'units', 'aktiviti': 'activities',
  'Semak PAJSK & unit': 'Check PAJSK & units', 'Kehadiran & laporan': 'Attendance & reports',
  'Unit': 'Units', 'Galeri': 'Gallery', 'Takwim': 'Calendar', 'Bulan ini': 'This month', 'Angka sekolah': 'School figures',
  'Gambar aktiviti yang diluluskan akan muncul di sini.': 'Photos from approved activities will appear here.',
  'Tiada acara akan datang. Lihat takwim bulan ini.': 'No upcoming events. See this month’s calendar.',
  'Laporan diluluskan sebulan': 'Approved reports per month',
  'Markah PAJSK ikut tingkatan': 'PAJSK scores by form',
  'Disembunyikan: kurang 5 rekod': 'Hidden: fewer than 5 records',
  // student lookup
  'Pilih kelas': 'Choose a class', 'Nombor MyKad': 'MyKad number', 'Semak': 'Check',
  'Pilih kelas dahulu': 'Choose a class first', 'MyKad mesti 12 digit': 'MyKad must be 12 digits', 'Menyemak': 'Checking',
  'Semak rekod murid': 'Check a student record', 'Pilih kelas, masukkan MyKad': 'Choose the class, enter the MyKad',
  'MyKad tidak disimpan pada telefon ini.': 'The MyKad is not stored on this phone.',
  'Ekstra': 'Extra', 'Tiada sesi': 'No sessions', 'Semak murid lain': 'Check another student',
  // teacher
  'Log keluar': 'Sign out', 'PAJSK kelas': 'Class PAJSK', 'Senarai ikut kelas': 'Lists by class', 'Acara & perjumpaan': 'Events & meetings',
  'Panel admin': 'Admin panel', 'Semak laporan, statistik, tanya AI': 'Review reports, figures, ask AI',
  'Unit saya': 'My units', 'Tiada unit didaftarkan untuk anda. Hubungi admin.': 'No units are registered to you. Contact the admin.',
  'Log masuk guru': 'Teacher sign-in', 'Guna akaun Google (DELIMa atau Gmail) yang didaftarkan admin': 'Use the Google account (DELIMa or Gmail) the admin registered',
  'e-mel guru (mod ujian)': 'teacher e-mail (test mode)', 'E-mel': 'E-mail', 'Masuk': 'Sign in',
  'Log masuk Google belum disediakan oleh admin.': 'Google sign-in has not been set up by the admin yet.',
  'Tidak dapat memuatkan log masuk Google': 'Could not load Google sign-in',
  // unit attendance and reports
  'Halaman unit': 'Unit page', 'Kehadiran': 'Attendance', 'Laporan': 'Reports', 'Tarikh sesi': 'Session date',
  'Simpan': 'Save', 'Kemas kini': 'Update', 'Guna dalam laporan': 'Use in report', 'Menyimpan': 'Saving',
  'Belum direkod': 'Not recorded yet', 'Sudah direkod': 'Recorded', 'Semua hadir': 'All present', 'Kosongkan': 'Clear',
  'Laporan aktiviti baharu': 'New activity report', 'Belum ada laporan untuk unit ini.': 'No reports for this unit yet.',
  'Lulus': 'Approved', 'Pembetulan': 'Revision', 'Menunggu': 'Pending',
  // report form
  'Laporan tidak ditemui': 'Report not found',
  'Contoh: Latihan mingguan': 'Example: Weekly training', 'Contoh: Dewan sekolah': 'Example: School hall',
  'Tujuan aktiviti': 'Purpose of the activity', 'Apa yang berlaku? Tulis ringkas, AI boleh kemaskan.': 'What happened? Keep it short, AI can tidy it up.',
  'Apa yang dicapai': 'What was achieved', 'Butiran OPR': 'OPR details', 'tempat, objektif, hasil': 'venue, objective, outcome',
  'Tempat': 'Venue', 'Objektif': 'Objective', 'Hasil': 'Outcome', 'Buang pautan kehadiran': 'Remove attendance link',
  'Buang gambar': 'Remove photo', 'Tambah gambar': 'Add photo', 'Gambar tidak dapat dibaca': 'The photo could not be read',
  'Kemaskan dengan AI': 'Tidy up with AI', 'Tulis tajuk dahulu': 'Write a title first', 'AI sedang menulis': 'AI is writing',
  'Draf siap. Semak sebelum hantar.': 'Draft ready. Check it before sending.',
  'Hantar semula': 'Resubmit', 'Hantar laporan': 'Submit report', 'Memuat naik gambar': 'Uploading photos', 'Menghantar': 'Sending',
  'Laporan disimpan': 'Report saved', 'Dihantar untuk semakan admin': 'Sent for admin review',
  'Baiki laporan': 'Revise report', 'Laporan aktiviti': 'Activity report',
  'Tajuk': 'Title', 'Tarikh': 'Date', 'Peserta': 'Participants', 'Catatan': 'Notes',
  'Papar gambar kepada umum': 'Show photos to the public',
  'Hanya selepas diluluskan admin. Pastikan ibu bapa bersetuju.': 'Only after admin approval. Make sure parents agree.',
  // admin
  'Untuk admin sahaja.': 'For admins only.', 'Semakan': 'Review', 'AI': 'AI',
  'Tiada laporan menunggu. Semua sudah disemak.': 'No reports waiting. Everything has been reviewed.',
  'Sebab pembetulan': 'Reason for revision', 'Diluluskan': 'Approved', 'Dipulangkan kepada guru': 'Returned to the teacher',
  'Objektif: ': 'Objective: ', 'Hasil: ': 'Outcome: ', 'Pratonton OPR': 'OPR preview', 'Cuba lagi': 'Try again',
  'Semua': 'All', 'Tiada aktiviti diluluskan dalam 30 hari': 'No approved activity in 30 days', 'Senyap': 'Quiet', 'Aktif': 'Active',
  'Nama unit baharu': 'New unit name', 'Nama unit': 'Unit name', 'Unit ditambah': 'Unit added',
  'menunggu': 'pending', 'unit senyap': 'quiet units',
  'Contoh: Unit mana paling kurang aktif?': 'Example: Which unit is least active?', 'Soalan': 'Question', 'Tanya': 'Ask', 'Jawapan AI': 'AI answer',
  'Unit mana senyap 30 hari?': 'Which units were quiet for 30 days?', 'Ringkaskan gred PAJSK ikut tingkatan': 'Summarise PAJSK grades by form',
  'Unit mana kehadiran paling rendah?': 'Which unit has the lowest attendance?',
  'AI hanya melihat angka ringkasan. Nama dan MyKad murid tidak dihantar.': 'AI only sees summary figures. Student names and MyKad numbers are never sent.',
  // unit page
  'Maklumat unit': 'Unit information', 'Aktiviti mingguan': 'Weekly activities', 'Jawatankuasa': 'Committee', 'Pengumuman': 'Announcements',
  'Halaman ini masih kosong. Tekan Edit untuk isi.': 'This page is still empty. Tap Edit to fill it in.',
  'Guru penasihat belum mengisi halaman ini.': 'The teacher adviser has not filled in this page yet.',
  'Belum ada guru penasihat.': 'No teacher adviser yet.', 'Aktiviti': 'Activities', 'Simpan halaman': 'Save page',
  'Halaman unit disimpan': 'Unit page saved', 'Batal': 'Cancel', 'Edit halaman': 'Edit page',
  // calendar
  'Acara': 'Events', 'Perjumpaan': 'Meetings', 'Padam acara': 'Delete event', 'Acara dipadam': 'Event deleted',
  'Tiada rekod program bulan ini.': 'No programme records this month.', 'Nama acara': 'Event name', 'Semua unit': 'All units',
  'Tambah': 'Add', 'Tambah acara': 'Add event', 'Acara ditambah': 'Event added', 'admin': 'admin',
  'Bulan sebelum': 'Previous month', 'Bulan seterusnya': 'Next month',
  // class roster
  'Rujukan sahaja · tidak dihantar ke KPM': 'Reference only · not sent to KPM', 'Cari nama': 'Search name', 'Cari murid': 'Search students',
  'Tiada markah': 'No score', 'Tiada murid sepadan.': 'No matching students.', 'purata %': 'average %',
  // OPR
  'SMK Katholik · Kokurikulum': 'SMK Katholik · Co-curriculum', 'Laporan Satu Halaman': 'One-Page Report',
  'Disediakan oleh': 'Prepared by', 'Hadir': 'Present', 'Tidak hadir': 'Absent', 'Cetak / PDF': 'Print / PDF',
  'Sertakan lampiran kehadiran': 'Include the attendance appendix', 'Staf sahaja. Nama murid tidak dipaparkan kepada umum.': 'Staff only. Student names are never shown to the public.',
  'Pentadbir': 'Administrator',
  'Markah PAJSK ikut jantina': 'PAJSK scores by gender', 'Lelaki': 'Boys', 'Perempuan': 'Girls', 'Purata ikut tingkatan': 'Average by form',
  'Jantina dikira daripada digit akhir MyKad.': 'Gender is taken from the last MyKad digit.',
  'Sambutan Hari Kemerdekaan': 'Independence Day Celebration', 'Pesta Tanglung': 'Mid-Autumn Lantern Festival',
  'Karnival Kokurikulum & Hari Kantin': 'Co-curriculum Carnival & Canteen Day', 'Karnival Stemosaurus': 'Stemosaurus STEM Carnival', 'Notis privasi': 'Privacy notice',
  // admin teachers
  'Cari guru': 'Search teachers', 'tiada e-mel': 'no e-mail', 'guru tanpa unit': 'teachers without units',
  'unit tanpa ketua': 'units without a leader', 'murid tanpa unit': 'students without units',
  'Semua unit ada ketua.': 'Every unit has a leader.', 'Semua murid ada unit.': 'Every student has a unit.', 'Buka Murid': 'Open Students',
  'Tiada e-mel': 'No e-mail', 'Tambah guru': 'Add teacher', 'Pilih unit': 'Choose a unit', 'Peranan': 'Role',
  'Peranan disimpan': 'Role saved', 'Dibuang daripada unit': 'Removed from the unit', 'Unit & peranan': 'Units & roles',
  'Tugasan sahaja, bukan akses tambahan': 'Duties only, not extra access', 'Buang': 'Remove', '← Semua guru': '← All teachers',
  'Rekod guru disimpan': 'Teacher record saved', 'Nama': 'Name', 'E-mel Google (DELIMa atau Gmail)': 'Google e-mail (DELIMa or Gmail)',
  'Guru tidak aktif tidak boleh log masuk': 'Inactive teachers cannot sign in', 'Boleh luluskan laporan dan urus rekod': 'Can approve reports and manage records',
  'Satu guru setiap baris:\nNama Guru, nama@moe-dl.edu.my': 'One teacher per line:\nTeacher Name, name@moe-dl.edu.my',
  'Senarai e-mel': 'E-mail list', 'Semak padanan': 'Check matches', 'Tampal senarai e-mel': 'Paste an e-mail list',
  'Salin dari Excel atau WhatsApp. Nama dipadankan sendiri. Tiada apa disimpan sehingga anda tekan Simpan.': 'Copy from Excel or WhatsApp. Names are matched for you. Nothing is saved until you tap Save.',
  'Tampal e-mel': 'Paste e-mails',
  'kemas kini': 'update', 'disimpan': 'saved', 'sama': 'unchanged', 'nama tidak ditemui': 'name not found', 'berulang': 'repeated', 'e-mel milik guru lain': 'e-mail belongs to another teacher',
  // admin students
  'Cari nama (3 huruf)': 'Search name (3 letters)', 'Kelas': 'Class', 'Semua kelas': 'All classes', 'Pilih kelas atau taip nama.': 'Choose a class or type a name.',
  'Tambah ke unit': 'Add to unit', 'Jawatan': 'Post', 'Ditambah ke unit': 'Added to the unit', '← Senarai murid': '← Student list',
  'Rekod murid disimpan': 'Student record saved', 'Murid tidak aktif tidak dikira dan tidak boleh semak': 'Inactive students are not counted and cannot check records',
  'Tambah murid': 'Add student', 'Murid ditambah': 'Student added', 'Murid baharu': 'New student', 'Nama penuh': 'Full name',
  'MyKad disimpan sebagai kod rahsia dan 4 digit akhir sahaja.': 'The MyKad is stored only as a secret code and its last 4 digits.',
  // server messages
  'Akses ditolak': 'Access denied', 'Akses ditolak untuk unit ini': 'Access denied for this unit',
  'Akses ditolak: aplikasi tidak sepadan': 'Access denied: app does not match', 'Akses ditolak: e-mel belum disahkan': 'Access denied: e-mail not verified',
  'Akses ditolak: e-mel ini belum didaftarkan. Minta admin tambah dalam senarai guru.': 'Access denied: this e-mail is not registered. Ask the admin to add it to the teacher list.',
  'Belum disediakan': 'Not set up yet', 'E-mel ini sudah digunakan guru lain': 'This e-mail is already used by another teacher',
  'E-mel tidak sah': 'Invalid e-mail', 'Gambar mesti JPEG': 'Photos must be JPEG', 'Gambar terlalu besar': 'Photo too large',
  'Guru tidak ditemui': 'Teacher not found', 'Kelas tidak dikenali': 'Unknown class', 'Laporan sudah diluluskan': 'Report already approved',
  'Laporan tidak ditemui atau sudah disemak': 'Report not found or already reviewed', 'Murid dengan MyKad ini sudah ada': 'A student with this MyKad already exists',
  'Murid tidak ditemui': 'Student not found', 'MyKad dan kelas tidak sepadan': 'MyKad and class do not match',
  'Nama guru diperlukan': 'Teacher name required', 'Nama murid diperlukan': 'Student name required', 'Nama unit diperlukan': 'Unit name required',
  'Pembantu AI belum diaktifkan. Admin perlu tambah GEMINI_API_KEY.': 'The AI helper is not switched on. The admin needs to add GEMINI_API_KEY.',
  'Pembantu AI tidak dapat dihubungi': 'The AI helper could not be reached', 'Peranan tidak sah': 'Invalid role', 'Pilih jenis unit': 'Choose a unit type',
  'Sila log masuk semula': 'Please sign in again', 'Sila pilih kelas': 'Please choose a class', 'Sila tulis sebab pembetulan': 'Please write the reason for revision',
  'Sila tulis soalan': 'Please write a question', 'Taip sekurang-kurangnya 3 huruf atau pilih kelas': 'Type at least 3 letters or choose a class',
  'Tajuk diperlukan': 'Title required', 'Tarikh di luar julat': 'Date out of range', 'Tarikh tidak sah': 'Invalid date',
  'Terlalu banyak cubaan. Cuba lagi selepas 10 minit.': 'Too many attempts. Try again in 10 minutes.',
  'Terlalu ramai guna AI sekarang. Cuba sebentar lagi.': 'Too many people are using AI right now. Try again shortly.',
  'Unit dengan nama ini sudah ada': 'A unit with this name already exists', 'Unit ini belum ada ahli': 'This unit has no members yet',
  'Unit ini sudah ada ketua. Tukar ketua lama dahulu.': 'This unit already has a leader. Change the current leader first.',
  'Unit tidak ditemui': 'Unit not found', 'Untuk admin sahaja': 'For admins only'
};

const plural = (n, one, many) => n + ' ' + (+n === 1 ? one : many);
const EN_RE = [
  [/^Selamat datang, /, 'Welcome, '],
  [/\bTingkatan (\d)/g, 'Form $1'],
  [/\bGred ([A-E–-])/g, 'Grade $1'], [/\bgred ([A-E])\b/g, 'grade $1'], [/\bGred PAJSK\b/g, 'PAJSK grade'],
  [/^Hadir (\d+) daripada (\d+)$/, 'Attended $1 of $2'],
  [/^Disimpan: (\d+)\/(\d+) hadir$/, 'Saved: $1/$2 present'],
  [/^Kehadiran (.*) dilampirkan$/, 'Attendance $1 attached'],
  [/^Lampiran kehadiran · (.*) hadir$/, 'Attendance appendix · $1 present'],
  [/(\d+) gambar lama dikekalkan jika tiada gambar baharu/, '$1 old photo(s) kept unless new ones are added'],
  [/^Lihat (\d+) gambar$/, (m, n) => 'View ' + plural(n, 'photo', 'photos')],
  [/ \+ lampiran kehadiran$/, ' + attendance appendix'],
  [/^Padam acara "(.*)"\?$/, 'Delete event "$1"?'],
  [/^Tiada rekod pada (.*)\.$/, 'No records on $1.'],
  [/^Simpan (\d+) e-mel$/, 'Save $1 e-mail(s)'], [/^(\d+) e-mel disimpan$/, '$1 e-mail(s) saved'],
  [/^Buang daripada (.*)$/, 'Remove from $1'],
  [/^Dikemas kini /, 'Updated '],
  [/^Catatan admin: /, 'Admin note: '], [/\bPembetulan: /g, 'Revision: '],
  [/ \(tiada guru\)/g, ' (no teacher)'], [/ \(tiada ketua\)/g, ' (no leader)'],
  [/ · tidak aktif\b/g, ' · inactive'], [/ · MyKad ••/g, ' · MyKad ••'],
  [/ · hadir (\d+)%/g, ' · attendance $1%'],
  [/ · (awam|dalaman)$/, (m, w) => w === 'awam' ? ' · public' : ' · internal'],
  [/\b(\d+) sesi direkod\b/g, (m, n) => plural(n, 'session', 'sessions') + ' recorded'],
  [/\b(\d+) ahli\b/g, (m, n) => plural(n, 'member', 'members')],
  [/\b(\d+) sesi\b/g, (m, n) => plural(n, 'session', 'sessions')],
  [/\b(\d+) peserta\b/g, (m, n) => plural(n, 'participant', 'participants')],
  [/\b(\d+) penyertaan\b/g, (m, n) => plural(n, 'participation', 'participations')],
  [/\b(\d+) perjumpaan\b/g, (m, n) => plural(n, 'meeting', 'meetings')],
  [/\b(\d+) aktiviti\b/g, (m, n) => plural(n, 'activity', 'activities')],
  [/\b(\d+) gambar\b/g, (m, n) => plural(n, 'photo', 'photos')],
  [/\b(\d+) unit\b/g, (m, n) => plural(n, 'unit', 'units')],
  [/\b(\d+) menunggu\b/g, '$1 pending'],
  [/\b(\d+) rekod\b/g, (m, n) => plural(n, 'record', 'records')],
  [/ sedia\b/g, ' ready']
];

function t(s) {
  if (LANG !== 'en' || typeof s !== 'string' || !s) return s;
  if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s];
  let o = s;
  for (const [re, r] of EN_RE) o = o.replace(re, r);
  return o;
}

const MONTHS = {
  ms: { short: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'], long: ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'], days: ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'] },
  en: { short: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], long: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }
};
