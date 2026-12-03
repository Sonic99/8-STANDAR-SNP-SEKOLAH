import React, { useRef } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { CsvColumn, downloadCsvTemplate, exportToCsv, mapCsvRows } from '../lib/csv';

interface CsvToolsProps<T> {
  moduleName: string;
  columns: CsvColumn<T>[];
  rows: T[];
  sampleRow?: Partial<T>;
  onImportRows: (parsedRows: Record<string, string>[]) => void;
  onToast: (msg: string) => void;
}

export function CsvTools<T>({
  moduleName,
  columns,
  rows,
  sampleRow,
  onImportRows,
  onToast,
}: CsvToolsProps<T>) {
  const fileRef = useRef<HTMLInputElement>(null);
  const slug = moduleName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const handleExport = () => {
    exportToCsv(`${slug}-export.csv`, columns, rows);
    onToast(`Data ${moduleName} diekspor ke CSV (${rows.length} baris)`);
  };

  const handleTemplate = () => {
    downloadCsvTemplate(`${slug}-templat.csv`, columns, sampleRow);
    onToast(`Templat CSV ${moduleName} diunduh`);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = mapCsvRows(text, columns);
      if (parsed.length === 0) {
        onToast('Berkas CSV kosong atau header kolom tidak sesuai');
        return;
      }
      onImportRows(parsed);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleTemplate}
        title={`Unduh templat CSV untuk ${moduleName}`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
      >
        <FileSpreadsheet className="h-3.5 w-3.5" />
        <span>Templat CSV</span>
      </button>

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        title={`Impor data ${moduleName} dari file CSV`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
      >
        <Upload className="h-3.5 w-3.5" />
        <span>Impor CSV</span>
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleFile}
      />

      <button
        type="button"
        onClick={handleExport}
        title={`Ekspor data ${moduleName} ke file CSV (Excel)`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Ekspor CSV</span>
      </button>
    </div>
  );
}
