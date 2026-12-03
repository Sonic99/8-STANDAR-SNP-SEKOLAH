import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { formatRupiah, formatShortDate, isoDate } from '../lib/defaults';
import type { CsvColumn } from '../lib/csv';
import type {
  KeuanganItem,
  KeuanganJenis,
  KeuanganSpjStatus,
  KeuanganSumber,
} from '../types/siap';
import { CsvTools } from './CsvTools';
import { Modal } from './Modal';

interface KeuanganViewProps {
  items: KeuanganItem[];
  onAdd: (item: Omit<KeuanganItem, 'id'>) => void;
  onBulkImport: (items: Omit<KeuanganItem, 'id'>[]) => void;
  onUpdate: (item: KeuanganItem) => void;
  onDelete: (id: number) => void;
  onToast: (msg: string) => void;
}

const SUMBER_LIST: KeuanganSumber[] = ['BOS', 'BPOPP', 'Komite', 'Lainnya'];
const SPJ_LIST: KeuanganSpjStatus[] = ['Selesai', 'Proses', 'Belum'];

const CSV_COLS: CsvColumn<KeuanganItem>[] = [
  { header: 'Tanggal', key: 'tgl' },
  { header: 'Kode Rekening', key: 'kodeRek' },
  { header: 'Uraian Transaksi', key: 'uraian' },
  { header: 'Jenis', key: 'jenis' },
  { header: 'Sumber Dana', key: 'sumber' },
  { header: 'Nominal', key: 'nominal' },
  { header: 'Status SPJ', key: 'statusSpj' },
];

export const KeuanganView: React.FC<KeuanganViewProps> = ({
  items,
  onAdd,
  onBulkImport,
  onUpdate,
  onDelete,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'Semua' | KeuanganJenis>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KeuanganItem | null>(null);
  const [confirmDelId, setConfirmDelId] = useState<number | null>(null);

  const [tgl, setTgl] = useState(isoDate());
  const [kodeRek, setKodeRek] = useState('5.1.2.01');
  const [uraian, setUraian] = useState('');
  const [jenis, setJenis] = useState<KeuanganJenis>('Belanja');
  const [sumber, setSumber] = useState<KeuanganSumber>('BOS');
  const [nominal, setNominal] = useState('');
  const [statusSpj, setStatusSpj] = useState<KeuanganSpjStatus>('Proses');

  const openAdd = () => {
    setEditing(null);
    setTgl(isoDate());
    setKodeRek('5.1.2.01');
    setUraian('');
    setJenis('Belanja');
    setSumber('BOS');
    setNominal('');
    setStatusSpj('Proses');
    setModalOpen(true);
  };

  const openEdit = (item: KeuanganItem) => {
    setEditing(item);
    setTgl(item.tgl);
    setKodeRek(item.kodeRek);
    setUraian(item.uraian);
    setJenis(item.jenis);
    setSumber(item.sumber);
    setNominal(String(item.nominal));
    setStatusSpj(item.statusSpj);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uraian.trim()) return;
    const val = Math.max(0, parseInt(nominal.replace(/[^0-9]/g, '') || '0', 10));
    const payload = {
      tgl,
      kodeRek: kodeRek.trim() || '-',
      uraian: uraian.trim(),
      jenis,
      sumber,
      nominal: val,
      statusSpj,
    };
    if (editing) onUpdate({ ...payload, id: editing.id });
    else onAdd(payload);
    setModalOpen(false);
  };

  const cycleSpj = (item: KeuanganItem) => {
    const next = SPJ_LIST[(SPJ_LIST.indexOf(item.statusSpj) + 1) % SPJ_LIST.length];
    onUpdate({ ...item, statusSpj: next });
  };

  const handleImportRows = (rows: Record<string, string>[]) => {
    const valid = rows
      .filter((r) => (r.uraian || '').trim())
      .map((r) => ({
        tgl: r.tgl || isoDate(),
        kodeRek: (r.kodeRek || '-').trim(),
        uraian: r.uraian.trim(),
        jenis: (r.jenis === 'Penerimaan' ? 'Penerimaan' : 'Belanja') as KeuanganJenis,
        sumber: (SUMBER_LIST.includes(r.sumber as KeuanganSumber)
          ? r.sumber
          : 'BOS') as KeuanganSumber,
        nominal: Math.max(0, parseInt((r.nominal || '0').replace(/[^0-9]/g, ''), 10) || 0),
        statusSpj: (SPJ_LIST.includes(r.statusSpj as KeuanganSpjStatus)
          ? r.statusSpj
          : 'Proses') as KeuanganSpjStatus,
      }));
    if (valid.length === 0) {
      onToast('Tidak ada transaksi valid untuk diimpor');
      return;
    }
    onBulkImport(valid);
  };

  const totalMasuk = items
    .filter((x) => x.jenis === 'Penerimaan')
    .reduce((acc, x) => acc + x.nominal, 0);
  const totalBelanja = items
    .filter((x) => x.jenis === 'Belanja')
    .reduce((acc, x) => acc + x.nominal, 0);
  const saldo = totalMasuk - totalBelanja;

  const q = query.trim().toLowerCase();
  const filtered = items
    .filter((x) => {
      const okF = filter === 'Semua' || x.jenis === filter;
      const okQ = !q || `${x.kodeRek} ${x.uraian} ${x.sumber}`.toLowerCase().includes(q);
      return okF && okQ;
    })
    .sort((a, b) => (a.tgl < b.tgl ? 1 : -1));

  const spjStyle = (st: KeuanganSpjStatus) => {
    if (st === 'Selesai') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
    }
    if (st === 'Proses') {
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
    }
    return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Keuangan dan BOS
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Pelayanan Standar Pembiayaan: pencatatan RKAS, realisasi dana BOS/BPOPP, dan status SPJ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CsvTools
            moduleName="Keuangan"
            columns={CSV_COLS}
            rows={filtered}
            sampleRow={{
              tgl: isoDate(),
              kodeRek: '5.1.2.05',
              uraian: 'Pengadaan Alat Tulis Kantor',
              jenis: 'Belanja',
              sumber: 'BOS',
              nominal: 3500000,
              statusSpj: 'Selesai',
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
            <span>Catat transaksi</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total penerimaan
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {formatRupiah(totalMasuk)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            dana masuk tercatat
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total realisasi belanja
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatRupiah(totalBelanja)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            realisasi RKAS
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Saldo kas tersedia
          </div>
          <div
            className={`mt-1 font-display text-2xl font-bold tabular-nums ${
              saldo >= 0
                ? 'text-[#0E7C86] dark:text-[#3DC0C8]'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatRupiah(saldo)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            selisih penerimaan dan belanja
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
              placeholder="Cari kode rekening, uraian, atau sumber dana..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#172935] py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0E7C86] dark:focus:border-[#3DC0C8] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#172935] p-1">
            {(['Semua', 'Penerimaan', 'Belanja'] as const).map((j) => (
              <button
                key={j}
                type="button"
                onClick={() => setFilter(j)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === j
                    ? 'bg-white dark:bg-[#0F212C] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {j}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum ada transaksi keuangan yang sesuai.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Kode rek.</th>
                  <th className="py-2.5 px-3">Uraian</th>
                  <th className="py-2.5 px-3">Sumber</th>
                  <th className="py-2.5 px-3 text-right">Nominal</th>
                  <th className="py-2.5 px-3">Status SPJ</th>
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
                    <td className="py-3 px-3 font-mono-num text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {item.kodeRek}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {item.uraian}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.jenis}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {item.sumber}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono-num text-xs font-semibold whitespace-nowrap ${
                        item.jenis === 'Penerimaan'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {item.jenis === 'Penerimaan' ? '+' : '-'} {formatRupiah(item.nominal)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => cycleSpj(item)}
                        title="Klik untuk ubah status SPJ"
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${spjStyle(
                          item.statusSpj
                        )}`}
                      >
                        {item.statusSpj}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${item.uraian}`}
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
                            aria-label={`Hapus ${item.uraian}`}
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
        title={editing ? 'Edit Transaksi Keuangan' : 'Catat Transaksi Keuangan'}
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
                Kode rekening
              </label>
              <input
                type="text"
                required
                value={kodeRek}
                onChange={(e) => setKodeRek(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm font-mono-num text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Uraian transaksi
            </label>
            <input
              type="text"
              required
              value={uraian}
              onChange={(e) => setUraian(e.target.value)}
              placeholder="Contoh: Pengadaan alat praktikum fisika"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Jenis
              </label>
              <select
                value={jenis}
                onChange={(e) => setJenis(e.target.value as KeuanganJenis)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="Penerimaan">Penerimaan</option>
                <option value="Belanja">Belanja</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Sumber dana
              </label>
              <select
                value={sumber}
                onChange={(e) => setSumber(e.target.value as KeuanganSumber)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {SUMBER_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Nominal (Rp)
              </label>
              <input
                type="number"
                min={0}
                required
                value={nominal}
                onChange={(e) => setNominal(e.target.value)}
                placeholder="Contoh: 5000000"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm font-mono-num text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Status SPJ
              </label>
              <select
                value={statusSpj}
                onChange={(e) => setStatusSpj(e.target.value as KeuanganSpjStatus)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {SPJ_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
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
