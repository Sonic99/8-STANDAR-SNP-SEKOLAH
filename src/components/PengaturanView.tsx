import React, { useEffect, useRef, useState } from 'react';
import {
  Database,
  Download,
  FileSpreadsheet,
  HardDriveDownload,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { exportToCsv } from '../lib/csv';
import { isoDate } from '../lib/defaults';
import type {
  BackupSnapshotInfo,
  SchoolConfig,
  SiapDatabase,
  ThemeMode,
} from '../types/siap';

interface PengaturanViewProps {
  cfg: SchoolConfig;
  db: SiapDatabase;
  themeMode: ThemeMode;
  onSaveConfig: (cfg: SchoolConfig) => void;
  onChangeTheme: (mode: ThemeMode) => void;
  onImportDatabase: (imported: SiapDatabase) => void;
  onRestoreDatabase: (restored: SiapDatabase) => void;
  onResetDefaults: () => void;
  onToast: (msg: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const PengaturanView: React.FC<PengaturanViewProps> = ({
  cfg,
  db,
  themeMode,
  onSaveConfig,
  onChangeTheme,
  onImportDatabase,
  onRestoreDatabase,
  onResetDefaults,
  onToast,
}) => {
  const [formCfg, setFormCfg] = useState<SchoolConfig>(cfg);
  const [confirmReset, setConfirmReset] = useState(false);
  const [backups, setBackups] = useState<BackupSnapshotInfo[]>([]);
  const [loadingBackups, setLoadingBackups] = useState(false);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [confirmRestoreName, setConfirmRestoreName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadBackups = async () => {
    setLoadingBackups(true);
    try {
      const res = await fetch('/api/siap/backups');
      if (res.ok) {
        const list = (await res.json()) as BackupSnapshotInfo[];
        setBackups(list);
      }
    } catch {
      // ignore
    } finally {
      setLoadingBackups(false);
    }
  };

  useEffect(() => {
    loadBackups();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig({
      sekolah: formCfg.sekolah.trim() || 'SMA Negeri 9 Surabaya',
      kota: formCfg.kota.trim() || 'Surabaya',
      alamat: formCfg.alamat.trim(),
      kepsek: formCfg.kepsek.trim(),
      nip: formCfg.nip.trim(),
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siap-database-backup-${isoDate()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Backup database lengkap (.json) diunduh');
  };

  const handleExportAllCsv = () => {
    exportToCsv(
      `1-surat-masuk-${isoDate()}.csv`,
      [
        { header: 'Tanggal', key: 'tgl' },
        { header: 'Asal Surat', key: 'asal' },
        { header: 'Perihal', key: 'perihal' },
        { header: 'Disposisi', key: 'tujuan' },
        { header: 'Status', key: 'status' },
      ],
      db.masuk
    );
    exportToCsv(
      `2-surat-keluar-${isoDate()}.csv`,
      [
        { header: 'Nomor Surat', key: 'no' },
        { header: 'Tanggal', key: 'tgl' },
        { header: 'Tujuan', key: 'tujuan' },
        { header: 'Perihal', key: 'perihal' },
        { header: 'Jenis', key: 'jenis' },
        { header: 'Status', key: 'status' },
      ],
      db.keluar
    );
    exportToCsv(
      `3-data-gtk-${isoDate()}.csv`,
      [
        { header: 'Nama', key: 'n' },
        { header: 'Jabatan', key: 'j' },
        { header: 'Jenis', key: 't' },
        { header: 'Status', key: 's' },
        { header: 'Unit atau Mapel', key: 'u' },
        { header: 'KGB Berikutnya', key: 'k' },
      ],
      db.gtk
    );
    exportToCsv(
      `4-kurikulum-${isoDate()}.csv`,
      [
        { header: 'Tanggal', key: 'tgl' },
        { header: 'Jenis', key: 'jenis' },
        { header: 'Judul Dokumen', key: 'judul' },
        { header: 'Tingkat', key: 'tingkat' },
        { header: 'Penanggung Jawab', key: 'penanggungJawab' },
        { header: 'Status', key: 'status' },
      ],
      db.kurikulum
    );
    exportToCsv(
      `5-sarpras-${isoDate()}.csv`,
      [
        { header: 'Kode KIB', key: 'kode' },
        { header: 'Nama Barang', key: 'nama' },
        { header: 'Lokasi', key: 'lokasi' },
        { header: 'Jumlah', key: 'jumlah' },
        { header: 'Kondisi', key: 'kondisi' },
        { header: 'Tanggal Perolehan', key: 'tglPerolehan' },
      ],
      db.sarpras
    );
    exportToCsv(
      `6-keuangan-bos-${isoDate()}.csv`,
      [
        { header: 'Tanggal', key: 'tgl' },
        { header: 'Kode Rekening', key: 'kodeRek' },
        { header: 'Uraian', key: 'uraian' },
        { header: 'Jenis', key: 'jenis' },
        { header: 'Sumber', key: 'sumber' },
        { header: 'Nominal', key: 'nominal' },
        { header: 'Status SPJ', key: 'statusSpj' },
      ],
      db.keuangan
    );
    exportToCsv(
      `7-humas-layanan-${isoDate()}.csv`,
      [
        { header: 'Tanggal', key: 'tgl' },
        { header: 'Pemohon', key: 'pemohon' },
        { header: 'Instansi', key: 'instansi' },
        { header: 'Jenis', key: 'jenis' },
        { header: 'Keperluan', key: 'keperluan' },
        { header: 'Petugas', key: 'petugas' },
        { header: 'Status', key: 'status' },
      ],
      db.humas
    );
    exportToCsv(
      `8-arsip-dokumen-${isoDate()}.csv`,
      [
        { header: 'Nama Berkas', key: 'nama' },
        { header: 'Kategori', key: 'kat' },
        { header: 'Tanggal', key: 'tgl' },
      ],
      db.arsip
    );
    onToast('8 file CSV seluruh pelayanan berhasil diunduh');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiapDatabase;
        if (
          !parsed ||
          !Array.isArray(parsed.masuk) ||
          !Array.isArray(parsed.keluar) ||
          !Array.isArray(parsed.gtk) ||
          !Array.isArray(parsed.arsip)
        ) {
          onToast('Format berkas JSON tidak valid');
          return;
        }
        onImportDatabase(parsed);
        setFormCfg(parsed.cfg || cfg);
      } catch {
        onToast('Gagal membaca berkas JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCreateServerBackup = async () => {
    setCreatingBackup(true);
    try {
      const res = await fetch('/api/siap/backups', { method: 'POST' });
      if (!res.ok) throw new Error();
      await loadBackups();
      onToast('Snapshot database berhasil disimpan di server');
    } catch {
      onToast('Gagal membuat snapshot database');
    } finally {
      setCreatingBackup(false);
    }
  };

  const handleRestoreServerBackup = async (name: string) => {
    try {
      const res = await fetch(
        `/api/siap/backups/${encodeURIComponent(name)}/restore`,
        { method: 'POST' }
      );
      if (!res.ok) throw new Error();
      const restored = (await res.json()) as SiapDatabase;
      onRestoreDatabase(restored);
      setFormCfg(restored.cfg);
      setConfirmRestoreName(null);
      onToast(`Database dipulihkan dari ${name}`);
    } catch {
      onToast('Gagal memulihkan database dari snapshot');
    }
  };

  const handleDeleteServerBackup = async (name: string) => {
    try {
      const res = await fetch(`/api/siap/backups/${encodeURIComponent(name)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      setBackups((prev) => prev.filter((b) => b.name !== name));
      onToast('Snapshot backup dihapus');
    } catch {
      onToast('Gagal menghapus snapshot');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Pengaturan dan Backup Database
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Kelola identitas resmi sekolah, tema tampilan, ekspor massal 8 pelayanan, serta pencadangan database server.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* School Identity Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Identitas sekolah
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            Dipakai otomatis pada kop surat dan laporan terpadu.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="cfg-sekolah"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Nama sekolah
              </label>
              <input
                id="cfg-sekolah"
                type="text"
                required
                value={formCfg.sekolah}
                onChange={(e) =>
                  setFormCfg((p) => ({ ...p, sekolah: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-kota"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Kota / Kabupaten
              </label>
              <input
                id="cfg-kota"
                type="text"
                required
                value={formCfg.kota}
                onChange={(e) =>
                  setFormCfg((p) => ({ ...p, kota: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-alamat"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Alamat (untuk kop surat)
              </label>
              <textarea
                id="cfg-alamat"
                rows={3}
                placeholder="Jalan, kelurahan, kode pos, nomor telepon"
                value={formCfg.alamat}
                onChange={(e) =>
                  setFormCfg((p) => ({ ...p, alamat: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cfg-kepsek"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Nama kepala sekolah
                </label>
                <input
                  id="cfg-kepsek"
                  type="text"
                  placeholder="Nama lengkap beserta gelar"
                  value={formCfg.kepsek}
                  onChange={(e) =>
                    setFormCfg((p) => ({ ...p, kepsek: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cfg-nip"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  NIP kepala sekolah
                </label>
                <input
                  id="cfg-nip"
                  type="text"
                  placeholder="18 digit NIP"
                  value={formCfg.nip}
                  onChange={(e) =>
                    setFormCfg((p) => ({ ...p, nip: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm font-mono-num text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110"
            >
              <Save className="h-4 w-4" />
              <span>Simpan identitas</span>
            </button>
          </form>
        </div>

        {/* Appearance & Backup Tools */}
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Tampilan antarmuka
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
              Pilih tema terang, gelap, atau ikuti pengaturan perangkat.
            </p>

            <div
              role="group"
              aria-label="Pilihan tema"
              className="inline-flex rounded-lg bg-slate-100 dark:bg-[#172935] p-1 gap-1"
            >
              {(
                [
                  { id: 'light', label: 'Terang' },
                  { id: 'dark', label: 'Gelap' },
                  { id: 'auto', label: 'Ikuti perangkat' },
                ] as { id: ThemeMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTheme(opt.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    themeMode === opt.id
                      ? 'bg-white dark:bg-[#0F212C] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Ekspor, impor, dan cadangan file lokal
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
              Unduh seluruh data ke format JSON atau 8 file CSV Excel, pulihkan cadangan lokal, atau reset ke data awal.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                <span>Unduh Backup (.json)</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Upload className="h-4 w-4" />
                <span>Pulihkan dari (.json)</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleFileChange}
              />

              <button
                type="button"
                onClick={handleExportAllCsv}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Ekspor Semua 8 CSV</span>
              </button>

              {confirmReset ? (
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                    loadBackups();
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Klik lagi untuk reset semua data</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 px-3.5 py-2 text-sm font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Kembalikan data contoh</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Server-Side Database Snapshot Manager */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Database className="h-4 w-4 text-[#0E7C86] dark:text-[#3DC0C8]" />
              <span>Snapshot Backup Database Server</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Buat titik pemulihan (snapshot) langsung di penyimpanan server untuk mengamankan seluruh 8 tabel layanan.
            </p>
          </div>

          <button
            type="button"
            disabled={creatingBackup}
            onClick={handleCreateServerBackup}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110 disabled:opacity-60 whitespace-nowrap"
          >
            <HardDriveDownload className="h-4 w-4" />
            <span>{creatingBackup ? 'Menyimpan...' : 'Buat Backup Sekarang'}</span>
          </button>
        </div>

        {loadingBackups ? (
          <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Memuat daftar snapshot...
          </div>
        ) : backups.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
            Belum ada snapshot backup di server. Klik "Buat Backup Sekarang" untuk menyimpan cadangan pertama.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Nama snapshot</th>
                  <th className="py-2.5 px-3">Waktu dibuat</th>
                  <th className="py-2.5 px-3">Ukuran</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {backups.map((b) => (
                  <tr key={b.name} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-3 font-mono-num text-xs font-semibold text-slate-900 dark:text-white">
                      {b.name}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                      {new Date(b.createdAt).toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                      {formatBytes(b.sizeBytes)}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={`/api/siap/backups/${encodeURIComponent(b.name)}/download`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Download className="h-3 w-3" />
                          <span>Unduh</span>
                        </a>
                        {confirmRestoreName === b.name ? (
                          <button
                            type="button"
                            onClick={() => handleRestoreServerBackup(b.name)}
                            className="rounded-md bg-[#0E7C86] dark:bg-[#3DC0C8] px-2.5 py-1 text-xs font-semibold text-white dark:text-[#06222A]"
                          >
                            Konfirmasi Pulihkan
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRestoreName(b.name)}
                            className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            Pulihkan
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteServerBackup(b.name)}
                          aria-label={`Hapus snapshot ${b.name}`}
                          className="rounded-md p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
