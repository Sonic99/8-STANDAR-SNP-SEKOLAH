import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  daysUntil,
  formatShortDate,
  getInitials,
} from '../lib/defaults';
import type { CsvColumn } from '../lib/csv';
import type { GtkJenis, GtkMember, GtkStatus } from '../types/siap';
import { CsvTools } from './CsvTools';
import { Modal } from './Modal';

interface GtkViewProps {
  items: GtkMember[];
  onAdd: (item: Omit<GtkMember, 'id'>) => void;
  onBulkImport: (items: Omit<GtkMember, 'id'>[]) => void;
  onUpdate: (item: GtkMember) => void;
  onDelete: (id: number) => void;
  onToast: (msg: string) => void;
}

const GTK_FILTERS = ['Semua', 'Guru', 'Tendik', 'PNS', 'PPPK', 'GTT', 'PTT'] as const;
const STATUS_LIST: GtkStatus[] = ['PNS', 'PPPK', 'GTT', 'PTT'];

const CSV_COLS: CsvColumn<GtkMember>[] = [
  { header: 'Nama', key: 'n' },
  { header: 'Jabatan', key: 'j' },
  { header: 'Jenis', key: 't' },
  { header: 'Status', key: 's' },
  { header: 'Unit atau Mapel', key: 'u' },
  { header: 'KGB Berikutnya', key: 'k' },
];

export const GtkView: React.FC<GtkViewProps> = ({
  items,
  onAdd,
  onBulkImport,
  onUpdate,
  onDelete,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof GTK_FILTERS)[number]>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GtkMember | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [formN, setFormN] = useState('');
  const [formJ, setFormJ] = useState('');
  const [formT, setFormT] = useState<GtkJenis>('Guru');
  const [formS, setFormS] = useState<GtkStatus>('PNS');
  const [formU, setFormU] = useState('');
  const [formK, setFormK] = useState('');

  const openAdd = () => {
    setEditing(null);
    setFormN('');
    setFormJ('');
    setFormT('Guru');
    setFormS('PNS');
    setFormU('');
    setFormK('');
    setModalOpen(true);
  };

  const openEdit = (g: GtkMember) => {
    setEditing(g);
    setFormN(g.n);
    setFormJ(g.j);
    setFormT(g.t);
    setFormS(g.s);
    setFormU(g.u);
    setFormK(g.k || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formN.trim() || !formJ.trim()) return;
    const payload = {
      n: formN.trim(),
      j: formJ.trim(),
      t: formT,
      s: formS,
      u: formU.trim() || '-',
      k: formK.trim() ? formK.trim() : null,
    };
    if (editing) {
      onUpdate({ ...payload, id: editing.id });
    } else {
      onAdd(payload);
    }
    setModalOpen(false);
  };

  const handleImportRows = (rows: Record<string, string>[]) => {
    const valid = rows
      .filter((r) => (r.n || '').trim())
      .map((r) => ({
        n: r.n.trim(),
        j: (r.j || 'Guru Mata Pelajaran').trim(),
        t: (r.t === 'Tendik' ? 'Tendik' : 'Guru') as GtkJenis,
        s: (STATUS_LIST.includes(r.s as GtkStatus) ? r.s : 'PNS') as GtkStatus,
        u: (r.u || '-').trim(),
        k: r.k && r.k.trim() ? r.k.trim() : null,
      }));
    if (valid.length === 0) {
      onToast('Tidak ada data GTK valid untuk diimpor');
      return;
    }
    onBulkImport(valid);
  };

  const q = query.trim().toLowerCase();
  const filtered = items.filter((g) => {
    const matchFilter = filter === 'Semua' || g.t === filter || g.s === filter;
    const matchQ = !q || `${g.n} ${g.j} ${g.u}`.toLowerCase().includes(q);
    return matchFilter && matchQ;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Data GTK
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Guru dan tenaga kependidikan beserta jadwal kenaikan gaji berkala (KGB).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CsvTools
            moduleName="Data-GTK"
            columns={CSV_COLS}
            rows={filtered}
            sampleRow={{
              n: 'Siti Aminah, S.Pd.',
              j: 'Guru Mata Pelajaran',
              t: 'Guru',
              s: 'PNS',
              u: 'Kimia',
              k: '2027-03-01',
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
            <span>Tambah GTK</span>
          </button>
        </div>
      </div>

      {/* 4-column status KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATUS_LIST.map((st) => (
          <div
            key={st}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {st}
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {items.filter((x) => x.s === st).length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              pegawai terdata
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, jabatan, atau mata pelajaran..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#172935] py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0E7C86] dark:focus:border-[#3DC0C8] focus:outline-none"
            />
          </div>

          <div
            role="group"
            aria-label="Filter GTK"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#172935] p-1"
          >
            {GTK_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === f
                    ? 'bg-white dark:bg-[#0F212C] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Tidak ada data GTK yang sesuai.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Nama</th>
                  <th className="py-2.5 px-3">Jabatan</th>
                  <th className="py-2.5 px-3">Unit atau mapel</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">KGB berikutnya</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((g) => {
                  const days = g.k ? daysUntil(g.k) : null;
                  return (
                    <tr
                      key={g.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D6EFF1] dark:bg-[#113A40] text-xs font-bold text-[#0E7C86] dark:text-[#3DC0C8]">
                            {getInitials(g.n)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {g.n}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {g.t}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        {g.j}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {g.u}
                      </td>
                      <td className="py-3 px-3 text-xs font-semibold whitespace-nowrap">
                        <span
                          className={
                            g.s === 'PNS'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : g.s === 'PPPK'
                              ? 'text-[#0E7C86] dark:text-[#3DC0C8]'
                              : 'text-slate-600 dark:text-slate-400'
                          }
                        >
                          {g.s}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap tabular-nums">
                        {g.k && days !== null ? (
                          <div className="flex items-center gap-2">
                            <span className="text-slate-700 dark:text-slate-300">
                              {formatShortDate(g.k)}
                            </span>
                            <span className="text-slate-400" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={`font-semibold ${
                                days <= 30
                                  ? 'text-rose-700 dark:text-rose-400'
                                  : days <= 90
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {days <= 0 ? 'Jatuh tempo' : `${days} hari`}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">
                            Tidak berlaku
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(g)}
                            aria-label={`Edit ${g.n}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {confirmDeleteId === g.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                onDelete(g.id);
                                setConfirmDeleteId(null);
                              }}
                              className="rounded-md bg-rose-600 px-2 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              Yakin?
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(g.id)}
                              aria-label={`Hapus ${g.n}`}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Data GTK' : 'Tambah GTK'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="gtk-n"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Nama lengkap dan gelar
            </label>
            <input
              id="gtk-n"
              type="text"
              required
              value={formN}
              onChange={(e) => setFormN(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="gtk-j"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Jabatan
            </label>
            <input
              id="gtk-j"
              type="text"
              required
              placeholder="Contoh: Guru Mata Pelajaran"
              value={formJ}
              onChange={(e) => setFormJ(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="gtk-t"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Jenis
              </label>
              <select
                id="gtk-t"
                value={formT}
                onChange={(e) => setFormT(e.target.value as GtkJenis)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              >
                <option value="Guru">Guru</option>
                <option value="Tendik">Tendik</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="gtk-s"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Status kepegawaian
              </label>
              <select
                id="gtk-s"
                value={formS}
                onChange={(e) => setFormS(e.target.value as GtkStatus)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              >
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="gtk-u"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Unit atau mata pelajaran
              </label>
              <input
                id="gtk-u"
                type="text"
                placeholder="Contoh: Matematika"
                value={formU}
                onChange={(e) => setFormU(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gtk-k"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                KGB berikutnya (opsional)
              </label>
              <input
                id="gtk-k"
                type="date"
                value={formK}
                onChange={(e) => setFormK(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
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
