import React, { useState } from 'react';
import { FilePlus2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  formatShortDate,
  isoDate,
  JENIS_SURAT_OPTIONS,
  nextNomorSurat,
} from '../lib/defaults';
import type { CsvColumn } from '../lib/csv';
import type { StatusKeluar, SuratKeluar } from '../types/siap';
import { CsvTools } from './CsvTools';
import { Modal } from './Modal';

interface SuratKeluarViewProps {
  items: SuratKeluar[];
  onAdd: (item: Omit<SuratKeluar, 'id'>) => void;
  onBulkImport: (items: Omit<SuratKeluar, 'id'>[]) => void;
  onUpdate: (item: SuratKeluar) => void;
  onDelete: (id: number) => void;
  onNavigateBuatSurat: () => void;
  onToast: (msg: string) => void;
}

const STATUS_ORDER: StatusKeluar[] = ['Draft', 'Terkirim', 'Ditandatangani'];

const CSV_COLS: CsvColumn<SuratKeluar>[] = [
  { header: 'Nomor Surat', key: 'no' },
  { header: 'Tanggal', key: 'tgl' },
  { header: 'Tujuan', key: 'tujuan' },
  { header: 'Perihal', key: 'perihal' },
  { header: 'Jenis', key: 'jenis' },
  { header: 'Status', key: 'status' },
];

export const SuratKeluarView: React.FC<SuratKeluarViewProps> = ({
  items,
  onAdd,
  onBulkImport,
  onUpdate,
  onDelete,
  onNavigateBuatSurat,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'Semua' | StatusKeluar>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SuratKeluar | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [formNo, setFormNo] = useState('');
  const [formTgl, setFormTgl] = useState(isoDate());
  const [formTujuan, setFormTujuan] = useState('');
  const [formPerihal, setFormPerihal] = useState('');
  const [formJenis, setFormJenis] = useState(JENIS_SURAT_OPTIONS[0]);
  const [formStatus, setFormStatus] = useState<StatusKeluar>('Draft');

  const openAddModal = () => {
    setEditingItem(null);
    setFormNo(nextNomorSurat(items));
    setFormTgl(isoDate());
    setFormTujuan('');
    setFormPerihal('');
    setFormJenis(JENIS_SURAT_OPTIONS[0]);
    setFormStatus('Draft');
    setModalOpen(true);
  };

  const openEditModal = (item: SuratKeluar) => {
    setEditingItem(item);
    setFormNo(item.no);
    setFormTgl(item.tgl);
    setFormTujuan(item.tujuan);
    setFormPerihal(item.perihal);
    setFormJenis(item.jenis);
    setFormStatus(item.status);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNo.trim() || !formTujuan.trim() || !formPerihal.trim()) return;
    if (editingItem) {
      onUpdate({
        id: editingItem.id,
        no: formNo.trim(),
        tgl: formTgl,
        tujuan: formTujuan.trim(),
        perihal: formPerihal.trim(),
        jenis: formJenis,
        status: formStatus,
      });
    } else {
      onAdd({
        no: formNo.trim(),
        tgl: formTgl,
        tujuan: formTujuan.trim(),
        perihal: formPerihal.trim(),
        jenis: formJenis,
        status: formStatus,
      });
    }
    setModalOpen(false);
  };

  const cycleStatus = (item: SuratKeluar) => {
    const nextIdx = (STATUS_ORDER.indexOf(item.status) + 1) % STATUS_ORDER.length;
    onUpdate({ ...item, status: STATUS_ORDER[nextIdx] });
  };

  const handleImportRows = (rows: Record<string, string>[]) => {
    const valid = rows
      .filter((r) => (r.tujuan || '').trim() && (r.perihal || '').trim())
      .map((r, idx) => ({
        no: (r.no || `421.3/IMP-${idx + 1}/${new Date().getFullYear()}`).trim(),
        tgl: r.tgl || isoDate(),
        tujuan: r.tujuan.trim(),
        perihal: r.perihal.trim(),
        jenis: (r.jenis || 'Lainnya').trim(),
        status: (STATUS_ORDER.includes(r.status as StatusKeluar)
          ? r.status
          : 'Draft') as StatusKeluar,
      }));
    if (valid.length === 0) {
      onToast('Tidak ada baris surat keluar valid untuk diimpor');
      return;
    }
    onBulkImport(valid);
  };

  const q = query.trim().toLowerCase();
  const filtered = items
    .filter((x) => {
      const matchFilter = filter === 'Semua' || x.status === filter;
      const matchQuery =
        !q || `${x.no} ${x.tujuan} ${x.perihal} ${x.jenis}`.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    })
    .sort((a, b) => (a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : b.id - a.id));

  const statusStyle = (status: StatusKeluar) => {
    if (status === 'Draft') {
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    }
    if (status === 'Terkirim') {
      return 'bg-[#D6EFF1] text-[#0E7C86] border-[#A7DDE1] dark:bg-[#113A40] dark:text-[#3DC0C8] dark:border-[#1E565E]';
    }
    return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Surat Keluar
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Daftar surat keluar dengan penomoran otomatis yang berurutan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CsvTools
            moduleName="Surat-Keluar"
            columns={CSV_COLS}
            rows={filtered}
            sampleRow={{
              no: nextNomorSurat(items),
              tgl: isoDate(),
              tujuan: 'Dinas Pendidikan Surabaya',
              perihal: 'Laporan bulanan sekolah',
              jenis: 'Lainnya',
              status: 'Draft',
            }}
            onImportRows={handleImportRows}
            onToast={onToast}
          />
          <button
            type="button"
            onClick={onNavigateBuatSurat}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Buat dari templat</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Catat surat keluar</span>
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
              placeholder="Cari nomor surat, tujuan, atau perihal..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#172935] py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0E7C86] dark:focus:border-[#3DC0C8] focus:outline-none"
            />
          </div>

          <div
            role="group"
            aria-label="Filter status surat keluar"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#172935] p-1"
          >
            {(['Semua', ...STATUS_ORDER] as const).map((st) => (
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
          <div className="py-12 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Tidak ada surat keluar yang sesuai.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Nomor surat</th>
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Tujuan</th>
                  <th className="py-2.5 px-3">Perihal</th>
                  <th className="py-2.5 px-3">Jenis</th>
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
                    <td className="py-3 px-3 font-mono-num text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {item.no}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {formatShortDate(item.tgl)}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">
                      {item.tujuan}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                      {item.perihal}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {item.jenis}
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
                          onClick={() => openEditModal(item)}
                          aria-label={`Edit surat ${item.no}`}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {confirmDeleteId === item.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-md bg-rose-600 px-2 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            Yakin?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Hapus surat ${item.no}`}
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
        title={editingItem ? 'Edit Surat Keluar' : 'Catat Surat Keluar'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sk-no"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Nomor surat
              </label>
              <input
                id="sk-no"
                type="text"
                required
                value={formNo}
                onChange={(e) => setFormNo(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm font-mono-num text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="sk-tgl"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Tanggal surat
              </label>
              <input
                id="sk-tgl"
                type="date"
                required
                value={formTgl}
                onChange={(e) => setFormTgl(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sk-tujuan"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Tujuan
            </label>
            <input
              id="sk-tujuan"
              type="text"
              required
              placeholder="Instansi atau perorangan"
              value={formTujuan}
              onChange={(e) => setFormTujuan(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="sk-perihal"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Perihal
            </label>
            <input
              id="sk-perihal"
              type="text"
              required
              value={formPerihal}
              onChange={(e) => setFormPerihal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sk-jenis"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Jenis surat
              </label>
              <select
                id="sk-jenis"
                value={formJenis}
                onChange={(e) => setFormJenis(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              >
                {JENIS_SURAT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sk-status"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Status
              </label>
              <select
                id="sk-status"
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as StatusKeluar)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              >
                {STATUS_ORDER.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110"
            >
              Simpan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
