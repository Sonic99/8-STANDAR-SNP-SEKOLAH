import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { formatShortDate, isoDate } from '../lib/defaults';
import type { CsvColumn } from '../lib/csv';
import type { SarprasItem, SarprasKondisi } from '../types/siap';
import { CsvTools } from './CsvTools';
import { Modal } from './Modal';

interface SarprasViewProps {
  items: SarprasItem[];
  onAdd: (item: Omit<SarprasItem, 'id'>) => void;
  onBulkImport: (items: Omit<SarprasItem, 'id'>[]) => void;
  onUpdate: (item: SarprasItem) => void;
  onDelete: (id: number) => void;
  onToast: (msg: string) => void;
}

const KONDISI_LIST: SarprasKondisi[] = ['Baik', 'Rusak Ringan', 'Rusak Berat'];

const CSV_COLS: CsvColumn<SarprasItem>[] = [
  { header: 'Kode Inventaris', key: 'kode' },
  { header: 'Nama Barang/Ruang', key: 'nama' },
  { header: 'Lokasi', key: 'lokasi' },
  { header: 'Jumlah', key: 'jumlah' },
  { header: 'Kondisi', key: 'kondisi' },
  { header: 'Tanggal Perolehan', key: 'tglPerolehan' },
];

export const SarprasView: React.FC<SarprasViewProps> = ({
  items,
  onAdd,
  onBulkImport,
  onUpdate,
  onDelete,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'Semua' | SarprasKondisi>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SarprasItem | null>(null);
  const [confirmDelId, setConfirmDelId] = useState<number | null>(null);

  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [jumlah, setJumlah] = useState('1');
  const [kondisi, setKondisi] = useState<SarprasKondisi>('Baik');
  const [tglPerolehan, setTglPerolehan] = useState(isoDate());

  const openAdd = () => {
    setEditing(null);
    setKode('KIB-B-');
    setNama('');
    setLokasi('');
    setJumlah('1');
    setKondisi('Baik');
    setTglPerolehan(isoDate());
    setModalOpen(true);
  };

  const openEdit = (item: SarprasItem) => {
    setEditing(item);
    setKode(item.kode);
    setNama(item.nama);
    setLokasi(item.lokasi);
    setJumlah(String(item.jumlah));
    setKondisi(item.kondisi);
    setTglPerolehan(item.tglPerolehan);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    const payload = {
      kode: kode.trim() || 'KIB-UMUM',
      nama: nama.trim(),
      lokasi: lokasi.trim() || '-',
      jumlah: Math.max(1, parseInt(jumlah || '1', 10) || 1),
      kondisi,
      tglPerolehan,
    };
    if (editing) onUpdate({ ...payload, id: editing.id });
    else onAdd(payload);
    setModalOpen(false);
  };

  const cycleKondisi = (item: SarprasItem) => {
    const next = KONDISI_LIST[(KONDISI_LIST.indexOf(item.kondisi) + 1) % KONDISI_LIST.length];
    onUpdate({ ...item, kondisi: next });
  };

  const handleImportRows = (rows: Record<string, string>[]) => {
    const valid = rows
      .filter((r) => (r.nama || '').trim())
      .map((r) => ({
        kode: (r.kode || 'KIB-IMP').trim(),
        nama: r.nama.trim(),
        lokasi: (r.lokasi || '-').trim(),
        jumlah: Math.max(1, parseInt(r.jumlah || '1', 10) || 1),
        kondisi: (KONDISI_LIST.includes(r.kondisi as SarprasKondisi)
          ? r.kondisi
          : 'Baik') as SarprasKondisi,
        tglPerolehan: r.tglPerolehan || isoDate(),
      }));
    if (valid.length === 0) {
      onToast('Tidak ada baris sarpras valid untuk diimpor');
      return;
    }
    onBulkImport(valid);
  };

  const totalUnit = items.reduce((acc, x) => acc + x.jumlah, 0);
  const unitBaik = items
    .filter((x) => x.kondisi === 'Baik')
    .reduce((acc, x) => acc + x.jumlah, 0);
  const unitPerbaikan = items
    .filter((x) => x.kondisi !== 'Baik')
    .reduce((acc, x) => acc + x.jumlah, 0);

  const q = query.trim().toLowerCase();
  const filtered = items.filter((x) => {
    const okF = filter === 'Semua' || x.kondisi === filter;
    const okQ = !q || `${x.kode} ${x.nama} ${x.lokasi}`.toLowerCase().includes(q);
    return okF && okQ;
  });

  const kondisiStyle = (k: SarprasKondisi) => {
    if (k === 'Baik') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
    }
    if (k === 'Rusak Ringan') {
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
    }
    return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Sarana dan Prasarana
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Inventaris barang (KIB), kondisi ruang belajar, dan pemeliharaan aset sekolah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CsvTools
            moduleName="Sarpras"
            columns={CSV_COLS}
            rows={filtered}
            sampleRow={{
              kode: 'KIB-B-0501',
              nama: 'Papan Tulis Kaca Ruang Kelas',
              lokasi: 'Kelas XII IPA 1',
              jumlah: 2,
              kondisi: 'Baik',
              tglPerolehan: isoDate(),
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
            <span>Tambah aset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total unit terdata
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {totalUnit}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {items.length} jenis barang
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Kondisi baik
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {unitBaik}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            siap pakai operasional
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Perlu pemeliharaan
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
            {unitPerbaikan}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            rusak ringan / berat
          </div>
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
              placeholder="Cari kode KIB, nama barang, atau lokasi..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#172935] py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0E7C86] dark:focus:border-[#3DC0C8] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#172935] p-1">
            {(['Semua', ...KONDISI_LIST] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === k
                    ? 'bg-white dark:bg-[#0F212C] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Tidak ada aset sarpras yang sesuai.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Kode KIB</th>
                  <th className="py-2.5 px-3">Nama barang / ruang</th>
                  <th className="py-2.5 px-3">Lokasi</th>
                  <th className="py-2.5 px-3">Jumlah</th>
                  <th className="py-2.5 px-3">Perolehan</th>
                  <th className="py-2.5 px-3">Kondisi</th>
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
                      {item.kode}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">
                      {item.nama}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300">
                      {item.lokasi}
                    </td>
                    <td className="py-3 px-3 text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                      {item.jumlah} unit
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formatShortDate(item.tglPerolehan)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => cycleKondisi(item)}
                        title="Klik untuk ubah kondisi"
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${kondisiStyle(
                          item.kondisi
                        )}`}
                      >
                        {item.kondisi}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${item.nama}`}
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
                            aria-label={`Hapus ${item.nama}`}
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
        title={editing ? 'Edit Aset Sarpras' : 'Tambah Aset Sarpras'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Kode inventaris (KIB)
              </label>
              <input
                type="text"
                required
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm font-mono-num text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Tanggal perolehan
              </label>
              <input
                type="date"
                required
                value={tglPerolehan}
                onChange={(e) => setTglPerolehan(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Nama barang / fasilitas
            </label>
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Komputer Lab TIK"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Lokasi ruang
              </label>
              <input
                type="text"
                required
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                placeholder="Lab / Kelas"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Jumlah
              </label>
              <input
                type="number"
                min={1}
                required
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Kondisi
              </label>
              <select
                value={kondisi}
                onChange={(e) => setKondisi(e.target.value as SarprasKondisi)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {KONDISI_LIST.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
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
