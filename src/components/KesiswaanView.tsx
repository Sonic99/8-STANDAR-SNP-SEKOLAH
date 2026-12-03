import React, { useState } from 'react';
import { GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
import { formatShortDate, isoDate } from '../lib/defaults';
import type { CsvColumn } from '../lib/csv';
import type { MutasiSiswa, TingkatSiswa } from '../types/siap';
import { CsvTools } from './CsvTools';
import { Modal } from './Modal';

interface KesiswaanViewProps {
  siswa: TingkatSiswa[];
  mutasi: MutasiSiswa[];
  onUpdateSiswa: (updated: TingkatSiswa[]) => void;
  onAddMutasi: (item: Omit<MutasiSiswa, 'id'>) => void;
  onBulkImportMutasi: (items: Omit<MutasiSiswa, 'id'>[]) => void;
  onDeleteMutasi: (id: number) => void;
  onToast: (msg: string) => void;
}

const MUTASI_CSV_COLS: CsvColumn<MutasiSiswa>[] = [
  { header: 'Tanggal', key: 'tgl' },
  { header: 'Jenis', key: 'jenis' },
  { header: 'Tingkat/Kelas', key: 'kelas' },
  { header: 'Keterangan', key: 'keterangan' },
];

export const KesiswaanView: React.FC<KesiswaanViewProps> = ({
  siswa,
  mutasi,
  onUpdateSiswa,
  onAddMutasi,
  onBulkImportMutasi,
  onDeleteMutasi,
  onToast,
}) => {
  const [editSiswaOpen, setEditSiswaOpen] = useState(false);
  const [draftSiswa, setDraftSiswa] = useState<TingkatSiswa[]>(siswa);

  const [mutasiOpen, setMutasiOpen] = useState(false);
  const [mTgl, setMTgl] = useState(isoDate());
  const [mJenis, setMJenis] = useState<'Masuk' | 'Keluar'>('Masuk');
  const [mKelas, setMKelas] = useState('Kelas X');
  const [mKet, setMKet] = useState('');
  const [confirmDelId, setConfirmDelId] = useState<number | null>(null);

  const totalSiswa = siswa.reduce((acc, s) => acc + s.laki + s.perempuan, 0);
  const totalRombel = siswa.reduce((acc, s) => acc + s.rombel, 0);
  const mutasiMasuk = mutasi.filter((m) => m.jenis === 'Masuk').length;
  const mutasiKeluar = mutasi.filter((m) => m.jenis === 'Keluar').length;

  const openEditSiswa = () => {
    setDraftSiswa(siswa.map((s) => ({ ...s })));
    setEditSiswaOpen(true);
  };

  const handleSaveSiswa = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSiswa(draftSiswa);
    setEditSiswaOpen(false);
  };

  const handleSaveMutasi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mKet.trim()) return;
    onAddMutasi({
      tgl: mTgl,
      jenis: mJenis,
      kelas: mKelas,
      keterangan: mKet.trim(),
    });
    setMKet('');
    setMutasiOpen(false);
  };

  const handleImportMutasi = (rows: Record<string, string>[]) => {
    const valid = rows
      .filter((r) => (r.keterangan || '').trim())
      .map((r) => ({
        tgl: r.tgl || isoDate(),
        jenis: (r.jenis === 'Keluar' ? 'Keluar' : 'Masuk') as 'Masuk' | 'Keluar',
        kelas: (r.kelas || 'Kelas X').trim(),
        keterangan: r.keterangan.trim(),
      }));
    if (valid.length === 0) {
      onToast('Tidak ada data mutasi valid untuk diimpor');
      return;
    }
    onBulkImportMutasi(valid);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Kesiswaan
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Ringkasan jumlah peserta didik per tingkat, rombongan belajar, dan catatan mutasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CsvTools
            moduleName="Mutasi-Siswa"
            columns={MUTASI_CSV_COLS}
            rows={mutasi}
            sampleRow={{
              tgl: isoDate(),
              jenis: 'Masuk',
              kelas: 'Kelas X',
              keterangan: 'Pindah masuk dari SMAN 1 Malang',
            }}
            onImportRows={handleImportMutasi}
            onToast={onToast}
          />
          <button
            type="button"
            onClick={openEditSiswa}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Pencil className="h-4 w-4" />
            <span>Ubah data siswa</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMTgl(isoDate());
              setMJenis('Masuk');
              setMKelas('Kelas X');
              setMKet('');
              setMutasiOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Catat mutasi</span>
          </button>
        </div>
      </div>

      {/* 4-column KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Peserta didik
          </div>
          <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {totalSiswa}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            seluruh tingkat
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Rombongan belajar
          </div>
          <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {totalRombel}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            kelas aktif
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mutasi masuk
          </div>
          <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {mutasiMasuk}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            tercatat semester ini
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mutasi keluar
          </div>
          <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {mutasiKeluar}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            tercatat semester ini
          </div>
        </div>
      </div>

      {/* 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Komposisi per tingkat
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Perbandingan peserta didik laki-laki dan perempuan.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0E7C86] dark:bg-[#3DC0C8]" />
                Laki-laki
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#D98A2B] dark:bg-[#E8AE56]" />
                Perempuan
              </span>
            </div>
          </div>

          <div className="space-y-5">
            {siswa.map((t) => {
              const total = t.laki + t.perempuan || 1;
              const pctL = (t.laki / total) * 100;
              const pctP = (t.perempuan / total) * 100;
              return (
                <div key={t.tingkat}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {t.tingkat}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {t.laki + t.perempuan} siswa · {t.rombel} rombel
                    </span>
                  </div>
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full bg-[#0E7C86] dark:bg-[#3DC0C8]"
                      style={{ width: `${pctL}%` }}
                    />
                    <div
                      className="h-full bg-[#D98A2B] dark:bg-[#E8AE56]"
                      style={{ width: `${pctP}%` }}
                    />
                  </div>
                  <div className="mt-1 flex justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>L {t.laki}</span>
                    <span>P {t.perempuan}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Mutasi terbaru
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">
            Catatan siswa pindah masuk dan keluar.
          </p>

          {mutasi.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Belum ada catatan mutasi siswa.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {mutasi
                .slice()
                .sort((a, b) => (a.tgl < b.tgl ? 1 : -1))
                .map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start gap-3 py-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mt-0.5">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        Pindah {m.jenis.toLowerCase()} · {m.kelas}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {m.keterangan} · {formatShortDate(m.tgl)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-semibold ${
                          m.jenis === 'Masuk'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {m.jenis}
                      </span>
                      {confirmDelId === m.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteMutasi(m.id);
                            setConfirmDelId(null);
                          }}
                          className="rounded-md bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white"
                        >
                          Yakin?
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDelId(m.id)}
                          aria-label="Hapus catatan mutasi"
                          className="rounded-md p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Siswa per Tingkat Modal */}
      <Modal
        open={editSiswaOpen}
        title="Ubah Data Siswa per Tingkat"
        onClose={() => setEditSiswaOpen(false)}
      >
        <form onSubmit={handleSaveSiswa} className="space-y-4">
          {draftSiswa.map((row, idx) => (
            <div
              key={row.tingkat}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-2.5"
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {row.tingkat}
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    Rombel
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.rombel}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value || '0', 10));
                      setDraftSiswa((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, rombel: val } : x))
                      );
                    }}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-2.5 py-1.5 text-sm tabular-nums text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    Laki-laki
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.laki}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value || '0', 10));
                      setDraftSiswa((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, laki: val } : x))
                      );
                    }}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-2.5 py-1.5 text-sm tabular-nums text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    Perempuan
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.perempuan}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value || '0', 10));
                      setDraftSiswa((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, perempuan: val } : x))
                      );
                    }}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-2.5 py-1.5 text-sm tabular-nums text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditSiswaOpen(false)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A]"
            >
              Simpan
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Mutasi Modal */}
      <Modal
        open={mutasiOpen}
        title="Catat Mutasi Siswa"
        onClose={() => setMutasiOpen(false)}
      >
        <form onSubmit={handleSaveMutasi} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Tanggal mutasi
              </label>
              <input
                type="date"
                required
                value={mTgl}
                onChange={(e) => setMTgl(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Jenis mutasi
              </label>
              <select
                value={mJenis}
                onChange={(e) => setMJenis(e.target.value as 'Masuk' | 'Keluar')}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="Masuk">Masuk</option>
                <option value="Keluar">Keluar</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Tingkat / Kelas
            </label>
            <select
              value={mKelas}
              onChange={(e) => setMKelas(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="Kelas X">Kelas X</option>
              <option value="Kelas XI">Kelas XI</option>
              <option value="Kelas XII">Kelas XII</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Keterangan
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Pindah masuk dari SMAN 2 Surabaya"
              value={mKet}
              onChange={(e) => setMKet(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMutasiOpen(false)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A]"
            >
              Simpan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
