import React, { useRef, useState } from 'react';
import { Copy, Printer, Save } from 'lucide-react';
import {
  formatLongDate,
  getTahunPelajaran,
  isoDate,
  LETTER_TEMPLATES,
  nextNomorSurat,
} from '../lib/defaults';
import type {
  LetterTemplateId,
  SchoolConfig,
  SuratKeluar,
} from '../types/siap';

interface BuatSuratViewProps {
  cfg: SchoolConfig;
  keluar: SuratKeluar[];
  onSaveKeluar: (item: Omit<SuratKeluar, 'id'>) => void;
  onToast: (msg: string) => void;
}

export const BuatSuratView: React.FC<BuatSuratViewProps> = ({
  cfg,
  keluar,
  onSaveKeluar,
  onToast,
}) => {
  const [tplId, setTplId] = useState<LetterTemplateId>('keterangan');
  const [fields, setFields] = useState<Record<string, string>>({
    no: nextNomorSurat(keluar),
    tgl: isoDate(),
  });
  const paperRef = useRef<HTMLDivElement>(null);

  const tpl = LETTER_TEMPLATES[tplId];
  const tahunPelajaran = getTahunPelajaran();

  const updateField = (key: string, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  };

  const valOrPlaceholder = (value: string | undefined) => {
    if (value && value.trim()) {
      return <span className="font-bold">{value}</span>;
    }
    return <span className="text-slate-400">........</span>;
  };

  const handleSaveToKeluar = () => {
    const no = (fields.no || '').trim() || nextNomorSurat(keluar);
    const tgl = fields.tgl || isoDate();
    const tujuan = (fields.tujuanx || '').trim() || tpl.tujuan;
    const namaSuffix = fields.nama && fields.nama.trim() ? ` - ${fields.nama.trim()}` : '';
    onSaveKeluar({
      tgl,
      no,
      tujuan,
      perihal: `${tpl.label}${namaSuffix}`,
      jenis: tpl.jenis,
      status: 'Draft',
    });
    setFields({
      no: nextNomorSurat([...keluar, { no }]),
      tgl: isoDate(),
    });
  };

  const handleCopyText = async () => {
    const text = paperRef.current?.innerText || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      onToast('Teks surat disalin ke clipboard');
    } catch {
      onToast('Gagal menyalin otomatis. Blok teks surat lalu tekan Ctrl+C');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Buat Surat
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Isi data di kolom kiri, pratinjau dokumen resmi langsung berubah di kanan.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form Editor */}
        <div className="no-print lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5 space-y-4">
          <div>
            <label
              htmlFor="bs-tpl"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Jenis surat
            </label>
            <select
              id="bs-tpl"
              value={tplId}
              onChange={(e) => setTplId(e.target.value as LetterTemplateId)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
            >
              {(Object.keys(LETTER_TEMPLATES) as LetterTemplateId[]).map((k) => (
                <option key={k} value={k}>
                  {LETTER_TEMPLATES[k].label}
                </option>
              ))}
            </select>
          </div>

          {tpl.fields.map((f) => (
            <div key={f.key}>
              <label
                htmlFor={`bs-${f.key}`}
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {f.label}
              </label>
              {f.type === 'textarea' ? (
                <textarea
                  id={`bs-${f.key}`}
                  rows={3}
                  placeholder={f.placeholder}
                  value={fields[f.key] || ''}
                  onChange={(e) => updateField(f.key, e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0E7C86] focus:outline-none"
                />
              ) : (
                <input
                  id={`bs-${f.key}`}
                  type="text"
                  placeholder={f.placeholder}
                  value={fields[f.key] || ''}
                  onChange={(e) => updateField(f.key, e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0E7C86] focus:outline-none"
                />
              )}
            </div>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="bs-no"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Nomor surat
              </label>
              <input
                id="bs-no"
                type="text"
                value={fields.no || ''}
                onChange={(e) => updateField('no', e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm font-mono-num text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="bs-tgl"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Tanggal surat
              </label>
              <input
                id="bs-tgl"
                type="date"
                value={fields.tgl || ''}
                onChange={(e) => updateField('tgl', e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#0E7C86] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleSaveToKeluar}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110 whitespace-nowrap"
            >
              <Save className="h-4 w-4" />
              <span>Simpan ke Surat Keluar</span>
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Copy className="h-4 w-4" />
              <span>Salin teks</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak / PDF</span>
            </button>
          </div>
        </div>

        {/* Live Paper Preview */}
        <div className="lg:col-span-7">
          <div
            ref={paperRef}
            className="print-only-area rounded-md border border-slate-300 dark:border-slate-700 bg-white text-[#16181a] p-7 sm:p-10 shadow-sm text-[14px] leading-relaxed"
            style={{ fontFamily: "'Times New Roman', Times, serif" }}
          >
            {/* Kop Surat */}
            <div className="text-center border-b-4 border-double border-[#16181a] pb-3 mb-5 leading-snug">
              <div className="text-sm">PEMERINTAH PROVINSI JAWA TIMUR</div>
              <div className="text-sm">DINAS PENDIDIKAN</div>
              <div className="text-lg font-bold tracking-wide uppercase">
                {cfg.sekolah}
              </div>
              <div className="text-xs">
                {cfg.alamat
                  ? cfg.alamat
                  : 'Alamat sekolah dapat dilengkapi pada menu Pengaturan'}
              </div>
            </div>

            {tplId === 'keterangan' && (
              <div>
                <h4 className="text-center font-bold underline text-[15px] mb-0.5">
                  SURAT KETERANGAN
                </h4>
                <div className="text-center mb-4">
                  Nomor: {valOrPlaceholder(fields.no)}
                </div>
                <p className="mb-3 text-justify">
                  Yang bertanda tangan di bawah ini, Kepala {cfg.sekolah}, menerangkan bahwa:
                </p>
                <table className="mb-3 ml-5 border-collapse">
                  <tbody>
                    <tr>
                      <td className="pr-4 py-0.5">Nama</td>
                      <td className="py-0.5">: {valOrPlaceholder(fields.nama)}</td>
                    </tr>
                    <tr>
                      <td className="pr-4 py-0.5">NISN</td>
                      <td className="py-0.5">: {valOrPlaceholder(fields.nisn)}</td>
                    </tr>
                    <tr>
                      <td className="pr-4 py-0.5">Kelas</td>
                      <td className="py-0.5">: {valOrPlaceholder(fields.kelas)}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="mb-3 text-justify">
                  adalah benar peserta didik aktif pada {cfg.sekolah} Tahun Pelajaran{' '}
                  {tahunPelajaran}. Surat keterangan ini dibuat untuk keperluan{' '}
                  {valOrPlaceholder(fields.keperluan)}.
                </p>
                <p className="mb-3 text-justify">
                  Demikian surat keterangan ini dibuat agar dapat dipergunakan sebagaimana mestinya.
                </p>
              </div>
            )}

            {tplId === 'rekomendasi' && (
              <div>
                <h4 className="text-center font-bold underline text-[15px] mb-0.5">
                  SURAT REKOMENDASI
                </h4>
                <div className="text-center mb-4">
                  Nomor: {valOrPlaceholder(fields.no)}
                </div>
                <p className="mb-3">
                  Kepada Yth.
                  <br />
                  {valOrPlaceholder(fields.tujuanx)}
                </p>
                <p className="mb-3 text-justify">
                  Kepala {cfg.sekolah} dengan ini memberikan rekomendasi kepada:
                </p>
                <table className="mb-3 ml-5 border-collapse">
                  <tbody>
                    <tr>
                      <td className="pr-4 py-0.5">Nama</td>
                      <td className="py-0.5">: {valOrPlaceholder(fields.nama)}</td>
                    </tr>
                    <tr>
                      <td className="pr-4 py-0.5">Kelas</td>
                      <td className="py-0.5">: {valOrPlaceholder(fields.kelas)}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="mb-3 text-justify">
                  Berdasarkan pengamatan sekolah, yang bersangkutan layak direkomendasikan karena{' '}
                  {valOrPlaceholder(fields.catatan)}.
                </p>
                <p className="mb-3 text-justify">
                  Demikian surat rekomendasi ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.
                </p>
              </div>
            )}

            {tplId === 'dispensasi' && (
              <div>
                <h4 className="text-center font-bold underline text-[15px] mb-0.5">
                  SURAT DISPENSASI
                </h4>
                <div className="text-center mb-4">
                  Nomor: {valOrPlaceholder(fields.no)}
                </div>
                <p className="mb-3 text-justify">
                  Kepala {cfg.sekolah} memberikan dispensasi kepada peserta didik:
                </p>
                <table className="mb-3 ml-5 border-collapse">
                  <tbody>
                    <tr>
                      <td className="pr-4 py-0.5">Nama</td>
                      <td className="py-0.5">: {valOrPlaceholder(fields.nama)}</td>
                    </tr>
                    <tr>
                      <td className="pr-4 py-0.5">Kelas</td>
                      <td className="py-0.5">: {valOrPlaceholder(fields.kelas)}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="mb-3 text-justify">
                  untuk tidak mengikuti kegiatan belajar mengajar pada{' '}
                  {valOrPlaceholder(fields.waktu)} dengan alasan{' '}
                  {valOrPlaceholder(fields.alasan)}.
                </p>
                <p className="mb-3 text-justify">
                  Bapak/Ibu guru diharapkan memberikan kesempatan untuk menyusul materi dan penilaian yang terlewat. Demikian surat dispensasi ini dibuat untuk dipergunakan sebagaimana mestinya.
                </p>
              </div>
            )}

            {tplId === 'tugas' && (
              <div>
                <h4 className="text-center font-bold underline text-[15px] mb-0.5">
                  SURAT TUGAS
                </h4>
                <div className="text-center mb-4">
                  Nomor: {valOrPlaceholder(fields.no)}
                </div>
                <p className="mb-3 text-justify">
                  Kepala {cfg.sekolah} memberikan tugas kepada:
                </p>
                <table className="mb-3 ml-5 border-collapse">
                  <tbody>
                    <tr>
                      <td className="pr-4 py-0.5">Nama</td>
                      <td className="py-0.5">: {valOrPlaceholder(fields.nama)}</td>
                    </tr>
                    <tr>
                      <td className="pr-4 py-0.5">Jabatan</td>
                      <td className="py-0.5">: {valOrPlaceholder(fields.jabatan)}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="mb-3 text-justify">
                  untuk {valOrPlaceholder(fields.tugas)}, bertempat di{' '}
                  {valOrPlaceholder(fields.tempat)}.
                </p>
                <p className="mb-3 text-justify">
                  Yang bersangkutan diminta melaksanakan tugas dengan penuh tanggung jawab dan melaporkan hasilnya kepada Kepala Sekolah.
                </p>
              </div>
            )}

            {/* Signature block */}
            <div className="mt-7 ml-auto w-64 text-left">
              <div>
                {cfg.kota || 'Surabaya'}, {formatLongDate(fields.tgl)}
              </div>
              <div>Kepala Sekolah,</div>
              <div className="h-14" />
              <div className="underline font-bold">
                {cfg.kepsek ? cfg.kepsek : '........................'}
              </div>
              {cfg.nip && <div>NIP {cfg.nip}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
