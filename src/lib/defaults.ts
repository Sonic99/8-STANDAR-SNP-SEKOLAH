import {
  LetterTemplateId,
  SiapDatabase,
  StandarEksDef,
} from '../types/siap';

export const STANDAR_EKS: StandarEksDef[] = [
  {
    n: 'Standar Kompetensi Lulusan',
    d: [
      'Rekapitulasi capaian kelulusan',
      'Data keberlanjutan studi alumni',
      'Dokumen projek penguatan profil pelajar',
      'Hasil survei kepuasan lulusan',
    ],
    done: [0, 1, 2],
  },
  {
    n: 'Standar Isi',
    d: [
      'Dokumen KOSP',
      'Alur tujuan pembelajaran (ATP)',
      'Kalender pendidikan',
      'Struktur kurikulum dan jam pelajaran',
    ],
    done: [0, 1, 2, 3],
  },
  {
    n: 'Standar Proses',
    d: [
      'Modul ajar tiap mata pelajaran',
      'Jurnal mengajar harian',
      'Hasil supervisi kelas',
      'Bukti pembelajaran berdiferensiasi',
    ],
    done: [0, 1],
  },
  {
    n: 'Standar Penilaian',
    d: [
      'Kisi-kisi dan bank soal',
      'Rekap nilai sumatif',
      'Analisis hasil asesmen',
      'Laporan hasil belajar (rapor)',
    ],
    done: [0, 1, 3],
  },
  {
    n: 'Standar Pendidik dan Tenaga Kependidikan',
    d: [
      'Data GTK dan beban kerja',
      'Rencana pengembangan kompetensi',
      'Sertifikat pelatihan',
      'Hasil penilaian kinerja guru',
    ],
    done: [0, 2],
  },
  {
    n: 'Standar Sarana dan Prasarana',
    d: [
      'Inventaris barang (KIB)',
      'Data ruang dan kondisinya',
      'Jadwal pemeliharaan',
      'Data perpustakaan dan laboratorium',
    ],
    done: [0, 1, 3],
  },
  {
    n: 'Standar Pengelolaan',
    d: [
      'Rencana Kerja Sekolah (RKS)',
      'Struktur organisasi dan SK tim',
      'Notulen rapat',
      'Laporan monitoring dan evaluasi',
    ],
    done: [0, 1, 2],
  },
  {
    n: 'Standar Pembiayaan',
    d: [
      'RKAS',
      'Laporan realisasi BOS',
      'Bukti SPJ',
      'Laporan keuangan semester',
    ],
    done: [0, 1, 2, 3],
  },
];

export const DISPOSISI_OPTIONS = [
  'Kepala Sekolah',
  'Wakasek Kurikulum',
  'Wakasek Kesiswaan',
  'Wakasek Sarpras',
  'Wakasek Humas',
  'Kepala TU',
];

export const JENIS_SURAT_OPTIONS = [
  'Surat Keterangan',
  'Surat Rekomendasi',
  'Surat Dispensasi',
  'Surat Tugas',
  'Surat Undangan',
  'Lainnya',
];

export const KATEGORI_ARSIP = [
  'Surat Masuk',
  'Surat Keluar',
  'SK dan Penugasan',
  'Kepegawaian',
  'Keuangan',
  'Kurikulum',
  'Sarpras',
  'Dokumen EKS',
];

export interface LetterFieldDef {
  key: string;
  label: string;
  placeholder: string;
  type?: 'input' | 'textarea';
}

export interface LetterTemplateDef {
  id: LetterTemplateId;
  label: string;
  jenis: string;
  tujuan: string;
  fields: LetterFieldDef[];
}

export const LETTER_TEMPLATES: Record<LetterTemplateId, LetterTemplateDef> = {
  keterangan: {
    id: 'keterangan',
    label: 'Surat Keterangan Siswa Aktif',
    jenis: 'Surat Keterangan',
    tujuan: 'Yang berkepentingan',
    fields: [
      { key: 'nama', label: 'Nama peserta didik', placeholder: 'Contoh: Aulia Putri Rahma' },
      { key: 'nisn', label: 'NISN', placeholder: 'Sepuluh digit' },
      { key: 'kelas', label: 'Kelas', placeholder: 'Contoh: XI IPA 3' },
      { key: 'keperluan', label: 'Keperluan', placeholder: 'Contoh: pengurusan beasiswa', type: 'textarea' },
    ],
  },
  rekomendasi: {
    id: 'rekomendasi',
    label: 'Surat Rekomendasi',
    jenis: 'Surat Rekomendasi',
    tujuan: 'Pihak yang dituju',
    fields: [
      { key: 'nama', label: 'Nama peserta didik', placeholder: 'Contoh: Raka Aditya' },
      { key: 'kelas', label: 'Kelas', placeholder: 'Contoh: XII IPS 1' },
      { key: 'tujuanx', label: 'Ditujukan kepada', placeholder: 'Contoh: Panitia seleksi perguruan tinggi' },
      { key: 'catatan', label: 'Alasan rekomendasi', placeholder: 'Prestasi, sikap, atau capaian yang mendukung', type: 'textarea' },
    ],
  },
  dispensasi: {
    id: 'dispensasi',
    label: 'Surat Dispensasi',
    jenis: 'Surat Dispensasi',
    tujuan: 'Guru mata pelajaran',
    fields: [
      { key: 'nama', label: 'Nama peserta didik', placeholder: 'Contoh: Nadia Kirana' },
      { key: 'kelas', label: 'Kelas', placeholder: 'Contoh: X-5' },
      { key: 'waktu', label: 'Hari dan tanggal dispensasi', placeholder: 'Contoh: Senin, 8 Desember 2026' },
      { key: 'alasan', label: 'Alasan dispensasi', placeholder: 'Contoh: mengikuti lomba tingkat kota', type: 'textarea' },
    ],
  },
  tugas: {
    id: 'tugas',
    label: 'Surat Tugas',
    jenis: 'Surat Tugas',
    tujuan: 'Pegawai yang ditugaskan',
    fields: [
      { key: 'nama', label: 'Nama pegawai', placeholder: 'Contoh: Agus Prasetyo, S.Pd.' },
      { key: 'jabatan', label: 'Jabatan', placeholder: 'Contoh: Guru Matematika' },
      { key: 'tugas', label: 'Uraian tugas', placeholder: 'Contoh: mengikuti workshop implementasi kurikulum', type: 'textarea' },
      { key: 'tempat', label: 'Tempat dan waktu', placeholder: 'Contoh: Dinas Pendidikan, 10 Desember 2026' },
    ],
  },
};

export function isoDate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(offsetDays: number, base: Date = new Date()): string {
  const d = new Date(base);
  d.setDate(d.getDate() + offsetDays);
  return isoDate(d);
}

export function formatShortDate(s: string | null | undefined): string {
  if (!s) return '-';
  const d = new Date(`${s}T00:00:00`);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatLongDate(s?: string | null): string {
  const target = s || isoDate(new Date());
  const d = new Date(`${target}T00:00:00`);
  if (Number.isNaN(d.getTime())) return target;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function daysUntil(s: string): number {
  const todayStr = isoDate(new Date());
  const target = new Date(`${s}T00:00:00`).getTime();
  const today = new Date(`${todayStr}T00:00:00`).getTime();
  return Math.round((target - today) / 86400000);
}

export function getTahunPelajaran(d: Date = new Date()): string {
  const y = d.getFullYear();
  return d.getMonth() >= 6 ? `${y}/${y + 1}` : `${y - 1}/${y}`;
}

export function getInitials(name: string): string {
  return name
    .replace(/,.*/, '')
    .replace(/^(Dra\.|Drs\.|Dr\.)\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'GT';
}

export function padAgenda(n: number): string {
  return String(n).padStart(3, '0');
}

export function nextNomorSurat(keluar: { no: string }[]): string {
  let maxNum = 0;
  for (const item of keluar) {
    const parts = item.no.split('/');
    const parsed = parseInt(parts[1] || '', 10);
    if (!Number.isNaN(parsed) && parsed > maxNum) {
      maxNum = parsed;
    }
  }
  const year = new Date().getFullYear();
  return `421.3/${padAgenda(maxNum + 1)}/${year}`;
}

export function calcEks(eks: Record<string, boolean>) {
  const per = STANDAR_EKS.map((s, i) => {
    let done = 0;
    s.d.forEach((_, j) => {
      if (eks[`${i}-${j}`]) done++;
    });
    const pct = Math.round((done / s.d.length) * 100);
    return {
      index: i,
      n: s.n,
      done,
      total: s.d.length,
      pct,
    };
  });
  const avg = Math.round(per.reduce((acc, item) => acc + item.pct, 0) / per.length);
  return { per, avg };
}

export function getEksCategory(pct: number): { label: string; tone: 'good' | 'acc' | 'warn' | 'bad' } {
  if (pct >= 85) return { label: 'Sangat baik', tone: 'good' };
  if (pct >= 70) return { label: 'Baik', tone: 'acc' };
  if (pct >= 50) return { label: 'Cukup', tone: 'warn' };
  return { label: 'Perlu intervensi', tone: 'bad' };
}

export function createDefaultData(): SiapDatabase {
  const today = new Date();
  const year = today.getFullYear();
  const eks: Record<string, boolean> = {};
  STANDAR_EKS.forEach((s, i) => {
    s.done.forEach((j) => {
      eks[`${i}-${j}`] = true;
    });
  });

  return {
    masuk: [
      {
        id: 1,
        tgl: addDays(0, today),
        asal: 'Dinas Pendidikan Provinsi Jawa Timur',
        perihal: 'Undangan rapat koordinasi kepala sekolah SMA/SMK',
        tujuan: 'Kepala Sekolah',
        status: 'Baru',
      },
      {
        id: 2,
        tgl: addDays(-1, today),
        asal: 'Cabang Dinas Pendidikan Wilayah Surabaya',
        perihal: 'Pemutakhiran data Dapodik semester ganjil',
        tujuan: 'Wakasek Kurikulum',
        status: 'Diproses',
      },
      {
        id: 3,
        tgl: addDays(-3, today),
        asal: 'Badan Kepegawaian Daerah',
        perihal: 'Usulan kenaikan gaji berkala pegawai',
        tujuan: 'Kepala TU',
        status: 'Diproses',
      },
      {
        id: 4,
        tgl: addDays(-5, today),
        asal: 'Puskesmas setempat',
        perihal: 'Jadwal skrining kesehatan peserta didik',
        tujuan: 'Wakasek Kesiswaan',
        status: 'Selesai',
      },
      {
        id: 5,
        tgl: addDays(-8, today),
        asal: 'Universitas mitra',
        perihal: 'Permohonan izin observasi dan PPL mahasiswa',
        tujuan: 'Wakasek Humas',
        status: 'Baru',
      },
      {
        id: 6,
        tgl: addDays(-12, today),
        asal: 'Komite Sekolah',
        perihal: 'Undangan rapat pleno komite',
        tujuan: 'Kepala Sekolah',
        status: 'Selesai',
      },
    ],
    keluar: [
      {
        id: 1,
        tgl: addDays(0, today),
        no: `421.3/005/${year}`,
        tujuan: 'Yang berkepentingan',
        perihal: 'Surat Keterangan Siswa Aktif',
        jenis: 'Surat Keterangan',
        status: 'Ditandatangani',
      },
      {
        id: 2,
        tgl: addDays(-2, today),
        no: `421.3/004/${year}`,
        tujuan: 'Cabang Dinas Pendidikan Wilayah Surabaya',
        perihal: 'Laporan data Dapodik semester ganjil',
        jenis: 'Lainnya',
        status: 'Terkirim',
      },
      {
        id: 3,
        tgl: addDays(-4, today),
        no: `421.3/003/${year}`,
        tujuan: 'Panitia seleksi perguruan tinggi',
        perihal: 'Surat Rekomendasi peserta didik',
        jenis: 'Surat Rekomendasi',
        status: 'Terkirim',
      },
      {
        id: 4,
        tgl: addDays(-7, today),
        no: `421.3/002/${year}`,
        tujuan: 'Guru dan tenaga kependidikan',
        perihal: 'Undangan rapat evaluasi semester',
        jenis: 'Surat Undangan',
        status: 'Terkirim',
      },
      {
        id: 5,
        tgl: addDays(-9, today),
        no: `421.3/001/${year}`,
        tujuan: 'Peserta pelatihan',
        perihal: 'Surat Tugas mengikuti workshop kurikulum',
        jenis: 'Surat Tugas',
        status: 'Draft',
      },
    ],
    gtk: [
      { id: 1, n: 'Dra. Endang Sulistyowati, M.Pd.', j: 'Wakasek Kurikulum', t: 'Guru', s: 'PNS', u: 'Bahasa Indonesia', k: addDays(24, today) },
      { id: 2, n: 'Agus Prasetyo, S.Pd.', j: 'Guru Mata Pelajaran', t: 'Guru', s: 'PNS', u: 'Matematika', k: addDays(75, today) },
      { id: 3, n: 'Rina Kusumawardani, S.Pd.', j: 'Guru Mata Pelajaran', t: 'Guru', s: 'PPPK', u: 'Biologi', k: addDays(160, today) },
      { id: 4, n: 'Budi Hartono, S.Kom.', j: 'Kepala Tata Usaha', t: 'Tendik', s: 'PNS', u: 'Tata Usaha', k: addDays(41, today) },
      { id: 5, n: 'Dewi Anggraini, S.Pd.', j: 'Guru BK', t: 'Guru', s: 'PNS', u: 'Bimbingan Konseling', k: addDays(230, today) },
      { id: 6, n: 'Fajar Nugroho, S.Pd.', j: 'Guru Mata Pelajaran', t: 'Guru', s: 'GTT', u: 'Pendidikan Jasmani', k: null },
      { id: 7, n: 'Lina Marlina, A.Md.', j: 'Bendahara', t: 'Tendik', s: 'PPPK', u: 'Keuangan', k: addDays(120, today) },
      { id: 8, n: 'Hendra Wijaya, S.Si.', j: 'Guru Mata Pelajaran', t: 'Guru', s: 'PNS', u: 'Fisika', k: addDays(12, today) },
      { id: 9, n: 'Maya Safitri, S.Pd.', j: 'Guru Mata Pelajaran', t: 'Guru', s: 'GTT', u: 'Bahasa Inggris', k: null },
      { id: 10, n: 'Yusuf Maulana', j: 'Teknisi Laboratorium', t: 'Tendik', s: 'PTT', u: 'Laboratorium', k: null },
    ],
    arsip: [
      { id: 1, nama: 'SK Pembagian Tugas Mengajar Semester Ganjil', kat: 'SK dan Penugasan', tgl: addDays(-120, today) },
      { id: 2, nama: 'Rencana Kerja Sekolah 2026-2030', kat: 'Dokumen EKS', tgl: addDays(-300, today) },
      { id: 3, nama: 'Laporan Realisasi BOS Triwulan III', kat: 'Keuangan', tgl: addDays(-45, today) },
      { id: 4, nama: 'Daftar Urut Kepangkatan (DUK)', kat: 'Kepegawaian', tgl: addDays(-60, today) },
      { id: 5, nama: `Kalender Pendidikan ${getTahunPelajaran(today)}`, kat: 'Kurikulum', tgl: addDays(-140, today) },
      { id: 6, nama: 'Inventaris Barang Milik Daerah', kat: 'Sarpras', tgl: addDays(-80, today) },
      { id: 7, nama: 'Notulen Rapat Evaluasi Tengah Semester', kat: 'Dokumen EKS', tgl: addDays(-30, today) },
      { id: 8, nama: 'Rekap Surat Masuk Bulan Lalu', kat: 'Surat Masuk', tgl: addDays(-20, today) },
    ],
    eks,
    cfg: {
      sekolah: 'SMA Negeri 9 Surabaya',
      kota: 'Surabaya',
      alamat: 'Jl. Wijaya Kusuma No. 48, Ketabang, Kec. Genteng, Surabaya 60272',
      kepsek: '',
      nip: '',
    },
    siswa: [
      { tingkat: 'Kelas X', rombel: 12, laki: 196, perempuan: 204 },
      { tingkat: 'Kelas XI', rombel: 12, laki: 190, perempuan: 206 },
      { tingkat: 'Kelas XII', rombel: 12, laki: 188, perempuan: 216 },
    ],
    mutasi: [
      { id: 1, tgl: addDays(-10, today), jenis: 'Masuk', kelas: 'Kelas X', keterangan: 'Pindah masuk dari SMA di luar kota' },
      { id: 2, tgl: addDays(-18, today), jenis: 'Keluar', kelas: 'Kelas XI', keterangan: 'Pindah keluar mengikuti tugas orang tua' },
      { id: 3, tgl: addDays(-25, today), jenis: 'Keluar', kelas: 'Kelas X', keterangan: 'Pindah domisili keluarga' },
      { id: 4, tgl: addDays(-34, today), jenis: 'Masuk', kelas: 'Kelas XI', keterangan: 'Pindah masuk dari sekolah lain di Surabaya' },
    ],
    kurikulum: [
      { id: 1, tgl: addDays(-45, today), jenis: 'KOSP', judul: 'Dokumen Kurikulum Operasional Satuan Pendidikan (KOSP) 2026/2027', tingkat: 'Semua Tingkat', penanggungJawab: 'Dra. Endang Sulistyowati, M.Pd.', status: 'Lengkap' },
      { id: 2, tgl: addDays(-20, today), jenis: 'ATP/Modul Ajar', judul: 'Modul Ajar Matematika Fase E & F Semester Ganjil', tingkat: 'Kelas X & XI', penanggungJawab: 'Agus Prasetyo, S.Pd.', status: 'Lengkap' },
      { id: 3, tgl: addDays(-7, today), jenis: 'Supervisi', judul: 'Supervisi Akademik Pembelajaran Berdiferensiasi', tingkat: 'Kelas XI', penanggungJawab: 'Dra. Endang Sulistyowati, M.Pd.', status: 'Proses' },
      { id: 4, tgl: addDays(-3, today), jenis: 'Asesmen', judul: 'Kisi-kisi dan Naskah Soal Sumatif Akhir Semester', tingkat: 'Semua Tingkat', penanggungJawab: 'Tim Kurikulum', status: 'Revisi' },
    ],
    sarpras: [
      { id: 1, kode: 'KIB-B-0101', nama: 'Komputer Lab TIK (Unit PC & Monitor)', lokasi: 'Lab Komputer 1', jumlah: 40, kondisi: 'Baik', tglPerolehan: '2024-07-15' },
      { id: 2, kode: 'KIB-B-0204', nama: 'Proyektor LCD Ruang Kelas', lokasi: 'Gedung Kelas XI', jumlah: 12, kondisi: 'Baik', tglPerolehan: '2023-09-10' },
      { id: 3, kode: 'KIB-B-0312', nama: 'AC Split 2 PK Ruang Guru', lokasi: 'Ruang Guru Utama', jumlah: 4, kondisi: 'Rusak Ringan', tglPerolehan: '2021-04-20' },
      { id: 4, kode: 'KIB-C-0005', nama: 'Perangkat Mikroskop Binokuler', lokasi: 'Lab Biologi', jumlah: 20, kondisi: 'Baik', tglPerolehan: '2025-01-18' },
      { id: 5, kode: 'KIB-B-0418', nama: 'Meja & Kursi Belajar Siswa', lokasi: 'Kelas X-4', jumlah: 36, kondisi: 'Rusak Ringan', tglPerolehan: '2020-06-11' },
    ],
    keuangan: [
      { id: 1, tgl: addDays(-28, today), kodeRek: '4.1.1.01', uraian: 'Penerimaan Dana BOS Reguler Tahap II', jenis: 'Penerimaan', sumber: 'BOS', nominal: 420000000, statusSpj: 'Selesai' },
      { id: 2, tgl: addDays(-19, today), kodeRek: '5.1.2.01', uraian: 'Pengadaan Buku Teks Kurikulum Merdeka & Perpustakaan', jenis: 'Belanja', sumber: 'BOS', nominal: 68500000, statusSpj: 'Selesai' },
      { id: 3, tgl: addDays(-12, today), kodeRek: '5.1.2.04', uraian: 'Pemeliharaan Jaringan Internet & Server Sekolah', jenis: 'Belanja', sumber: 'BPOPP', nominal: 14750000, statusSpj: 'Selesai' },
      { id: 4, tgl: addDays(-5, today), kodeRek: '5.1.2.08', uraian: 'Honorarium Pembina Ekstrakurikuler & Kegiatan Kesiswaan', jenis: 'Belanja', sumber: 'BPOPP', nominal: 22400000, statusSpj: 'Proses' },
      { id: 5, tgl: addDays(-2, today), kodeRek: '5.2.3.02', uraian: 'Perbaikan AC Ruang Guru & Pengadaan ATK TU', jenis: 'Belanja', sumber: 'BOS', nominal: 8900000, statusSpj: 'Belum' },
    ],
    humas: [
      { id: 1, tgl: addDays(-14, today), pemohon: 'Dr. Sutrisno, M.Pd.', instansi: 'Universitas Negeri Surabaya', jenis: 'PPL/Observasi', keperluan: 'Koordinasi penempatan mahasiswa PLP/PPL semester ganjil', petugas: 'Wakasek Humas', status: 'Selesai' },
      { id: 2, tgl: addDays(-6, today), pemohon: 'Rizky Pratama (Alumni 2024)', instansi: 'Alumni SMAN 9 Surabaya', jenis: 'Legalisir', keperluan: 'Legalisir ijazah dan SKHU sebanyak 10 lembar', petugas: 'Staf Tata Usaha', status: 'Selesai' },
      { id: 3, tgl: addDays(-1, today), pemohon: 'Tim Pengawas Pembina', instansi: 'Cabang Dinas Pendidikan Surabaya', jenis: 'Tamu Dinas', keperluan: 'Pendampingan persiapan akreditasi dan EKS', petugas: 'Kepala Sekolah', status: 'Diproses' },
      { id: 4, tgl: addDays(3, today), pemohon: 'Komite & Paguyuban Wali Murid', instansi: 'Komite SMAN 9 Surabaya', jenis: 'Kemitraan', keperluan: 'Rapat koordinasi program pengembangan sarana belajar', petugas: 'Wakasek Humas', status: 'Terjadwal' },
    ],
  };
}
