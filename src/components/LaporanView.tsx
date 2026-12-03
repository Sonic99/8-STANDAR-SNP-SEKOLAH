import React, { useMemo, useState } from 'react';
import { Copy, Download, FileSpreadsheet, Printer } from 'lucide-react';
import { exportToCsv } from '../lib/csv';
import {
  calcEks,
  daysUntil,
  formatLongDate,
  formatRupiah,
  getEksCategory,
  getTahunPelajaran,
  isoDate,
  STANDAR_EKS,
} from '../lib/defaults';
import type { SiapDatabase } from '../types/siap';

interface LaporanViewProps {
  db: SiapDatabase;
  onToast: (msg: string) => void;
}

interface SummaryCsvRow {
  bidang: string;
  indikator: string;
  capaian: string;
  catatan: string;
}

export const LaporanView: React.FC<LaporanViewProps> = ({ db, onToast }) => {
  const [sections, setSections] = useState({
    surat: true,
    gtk: true,
    siswa: true,
    kurikulum: true,
    sarpras: true,
    keuangan: true,
    humas: true,
    arsipEks: true,
    tindak: true,
  });

  const eksStats = useMemo(() => calcEks(db.eks), [db.eks]);
  const cat = getEksCategory(eksStats.avg);

  const reportText = useMemo(() => {
    const lines: string[] = [];

    lines.push('LAPORAN TERPADU 8 STANDAR PELAYANAN ADMINISTRASI SEKOLAH');
    lines.push(`${db.cfg.sekolah} — Tahun Pelajaran ${getTahunPelajaran()}`);
    lines.push(`Disusun pada ${formatLongDate(isoDate())}`);
    lines.push('');

    if (sections.surat) {
      const selesaiMasuk = db.masuk.filter((x) => x.status === 'Selesai').length;
      const terkirimKeluar = db.keluar.filter((x) => x.status !== 'Draft').length;
      lines.push('1. Pelayanan Persuratan');
      lines.push(
        `- Surat masuk tercatat: ${db.masuk.length} (${selesaiMasuk} selesai ditindaklanjuti)`
      );
      lines.push(
        `- Surat keluar tercatat: ${db.keluar.length} (${terkirimKeluar} sudah dikirim/ditandatangani)`
      );
      lines.push('');
    }

    if (sections.gtk) {
      const pns = db.gtk.filter((x) => x.s === 'PNS').length;
      const pppk = db.gtk.filter((x) => x.s === 'PPPK').length;
      const gtt = db.gtk.filter((x) => x.s === 'GTT').length;
      const ptt = db.gtk.filter((x) => x.s === 'PTT').length;
      const kgbSoon = db.gtk.filter((x) => x.k && daysUntil(x.k) <= 90).length;
      lines.push('2. Pelayanan Kepegawaian (GTK)');
      lines.push(
        `- Jumlah GTK: ${db.gtk.length} orang (PNS ${pns}, PPPK ${pppk}, GTT ${gtt}, PTT ${ptt})`
      );
      lines.push(`- Jadwal KGB dalam 90 hari ke depan: ${kgbSoon} orang`);
      lines.push('');
    }

    if (sections.siswa) {
      const totalSiswa = db.siswa.reduce((acc, s) => acc + s.laki + s.perempuan, 0);
      const totalRombel = db.siswa.reduce((acc, s) => acc + s.rombel, 0);
      const mMasuk = db.mutasi.filter((m) => m.jenis === 'Masuk').length;
      const mKeluar = db.mutasi.filter((m) => m.jenis === 'Keluar').length;
      lines.push('3. Pelayanan Kesiswaan');
      lines.push(
        `- Jumlah peserta didik: ${totalSiswa} siswa dalam ${totalRombel} rombongan belajar`
      );
      lines.push(`- Mutasi tercatat: ${mMasuk} masuk, ${mKeluar} keluar`);
      lines.push('');
    }

    if (sections.kurikulum) {
      const lengkap = db.kurikulum.filter((k) => k.status === 'Lengkap').length;
      lines.push('4. Pelayanan Kurikulum dan Penilaian');
      lines.push(
        `- Perangkat & dokumen terdata: ${db.kurikulum.length} item (${lengkap} lengkap)`
      );
      lines.push('');
    }

    if (sections.sarpras) {
      const totalUnit = db.sarpras.reduce((acc, s) => acc + s.jumlah, 0);
      const unitBaik = db.sarpras
        .filter((s) => s.kondisi === 'Baik')
        .reduce((acc, s) => acc + s.jumlah, 0);
      const unitPerbaikan = totalUnit - unitBaik;
      lines.push('5. Pelayanan Sarana dan Prasarana');
      lines.push(
        `- Total aset terdata: ${totalUnit} unit (${db.sarpras.length} jenis barang)`
      );
      lines.push(`- Kondisi baik: ${unitBaik} unit, perlu perbaikan: ${unitPerbaikan} unit`);
      lines.push('');
    }

    if (sections.keuangan) {
      const masukDana = db.keuangan
        .filter((k) => k.jenis === 'Penerimaan')
        .reduce((acc, k) => acc + k.nominal, 0);
      const belanjaDana = db.keuangan
        .filter((k) => k.jenis === 'Belanja')
        .reduce((acc, k) => acc + k.nominal, 0);
      const spjSelesai = db.keuangan.filter((k) => k.statusSpj === 'Selesai').length;
      lines.push('6. Pelayanan Keuangan dan BOS');
      lines.push(`- Total penerimaan: ${formatRupiah(masukDana)}`);
      lines.push(`- Total belanja RKAS: ${formatRupiah(belanjaDana)}`);
      lines.push(`- Saldo kas tercatat: ${formatRupiah(masukDana - belanjaDana)}`);
      lines.push(`- Kelengkapan SPJ: ${spjSelesai} dari ${db.keuangan.length} transaksi selesai`);
      lines.push('');
    }

    if (sections.humas) {
      const humasSelesai = db.humas.filter((h) => h.status === 'Selesai').length;
      lines.push('7. Pelayanan Humas dan Layanan Umum');
      lines.push(
        `- Layanan tamu, legalisir & kemitraan: ${db.humas.length} layanan (${humasSelesai} selesai)`
      );
      lines.push('');
    }

    if (sections.arsipEks) {
      lines.push('8. Pelayanan Arsip dan Evaluasi 8 Standar (EKS)');
      lines.push(`- Berkas arsip digital/fisik terdata: ${db.arsip.length} berkas`);
      lines.push(`- Capaian EKS keseluruhan: ${eksStats.avg}% (${cat.label})`);
      eksStats.per.forEach((p, idx) => {
        lines.push(
          `  ${idx + 1}. ${p.n.replace('Standar ', '')}: ${p.pct}% (${p.done}/${p.total} dokumen)`
        );
      });
      lines.push('');
    }

    if (sections.tindak) {
      lines.push('Rencana Tindak Lanjut Prioritas:');
      const lowest = [...eksStats.per].sort((a, b) => a.pct - b.pct).slice(0, 3);
      lowest.forEach((p) => {
        const missing: string[] = [];
        const def = STANDAR_EKS[p.index];
        if (def) {
          def.d.forEach((docName, j) => {
            if (!db.eks[`${p.index}-${j}`]) missing.push(docName);
          });
        }
        lines.push(
          `- ${p.n}: ${
            missing.length
              ? `lengkapi ${missing.join(', ')}`
              : 'pertahankan kelengkapan dokumen'
          }`
        );
      });
    }

    return lines.join('\n');
  }, [db, eksStats, cat.label, sections]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      onToast('Laporan disalin ke clipboard');
    } catch {
      onToast('Gagal menyalin otomatis. Blok teks laporan lalu tekan Ctrl+C');
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan-8-Pelayanan-${isoDate()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Berkas laporan (.txt) diunduh');
  };

  const handleExportCsvSummary = () => {
    const totalSiswa = db.siswa.reduce((a, s) => a + s.laki + s.perempuan, 0);
    const totalUnit = db.sarpras.reduce((a, s) => a + s.jumlah, 0);
    const masukDana = db.keuangan
      .filter((k) => k.jenis === 'Penerimaan')
      .reduce((a, k) => a + k.nominal, 0);
    const belanjaDana = db.keuangan
      .filter((k) => k.jenis === 'Belanja')
      .reduce((a, k) => a + k.nominal, 0);

    const rows: SummaryCsvRow[] = [
      {
        bidang: '1. Persuratan',
        indikator: 'Surat Masuk & Keluar',
        capaian: `${db.masuk.length} masuk / ${db.keluar.length} keluar`,
        catatan: `${db.masuk.filter((x) => x.status === 'Baru').length} surat baru belum disposisi`,
      },
      {
        bidang: '2. Kepegawaian GTK',
        indikator: 'Jumlah Guru & Tendik',
        capaian: `${db.gtk.length} pegawai`,
        catatan: `${db.gtk.filter((x) => x.k && daysUntil(x.k) <= 90).length} KGB dalam 90 hari`,
      },
      {
        bidang: '3. Kesiswaan',
        indikator: 'Peserta Didik Aktif',
        capaian: `${totalSiswa} siswa`,
        catatan: `${db.mutasi.length} catatan mutasi`,
      },
      {
        bidang: '4. Kurikulum',
        indikator: 'Dokumen Kurikulum & Asesmen',
        capaian: `${db.kurikulum.length} dokumen`,
        catatan: `${db.kurikulum.filter((k) => k.status === 'Lengkap').length} lengkap`,
      },
      {
        bidang: '5. Sarana & Prasarana',
        indikator: 'Inventaris KIB',
        capaian: `${totalUnit} unit`,
        catatan: `${db.sarpras.filter((s) => s.kondisi !== 'Baik').length} item perlu pemeliharaan`,
      },
      {
        bidang: '6. Keuangan & BOS',
        indikator: 'Saldo Kas RKAS',
        capaian: formatRupiah(masukDana - belanjaDana),
        catatan: `Realisasi belanja ${formatRupiah(belanjaDana)}`,
      },
      {
        bidang: '7. Humas & Layanan',
        indikator: 'Layanan Publik & Tamu',
        capaian: `${db.humas.length} layanan`,
        catatan: `${db.humas.filter((h) => h.status === 'Selesai').length} selesai`,
      },
      {
        bidang: '8. Arsip & Mutu EKS',
        indikator: 'Capaian 8 Standar Nasional',
        capaian: `${eksStats.avg}% (${cat.label})`,
        catatan: `${db.arsip.length} berkas terarsip`,
      },
    ];

    exportToCsv(
      `rekap-8-pelayanan-${isoDate()}.csv`,
      [
        { header: 'Bidang Pelayanan', key: 'bidang' },
        { header: 'Indikator Utama', key: 'indikator' },
        { header: 'Capaian', key: 'capaian' },
        { header: 'Catatan', key: 'catatan' },
      ],
      rows
    );
    onToast('Rekap 8 Pelayanan diekspor ke CSV (Excel)');
  };

  const sectionItems: { key: keyof typeof sections; label: string }[] = [
    { key: 'surat', label: '1. Persuratan' },
    { key: 'gtk', label: '2. Kepegawaian (GTK)' },
    { key: 'siswa', label: '3. Kesiswaan' },
    { key: 'kurikulum', label: '4. Kurikulum & Penilaian' },
    { key: 'sarpras', label: '5. Sarana & Prasarana' },
    { key: 'keuangan', label: '6. Keuangan & BOS' },
    { key: 'humas', label: '7. Humas & Layanan Umum' },
    { key: 'arsipEks', label: '8. Arsip & Capaian EKS 8 Standar' },
    { key: 'tindak', label: 'Rencana tindak lanjut' },
  ];

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Laporan Terpadu 8 Pelayanan
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Susun laporan lengkap seluruh standar pelayanan administrasi dalam format teks, CSV Excel, atau cetak PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsvSummary}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Ekspor CSV</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Unduh (.txt)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak / PDF</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110 whitespace-nowrap"
          >
            <Copy className="h-4 w-4" />
            <span>Salin laporan</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="no-print lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Bagian laporan
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            Pilih bidang pelayanan yang ingin disertakan.
          </p>

          <div className="space-y-2.5">
            {sectionItems.map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-3 cursor-pointer select-none text-sm text-slate-800 dark:text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={sections[item.key]}
                  onChange={(e) =>
                    setSections((prev) => ({
                      ...prev,
                      [item.key]: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded accent-[#0E7C86] dark:accent-[#3DC0C8]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="print-only-area rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-slate-900 p-6 sm:p-8 shadow-xs">
            <div className="text-center border-b-2 border-slate-800 pb-3 mb-5 leading-snug">
              <div className="text-xs uppercase tracking-wide">
                Pemerintah Provinsi Jawa Timur · Dinas Pendidikan
              </div>
              <div className="text-base font-bold uppercase">{db.cfg.sekolah}</div>
              {db.cfg.alamat && (
                <div className="text-xs text-slate-600">{db.cfg.alamat}</div>
              )}
            </div>

            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed m-0">
              {reportText}
            </pre>

            <div className="mt-8 ml-auto w-60 text-sm">
              <div>
                {db.cfg.kota || 'Surabaya'}, {formatLongDate(isoDate())}
              </div>
              <div>Kepala Sekolah,</div>
              <div className="h-12" />
              <div className="font-bold underline">
                {db.cfg.kepsek || '........................'}
              </div>
              {db.cfg.nip && <div className="text-xs">NIP {db.cfg.nip}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
