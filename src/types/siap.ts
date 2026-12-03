export type RouteId =
  | 'dashboard'
  | 'surat-masuk'
  | 'surat-keluar'
  | 'buat-surat'
  | 'gtk'
  | 'kesiswaan'
  | 'kurikulum'
  | 'sarpras'
  | 'keuangan'
  | 'humas'
  | 'arsip'
  | 'eks'
  | 'laporan'
  | 'pengaturan';

export type StatusMasuk = 'Baru' | 'Diproses' | 'Selesai';
export type StatusKeluar = 'Draft' | 'Terkirim' | 'Ditandatangani';
export type GtkJenis = 'Guru' | 'Tendik';
export type GtkStatus = 'PNS' | 'PPPK' | 'GTT' | 'PTT';
export type ThemeMode = 'light' | 'dark' | 'auto';

export type KurikulumJenis =
  | 'KOSP'
  | 'ATP/Modul Ajar'
  | 'Supervisi'
  | 'Asesmen'
  | 'Kelulusan';
export type KurikulumStatus = 'Lengkap' | 'Revisi' | 'Proses';

export type SarprasKondisi = 'Baik' | 'Rusak Ringan' | 'Rusak Berat';

export type KeuanganJenis = 'Penerimaan' | 'Belanja';
export type KeuanganSumber = 'BOS' | 'BPOPP' | 'Komite' | 'Lainnya';
export type KeuanganSpjStatus = 'Selesai' | 'Proses' | 'Belum';

export type HumasJenis =
  | 'Tamu Dinas'
  | 'Legalisir'
  | 'Kemitraan'
  | 'PPL/Observasi'
  | 'Informasi Publik';
export type HumasStatus = 'Selesai' | 'Diproses' | 'Terjadwal';

export interface SuratMasuk {
  id: number;
  tgl: string;
  asal: string;
  perihal: string;
  tujuan: string;
  status: StatusMasuk;
}

export interface SuratKeluar {
  id: number;
  tgl: string;
  no: string;
  tujuan: string;
  perihal: string;
  jenis: string;
  status: StatusKeluar;
}

export interface GtkMember {
  id: number;
  n: string;
  j: string;
  t: GtkJenis;
  s: GtkStatus;
  u: string;
  k: string | null;
}

export interface ArsipDoc {
  id: number;
  nama: string;
  kat: string;
  tgl: string;
  keterangan?: string;
}

export interface TingkatSiswa {
  tingkat: string;
  rombel: number;
  laki: number;
  perempuan: number;
}

export interface MutasiSiswa {
  id: number;
  tgl: string;
  jenis: 'Masuk' | 'Keluar';
  kelas: string;
  keterangan: string;
}

export interface KurikulumItem {
  id: number;
  tgl: string;
  jenis: KurikulumJenis;
  judul: string;
  tingkat: string;
  penanggungJawab: string;
  status: KurikulumStatus;
}

export interface SarprasItem {
  id: number;
  kode: string;
  nama: string;
  lokasi: string;
  jumlah: number;
  kondisi: SarprasKondisi;
  tglPerolehan: string;
}

export interface KeuanganItem {
  id: number;
  tgl: string;
  kodeRek: string;
  uraian: string;
  jenis: KeuanganJenis;
  sumber: KeuanganSumber;
  nominal: number;
  statusSpj: KeuanganSpjStatus;
}

export interface HumasItem {
  id: number;
  tgl: string;
  pemohon: string;
  instansi: string;
  jenis: HumasJenis;
  keperluan: string;
  petugas: string;
  status: HumasStatus;
}

export interface SchoolConfig {
  sekolah: string;
  kota: string;
  alamat: string;
  kepsek: string;
  nip: string;
}

export interface SiapDatabase {
  masuk: SuratMasuk[];
  keluar: SuratKeluar[];
  gtk: GtkMember[];
  arsip: ArsipDoc[];
  eks: Record<string, boolean>;
  cfg: SchoolConfig;
  siswa: TingkatSiswa[];
  mutasi: MutasiSiswa[];
  kurikulum: KurikulumItem[];
  sarpras: SarprasItem[];
  keuangan: KeuanganItem[];
  humas: HumasItem[];
}

export interface BackupSnapshotInfo {
  name: string;
  createdAt: string;
  sizeBytes: number;
}

export interface StandarEksDef {
  n: string;
  d: string[];
  done: number[];
}

export type LetterTemplateId = 'keterangan' | 'rekomendasi' | 'dispensasi' | 'tugas';
