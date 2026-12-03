import React, { useState } from 'react';
import { FolderOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { formatShortDate, isoDate, KATEGORI_ARSIP } from '../lib/defaults';
import type { CsvColumn } from '../lib/csv';
import type { ArsipDoc } from '../types/siap';
import { CsvTools } from './CsvTools';
import { Modal } from './Modal';

interface ArsipViewProps {
  items: ArsipDoc[];
  onAdd: (item: Omit<ArsipDoc, 'id'>) => void;
  onBulkImport: (items: Omit<ArsipDoc, 'id'>[]) => void;
  onUpdate: (item: ArsipDoc) => void;
  onDelete: (id: number) => void;
  onToast: (msg: string) => void;
}

const CSV_COLS: CsvColumn<ArsipDoc>[] = [
  { header: 'Nama Berkas', key: 'nama' },
  { header: 'Kategori', key: 'kat' },
  { header: 'Tanggal', key: 'tgl' },
];

export const ArsipView: React.FC<ArsipViewProps> = ({
  items,
  onAdd,
  onBulkImport,
  onUpdate,
  onDelete,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [selectedKat, setSelectedKat] = useState<string>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ArsipDoc | null>(null);
  const [confirmDelId, setConfirmDelId] = useState<number | null>(null);

  const [formNama, setFormNama] = useState('');
  const [formKat, setFormKat] = useState(KATEGORI_ARSIP[0]);
  const [formTgl, setFormTgl] = useState(isoDate());

  const openAdd = () => {
    setEditing(null);
    setFormNama('');
    setFormKat(selectedKat !== 'Semua' ? selectedKat : KATEGORI_ARSIP[0]);
    setFormTgl(isoDate());
    setModalOpen(true);
  };

  const openEdit = (doc: ArsipDoc) => {
    setEditing(doc);
    setFormNama(doc.nama);
    setFormKat(doc.kat);
    setFormTgl(doc.tgl);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNama.trim()) return;
    if (editing) {
      onUpdate({
        id: editing.id,
        nama: formNama.trim(),
        kat: formKat,
        tgl: formTgl,
      });
    } else {
      onAdd({
        nama: formNama.trim(),
        kat: formKat,
        tgl: formTgl,
      });
    }
    setModalOpen(false);
  };

  const handleImportRows = (rows: Record<string, string>[]) => {
    const valid = rows
      .filter((r) => (r.nama || '').trim())
      .map((r) => ({
        nama: r.nama.trim(),
        kat: KATEGORI_ARSIP.includes(r.kat) ? r.kat : KATEGORI_ARSIP[0],
        tgl: r.tgl || isoDate(),
      }));
    if (valid.length === 0) {
      onToast('Tidak ada berkas arsip valid untuk diimpor');
      return;
    }
    onBulkImport(valid);
  };

  const q = query.trim().toLowerCase();
  const filtered = items
    .filter((x) => {
      const matchKat = selectedKat === 'Semua' || x.kat === selectedKat;
      const matchQ = !q || `${x.nama} ${x.kat}`.toLowerCase().includes(q);
      return matchKat && matchQ;
    })
    .sort((a, b) => (a.tgl < b.tgl ? 1 : -1));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Arsip Dokumen
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Catatan berkas sekolah per kategori untuk memudahkan pencarian arsip tata usaha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CsvTools
            moduleName="Arsip-Dokumen"
            columns={CSV_COLS}
            rows={filtered}
            sampleRow={{
              nama: 'SK Panitia Penilaian Akhir Semester',
              kat: 'SK dan Penugasan',
              tgl: isoDate(),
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
            <span>Catat berkas</span>
          </button>
        </div>
      </div>

      {/* Category Folder Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {KATEGORI_ARSIP.map((kat) => {
          const count = items.filter((x) => x.kat === kat).length;
          const active = selectedKat === kat;
          return (
            <button
              key={kat}
              type="button"
              onClick={() => setSelectedKat(active ? 'Semua' : kat)}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                active
                  ? 'border-[#0E7C86] dark:border-[#3DC0C8] bg-[#D6EFF1]/50 dark:bg-[#113A40]/70'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0E7C86] dark:text-[#3DC0C8]">
                <FolderOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {kat}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {count} berkas
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama berkas..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#172935] py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0E7C86] dark:focus:border-[#3DC0C8] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setSelectedKat('Semua')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedKat === 'Semua'
                ? 'bg-[#0E7C86] dark:bg-[#3DC0C8] text-white dark:text-[#06222A]'
                : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Tampilkan semua ({items.length})
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum ada berkas di kategori ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Nama berkas</th>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <FolderOpen className="h-4 w-4 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {doc.nama}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {doc.kat}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {formatShortDate(doc.tgl)}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(doc)}
                          aria-label={`Edit berkas ${doc.nama}`}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {confirmDelId === doc.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(doc.id);
                              setConfirmDelId(null);
                            }}
                            className="rounded-md bg-rose-600 px-2 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            Yakin?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelId(doc.id)}
                            aria-label={`Hapus berkas ${doc.nama}`}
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
        title={editing ? 'Edit Berkas Arsip' : 'Catat Berkas Arsip'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="ar-nama"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Nama berkas
            </label>
            <input
              id="ar-nama"
              type="text"
              required
              placeholder="Contoh: SK Panitia Ujian Sekolah"
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="ar-kat"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Kategori
              </label>
              <select
                id="ar-kat"
                value={formKat}
                onChange={(e) => setFormKat(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              >
                {KATEGORI_ARSIP.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ar-tgl"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Tanggal berkas
              </label>
              <input
                id="ar-tgl"
                type="date"
                required
                value={formTgl}
                onChange={(e) => setFormTgl(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
            </div>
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
