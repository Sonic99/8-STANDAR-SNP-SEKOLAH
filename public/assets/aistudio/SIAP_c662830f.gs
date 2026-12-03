/**
 * SIAP Sekolah - modul tambahan untuk web Tata Usaha SMAN 9 Surabaya.
 *
 * Semua fungsi dan nama sheet berawalan SIAP_ supaya tidak bentrok dengan
 * Code.gs yang sudah ada. Berkas ini berpasangan dengan SIAP.html.
 *
 * Cara menyambung ke doGet() yang sudah ada (tambahkan di baris paling atas doGet):
 *
 *   function doGet(e) {
 *     if (e && e.parameter && e.parameter.page === 'siap') return SIAP_render();
 *     ... kode lama Anda ...
 *   }
 *
 * Lalu buka web app dengan alamat:  <URL web app>?page=siap
 */

var SIAP_CFG = {
  // Kosongkan jika script ini terikat ke spreadsheet (Extensions > Apps Script dari spreadsheet).
  // Isi dengan ID spreadsheet jika script berdiri sendiri.
  SPREADSHEET_ID: '',

  // Pembacaan data siswa untuk menu Kesiswaan. Sesuaikan dengan sheet yang sudah ada.
  SISWA_SHEET: 'Database Siswa',
  SISWA_KELAS_HEADER: 'Kelas',  // judul kolom kelas, contoh isi: XI IPA 3
  SISWA_JK_HEADER: 'JK',        // judul kolom jenis kelamin, isi: L atau P

  // Email yang boleh membuka dan mengubah data SIAP. Kosongkan array untuk
  // mengandalkan pengaturan akses deployment saja.
  ALLOWED_EMAILS: ['dwibudiono99@admin.sma.belajar.id']
};

var SIAP_SHEETS = {
  masuk: 'SIAP_SuratMasuk',
  keluar: 'SIAP_SuratKeluar',
  gtk: 'SIAP_GTK',
  arsip: 'SIAP_Arsip',
  eks: 'SIAP_EKS',
  cfg: 'SIAP_Pengaturan'
};

// [kunci data, judul kolom di sheet]
var SIAP_COLS = {
  masuk: [['id', 'ID'], ['tgl', 'Tanggal'], ['asal', 'Asal Surat'], ['perihal', 'Perihal'], ['tujuan', 'Disposisi'], ['status', 'Status']],
  keluar: [['id', 'ID'], ['tgl', 'Tanggal'], ['no', 'Nomor Surat'], ['tujuan', 'Tujuan'], ['perihal', 'Perihal'], ['jenis', 'Jenis'], ['status', 'Status']],
  gtk: [['n', 'Nama'], ['j', 'Jabatan'], ['t', 'Jenis'], ['s', 'Status'], ['u', 'Unit atau Mapel'], ['k', 'KGB Berikutnya']],
  arsip: [['id', 'ID'], ['nama', 'Nama Berkas'], ['kat', 'Kategori'], ['tgl', 'Tanggal']]
};

var SIAP_CFG_KEYS = ['sekolah', 'kota', 'alamat', 'kepsek', 'nip'];
var SIAP_MAX_ROWS = 20000;

/** Menampilkan halaman SIAP Sekolah. */
function SIAP_render() {
  return HtmlService.createHtmlOutputFromFile('SIAP')
    .setTitle('SIAP Sekolah')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Titik pemeriksaan akses. Jika web Tata Usaha Anda sudah punya pemeriksaan token
 * admin atau hak akses per menu, panggil fungsi tersebut di sini.
 */
function SIAP_auth_() {
  var list = SIAP_CFG.ALLOWED_EMAILS || [];
  if (!list.length) return;
  var email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  var ok = list.some(function (a) { return String(a).toLowerCase() === email; });
  if (!ok) throw new Error('Akun ini belum diizinkan membuka SIAP Sekolah.');
}

function SIAP_ss_() {
  if (SIAP_CFG.SPREADSHEET_ID) return SpreadsheetApp.openById(SIAP_CFG.SPREADSHEET_ID);
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SIAP_SS_ID');
  if (id) return SpreadsheetApp.openById(id);
  var created = SpreadsheetApp.create('SIAP Sekolah - Database');
  props.setProperty('SIAP_SS_ID', created.getId());
  return created;
}

function SIAP_sheet_(ss, name, headers) {
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
  }
  return sh;
}

function SIAP_cell_(v) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return v;
}

function SIAP_clean_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return v;
  return String(v).slice(0, 2000);
}

function SIAP_read_(ss, key) {
  var cols = SIAP_COLS[key];
  var sh = ss.getSheetByName(SIAP_SHEETS[key]);
  if (!sh || sh.getLastRow() < 2) return [];
  var values = sh.getRange(2, 1, sh.getLastRow() - 1, cols.length).getValues();
  var out = [];
  values.forEach(function (row) {
    if (row.join('') === '') return;
    var o = {};
    cols.forEach(function (c, i) {
      var v = SIAP_cell_(row[i]);
      o[c[0]] = c[0] === 'id' ? Number(v) : v;
    });
    out.push(o);
  });
  return out;
}

function SIAP_write_(ss, key, rows) {
  if (!Array.isArray(rows)) throw new Error('Format data ' + key + ' tidak valid.');
  if (rows.length > SIAP_MAX_ROWS) throw new Error('Data ' + key + ' terlalu banyak.');
  var cols = SIAP_COLS[key];
  var sh = SIAP_sheet_(ss, SIAP_SHEETS[key], cols.map(function (c) { return c[1]; }));
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, cols.length).clearContent();
  if (!rows.length) return;
  var data = rows.map(function (r) {
    return cols.map(function (c) { return SIAP_clean_(r[c[0]]); });
  });
  var rng = sh.getRange(2, 1, data.length, cols.length);
  rng.setNumberFormat('@');   // simpan sebagai teks agar tanggal dan nomor surat tidak berubah bentuk
  rng.setValues(data);
}

function SIAP_readEks_(ss) {
  var sh = ss.getSheetByName(SIAP_SHEETS.eks);
  var out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach(function (r) {
    if (r[0] !== '') out[String(r[0])] = true;
  });
  return out;
}

function SIAP_writeEks_(ss, eks) {
  var sh = SIAP_sheet_(ss, SIAP_SHEETS.eks, ['Kunci (standar-dokumen)', 'Lengkap']);
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, 2).clearContent();
  var keys = Object.keys(eks || {}).filter(function (k) { return eks[k] && /^\d{1,2}-\d{1,2}$/.test(k); });
  if (!keys.length) return;
  var rng = sh.getRange(2, 1, keys.length, 2);
  rng.setNumberFormat('@');
  rng.setValues(keys.map(function (k) { return [k, 'Ya']; }));
}

function SIAP_readCfg_(ss) {
  var sh = ss.getSheetByName(SIAP_SHEETS.cfg);
  var out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) {
    if (SIAP_CFG_KEYS.indexOf(String(r[0])) > -1) out[String(r[0])] = String(r[1]);
  });
  return out;
}

function SIAP_writeCfg_(ss, cfg) {
  var sh = SIAP_sheet_(ss, SIAP_SHEETS.cfg, ['Pengaturan', 'Nilai']);
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, 2).clearContent();
  var rows = SIAP_CFG_KEYS.map(function (k) { return [k, SIAP_clean_((cfg || {})[k])]; });
  var rng = sh.getRange(2, 1, rows.length, 2);
  rng.setNumberFormat('@');
  rng.setValues(rows);
}

/** Ringkasan siswa per tingkat dari sheet siswa yang sudah ada. Mengembalikan null jika tidak terbaca. */
function SIAP_ringkasanSiswa_(ss) {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('siap_siswa');
  if (hit) return JSON.parse(hit);
  var sh = ss.getSheetByName(SIAP_CFG.SISWA_SHEET);
  if (!sh || sh.getLastRow() < 2) return null;
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (h) { return String(h).trim().toLowerCase(); });
  var ik = head.indexOf(String(SIAP_CFG.SISWA_KELAS_HEADER).toLowerCase());
  var ij = head.indexOf(String(SIAP_CFG.SISWA_JK_HEADER).toLowerCase());
  if (ik < 0 || ij < 0) return null;
  var n = sh.getLastRow() - 1;
  var kelas = sh.getRange(2, ik + 1, n, 1).getValues();
  var jk = sh.getRange(2, ij + 1, n, 1).getValues();
  var T = { 'Kelas X': { r: {}, l: 0, p: 0 }, 'Kelas XI': { r: {}, l: 0, p: 0 }, 'Kelas XII': { r: {}, l: 0, p: 0 } };
  for (var i = 0; i < n; i++) {
    var k = String(kelas[i][0]).trim().toUpperCase();
    if (!k) continue;
    var m = k.match(/^(XII|XI|X)(?![A-Z])/);
    if (!m) continue;
    var g = T['Kelas ' + m[1]];
    g.r[k] = true;
    var j = String(jk[i][0]).trim().toUpperCase().charAt(0);
    if (j === 'L') g.l++;
    else if (j === 'P') g.p++;
  }
  var out = [];
  Object.keys(T).forEach(function (name) {
    var g = T[name];
    if (g.l + g.p > 0) out.push([name, Object.keys(g.r).length, g.l, g.p]);
  });
  if (!out.length) return null;
  cache.put('siap_siswa', JSON.stringify(out), 300);
  return out;
}

/** Dipanggil dari halaman: membaca semua data SIAP. */
function SIAP_getAll() {
  SIAP_auth_();
  var ss = SIAP_ss_();
  var out = {};
  ['masuk', 'keluar', 'gtk', 'arsip'].forEach(function (k) { out[k] = SIAP_read_(ss, k); });
  out.eks = SIAP_readEks_(ss);
  out.cfg = SIAP_readCfg_(ss);
  out.siswa = SIAP_ringkasanSiswa_(ss);
  return JSON.stringify(out);
}

/** Dipanggil dari halaman: menyimpan seluruh data SIAP. Penyimpanan terakhir yang berlaku. */
function SIAP_saveAll(json) {
  SIAP_auth_();
  var data = JSON.parse(json);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SIAP_ss_();
    ['masuk', 'keluar', 'gtk', 'arsip'].forEach(function (k) { SIAP_write_(ss, k, data[k] || []); });
    SIAP_writeEks_(ss, data.eks);
    SIAP_writeCfg_(ss, data.cfg);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return true;
}

/** Jalankan sekali dari editor untuk membuat semua sheet SIAP beserta judul kolomnya. */
function SIAP_setup() {
  var ss = SIAP_ss_();
  ['masuk', 'keluar', 'gtk', 'arsip'].forEach(function (k) {
    SIAP_sheet_(ss, SIAP_SHEETS[k], SIAP_COLS[k].map(function (c) { return c[1]; }));
  });
  SIAP_sheet_(ss, SIAP_SHEETS.eks, ['Kunci (standar-dokumen)', 'Lengkap']);
  SIAP_sheet_(ss, SIAP_SHEETS.cfg, ['Pengaturan', 'Nilai']);
  Logger.log('Sheet SIAP siap di: ' + ss.getUrl());
}

/** Hapus cache ringkasan siswa bila data siswa baru saja diubah. */
function SIAP_clearCache() {
  CacheService.getScriptCache().remove('siap_siswa');
}
