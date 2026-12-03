import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { formatShortDate, isoDate } from '../lib/defaults';
import type { CsvColumn } from '../lib/csv';
import type {
  KurikulumItem,
  KurikulumJenis,
  KurikulumStatus,
} from '../types/siap';
import { CsvTools } from './CsvTools';
import { Modal } from './Modal';

interface KurikulumViewProps {
  items: KurikulumItem[];
  onAdd: (item: Omit<KurikulumItem, 'id'>) => void;
  onBulkImport: (items: Omit<KurikulumItem, 'id'>[]) => void;
  onUpdate: (item: KurikulumItem) => void;
  onDelete: (id: number) => void;
  onToast: (msg: string) => void;
}

const JENIS_LIST: KurikulumJenis[] = [
  'KOSP',
  'ATP/Modul Ajar',
  'Supervisi',
  'Asesmen',
  'Kelulusan',
];
const STATUS_LIST: KurikulumStatus[] = ['Lengkap', 'Proses', 'Revisi'];

const CSV_COLS: CsvColumn<KurikulumItem>[] = [
  { header: 'Tanggal', key: 'tgl' },
  { header: 'Jenis', key: 'jenis' },
  { header: 'Judul Dokumen', key: 'judul' },
  { header: 'Tingkat', key: 'tingkat' },
  { header: 'Penanggung Jawab', key: 'penanggungJawab' },
  { header: 'Status', key: 'status' },
];

export const KurikulumView: React.FC<KurikulumViewProps> = ({
  items,
  onAdd,
  onBulkImport,
  onUpdate,
  onDelete,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'Semua' | KurikulumStatus>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KurikulumItem | null>(null);
  const [confirmDelId, setConfirmDelId] = useState<number | null>(null);

  const [tgl, setTgl] = useState(isoDate());
  const [jenis, setJenis] = useState<KurikulumJenis>('KOSP');
  const [judul, setJudul] = useState('');
  const [tingkat, setTingkat] = useState('Semua Tingkat');
  const [pj, setPj] = useState('');
  const [status, setStatus] = useState<KurikulumStatus>('Proses');

  const openAdd = () => {
    setEditing(null);
    setTgl(isoDate());
    setJenis('KOSP');
    setJudul('');
    setTingkat('Semua Tingkat');
    setPj('');
    setStatus('Proses');
    setModalOpen(true);
  };

  const openEdit = (item: KurikulumItem) => {
    setEditing(item);
    setTgl(item.tgl);
    setJenis(item.jenis);
    setJudul(item.judul);
    setTingkat(item.tingkat);
    setPj(item.penanggungJawab);
    setStatus(item.status);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim()) return;
    const payload = {
      tgl,
      jenis,
      judul: judul.trim(),
      tingkat: tingkat.trim() || 'Semua Tingkat',
      penanggungJawab: pj.trim() || 'Tim Kurikulum',
      status,
    };
    if (editing) onUpdate({ ...payload, id: editing.id });
    else onAdd(payload);
    setModalOpen(false);
  };

  const cycleStatus = (item: KurikulumItem) => {
    const next = STATUS_LIST[(STATUS_LIST.indexOf(item.status) + 1) % STATUS_LIST.length];
    onUpdate({ ...item, status: next });
  };

  const handleImportRows = (rows: Record<string, string>[]) => {
    const valid = rows
      .filter((r) => (r.judul || '').trim())
      .map((r) => ({
        tgl: r.tgl || isoDate(),
        jenis: (JENIS_LIST.includes(r.jenis as KurikulumJenis)
          ? r.jenis
          : 'ATP/Modul Ajar') as KurikulumJenis,
        judul: r.judul.trim(),
        tingkat: r.tingkat || 'Semua Tingkat',
        penanggungJawab: r.penanggungJawab || 'Tim Kurikulum',
        status: (STATUS_LIST.includes(r.status as KurikulumStatus)
          ? r.status
          : 'Proses') as KurikulumStatus,
      }));
    if (valid.length === 0) {
      onToast('Tidak ada baris valid untuk diimpor');
      return;
    }
    onBulkImport(valid);
  };

  const q = query.trim().toLowerCase();
  const filtered = items
    .filter((x) => {
      const okF = filter === 'Semua' || x.status === filter;
      const okQ =
        !q || `${x.jenis} ${x.judul} ${x.tingkat} ${x.penanggungJawab}`.toLowerCase().includes(q);
      return okF && okQ;
    })
    .sort((a, b) => (a.tgl < b.tgl ? 1 : -1));

  const statusStyle = (st: KurikulumStatus) => {
    if (st === 'Lengkap') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
    }
    if (st === 'Proses') {
      return 'bg-[#D6EFF1] text-[#0E7C86] border-[#A7DDE1] dark:bg-[#113A40] dark:text-[#3DC0C8] dark:border-[#1E565E]';
    }
    return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Kurikulum dan Penilaian
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Pelayanan Standar Isi, Proses, Penilaian, dan Kelulusan (KOSP, Modul Ajar, Supervisi, Asesmen).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CsvTools
            moduleName="Kurikulum"
            columns={CSV_COLS}
            rows={filtered}
            sampleRow={{
              tgl: isoDate(),
              jenis: 'ATP/Modul Ajar',
              judul: 'Modul Ajar Bahasa Indonesia Kelas XI',
              tingkat: 'Kelas XI',
              penanggungJawab: 'Dra. Endang Sulistyowati, M.Pd.',
              status: 'Lengkap',
            }}
            onImportRows={handleImportRows}
            onToast={onToast}
          />
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah dokumen</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari jenis, judul dokumen, atau penanggung jawab..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#172935] py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0E7C86] dark:focus:border-[#3DC0C8] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#172935] p-1">
            {(['Semua', ...STATUS_LIST] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === st
                    ? 'bg-white dark:bg-[#0F212C] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum ada dokumen kurikulum yang sesuai.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Jenis</th>
                  <th className="py-2.5 px-3">Judul dokumen</th>
                  <th className="py-2.5 px-3">Tingkat</th>
                  <th className="py-2.5 px-3">Penanggung jawab</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {formatShortDate(item.tgl)}
                    </td>
                    <td className="py-3 px-3 text-xs font-semibold text-[#0E7C86] dark:text-[#3DC0C8] whitespace-nowrap">
                      {item.jenis}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">
                      {item.judul}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {item.tingkat}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300">
                      {item.penanggungJawab}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => cycleStatus(item)}
                        title="Klik untuk ubah status"
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${statusStyle(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${item.judul}`}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {confirmDelId === item.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(item.id);
                              setConfirmDelId(null);
                            }}
                            className="rounded-md bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                          >
                            Yakin?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelId(item.id)}
                            aria-label={`Hapus ${item.judul}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Dokumen Kurikulum' : 'Tambah Dokumen Kurikulum'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={tgl}
                onChange={(e) => setTgl(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Jenis dokumen
              </label>
              <select
                value={jenis}
                onChange={(e) => setJenis(e.target.value as KurikulumJenis)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {JENIS_LIST.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Judul dokumen / kegiatan
            </label>
            <input
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Jadwal Supervisi Akademik Semester Genap"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Tingkat / Fase
              </label>
              <input
                type="text"
                value={tingkat}
                onChange={(e) => setTingkat(e.target.value)}
                placeholder="Contoh: Kelas XI / Semua Tingkat"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as KurikulumStatus)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {STATUS_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Penanggung jawab
            </label>
            <input
              type="text"
              value={pj}
              onChange={(e) => setPj(e.target.value)}
              placeholder="Nama guru / wakasek"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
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
