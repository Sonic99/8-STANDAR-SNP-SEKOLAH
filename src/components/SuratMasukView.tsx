import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  DISPOSISI_OPTIONS,
  formatShortDate,
  isoDate,
  padAgenda,
} from '../lib/defaults';
import type { CsvColumn } from '../lib/csv';
import type { StatusMasuk, SuratMasuk } from '../types/siap';
import { CsvTools } from './CsvTools';
import { Modal } from './Modal';

interface SuratMasukViewProps {
  items: SuratMasuk[];
  onAdd: (item: Omit<SuratMasuk, 'id'>) => void;
  onBulkImport: (items: Omit<SuratMasuk, 'id'>[]) => void;
  onUpdate: (item: SuratMasuk) => void;
  onDelete: (id: number) => void;
  onToast: (msg: string) => void;
}

const STATUS_ORDER: StatusMasuk[] = ['Baru', 'Diproses', 'Selesai'];

const CSV_COLS: CsvColumn<SuratMasuk>[] = [
  { header: 'Tanggal', key: 'tgl' },
  { header: 'Asal Surat', key: 'asal' },
  { header: 'Perihal', key: 'perihal' },
  { header: 'Disposisi', key: 'tujuan' },
  { header: 'Status', key: 'status' },
];

export const SuratMasukView: React.FC<SuratMasukViewProps> = ({
  items,
  onAdd,
  onBulkImport,
  onUpdate,
  onDelete,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'Semua' | StatusMasuk>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SuratMasuk | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [formTgl, setFormTgl] = useState(isoDate());
  const [formAsal, setFormAsal] = useState('');
  const [formPerihal, setFormPerihal] = useState('');
  const [formTujuan, setFormTujuan] = useState(DISPOSISI_OPTIONS[0]);
  const [formStatus, setFormStatus] = useState<StatusMasuk>('Baru');

  const openAddModal = () => {
    setEditingItem(null);
    setFormTgl(isoDate());
    setFormAsal('');
    setFormPerihal('');
    setFormTujuan(DISPOSISI_OPTIONS[0]);
    setFormStatus('Baru');
    setModalOpen(true);
  };

  const openEditModal = (item: SuratMasuk) => {
    setEditingItem(item);
    setFormTgl(item.tgl);
    setFormAsal(item.asal);
    setFormPerihal(item.perihal);
    setFormTujuan(item.tujuan);
    setFormStatus(item.status);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAsal.trim() || !formPerihal.trim()) return;
    if (editingItem) {
      onUpdate({
        id: editingItem.id,
        tgl: formTgl,
        asal: formAsal.trim(),
        perihal: formPerihal.trim(),
        tujuan: formTujuan,
        status: formStatus,
      });
    } else {
      onAdd({
        tgl: formTgl,
        asal: formAsal.trim(),
        perihal: formPerihal.trim(),
        tujuan: formTujuan,
        status: formStatus,
      });
    }
    setModalOpen(false);
  };

  const cycleStatus = (item: SuratMasuk) => {
    const nextIdx = (STATUS_ORDER.indexOf(item.status) + 1) % STATUS_ORDER.length;
    onUpdate({ ...item, status: STATUS_ORDER[nextIdx] });
  };

  const handleImportRows = (rows: Record<string, string>[]) => {
    const valid = rows
      .filter((r) => (r.asal || '').trim() && (r.perihal || '').trim())
      .map((r) => ({
        tgl: r.tgl || isoDate(),
        asal: r.asal.trim(),
        perihal: r.perihal.trim(),
        tujuan: (r.tujuan || DISPOSISI_OPTIONS[0]).trim(),
        status: (STATUS_ORDER.includes(r.status as StatusMasuk)
          ? r.status
          : 'Baru') as StatusMasuk,
      }));
    if (valid.length === 0) {
      onToast('Tidak ada baris surat masuk valid untuk diimpor');
      return;
    }
    onBulkImport(valid);
  };

  const q = query.trim().toLowerCase();
  const filtered = items
    .filter((x) => {
      const matchFilter = filter === 'Semua' || x.status === filter;
      const matchQuery =
        !q ||
        `${x.asal} ${x.perihal} ${x.tujuan} A-${padAgenda(x.id)}`
          .toLowerCase()
          .includes(q);
      return matchFilter && matchQuery;
    })
    .sort((a, b) => (a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : b.id - a.id));

  const statusStyle = (status: StatusMasuk) => {
    if (status === 'Baru') {
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
    }
    if (status === 'Diproses') {
      return 'bg-[#D6EFF1] text-[#0E7C86] border-[#A7DDE1] dark:bg-[#113A40] dark:text-[#3DC0C8] dark:border-[#1E565E]';
    }
    return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Surat Masuk
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Buku agenda surat masuk dan disposisi. Klik status untuk mengubah tahapannya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CsvTools
            moduleName="Surat-Masuk"
            columns={CSV_COLS}
            rows={filtered}
            sampleRow={{
              tgl: isoDate(),
              asal: 'Dinas Pendidikan Provinsi Jawa Timur',
              perihal: 'Undangan rapat koordinasi',
              tujuan: 'Kepala Sekolah',
              status: 'Baru',
            }}
            onImportRows={handleImportRows}
            onToast={onToast}
          />
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110 transition-all whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Catat surat masuk</span>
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
              placeholder="Cari asal surat, perihal, atau disposisi..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#172935] py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0E7C86] dark:focus:border-[#3DC0C8] focus:outline-none"
            />
          </div>

          <div
            role="group"
            aria-label="Filter status surat masuk"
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
              Tidak ada surat masuk yang sesuai dengan pencarian.
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Catat surat pertama</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">No. agenda</th>
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Asal surat</th>
                  <th className="py-2.5 px-3">Perihal</th>
                  <th className="py-2.5 px-3">Disposisi</th>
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
                    <td className="py-3 px-3 font-mono-num text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      A-{padAgenda(item.id)}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {formatShortDate(item.tgl)}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">
                      {item.asal}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                      {item.perihal}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {item.tujuan}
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
                          aria-label={`Edit surat dari ${item.asal}`}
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
                            aria-label={`Hapus surat dari ${item.asal}`}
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
        title={editingItem ? 'Edit Surat Masuk' : 'Catat Surat Masuk'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="sm-tgl"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Tanggal diterima
            </label>
            <input
              id="sm-tgl"
              type="date"
              required
              value={formTgl}
              onChange={(e) => setFormTgl(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="sm-asal"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Asal surat
            </label>
            <input
              id="sm-asal"
              type="text"
              required
              placeholder="Contoh: Dinas Pendidikan Provinsi Jawa Timur"
              value={formAsal}
              onChange={(e) => setFormAsal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="sm-perihal"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Perihal
            </label>
            <input
              id="sm-perihal"
              type="text"
              required
              placeholder="Isi pokok surat"
              value={formPerihal}
              onChange={(e) => setFormPerihal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sm-tujuan"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Disposisi ke
              </label>
              <select
                id="sm-tujuan"
                value={formTujuan}
                onChange={(e) => setFormTujuan(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              >
                {DISPOSISI_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sm-status"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Status
              </label>
              <select
                id="sm-status"
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as StatusMasuk)}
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
