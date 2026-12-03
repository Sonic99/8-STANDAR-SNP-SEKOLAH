import React, { useState } from 'react';
import { BarChart3, ChevronDown, Clock } from 'lucide-react';
import {
  calcEks,
  getEksCategory,
  getTahunPelajaran,
  STANDAR_EKS,
} from '../lib/defaults';

interface EksViewProps {
  eks: Record<string, boolean>;
  onToggleItem: (key: string, checked: boolean) => void;
  onNavigateLaporan: () => void;
}

export const EksView: React.FC<EksViewProps> = ({
  eks,
  onToggleItem,
  onNavigateLaporan,
}) => {
  const [openIndices, setOpenIndices] = useState<Record<number, boolean>>({ 2: true });
  const stats = calcEks(eks);
  const category = getEksCategory(stats.avg);
  const lowestThree = [...stats.per].sort((a, b) => a.pct - b.pct).slice(0, 3);

  const toggleSection = (idx: number) => {
    setOpenIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const barTone = (pct: number) => {
    if (pct >= 85) return 'bg-emerald-600 dark:bg-emerald-500';
    if (pct >= 70) return 'bg-[#0E7C86] dark:bg-[#3DC0C8]';
    if (pct >= 50) return 'bg-amber-500';
    return 'bg-rose-600 dark:bg-rose-500';
  };

  const textTone = (pct: number) => {
    if (pct >= 85) return 'text-emerald-700 dark:text-emerald-400';
    if (pct >= 70) return 'text-[#0E7C86] dark:text-[#3DC0C8]';
    if (pct >= 50) return 'text-amber-700 dark:text-amber-400';
    return 'text-rose-700 dark:text-rose-400';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Evaluasi Kinerja Sekolah
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Tandai dokumen bukti yang sudah lengkap. Capaian tiap standar dihitung otomatis · Tahun Pelajaran {getTahunPelajaran()}.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateLaporan}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110 whitespace-nowrap"
        >
          <BarChart3 className="h-4 w-4" />
          <span>Susun laporan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: 8 Standar Accordions */}
        <div className="lg:col-span-8 space-y-3">
          {STANDAR_EKS.map((standar, idx) => {
            const per = stats.per[idx];
            const isOpen = !!openIndices[idx];
            return (
              <div
                key={standar.n}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
                      {idx + 1}. {standar.n}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs font-semibold tabular-nums ${textTone(
                          per.pct
                        )}`}
                      >
                        {per.done}/{per.total} dokumen · {per.pct}%
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </div>
                  <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${barTone(
                        per.pct
                      )}`}
                      style={{ width: `${per.pct}%` }}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-3 space-y-1">
                    {standar.d.map((docLabel, docIdx) => {
                      const key = `${idx}-${docIdx}`;
                      const checked = !!eks[key];
                      return (
                        <label
                          key={key}
                          className="flex items-start gap-3 py-1.5 cursor-pointer select-none text-sm text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => onToggleItem(key, e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded accent-[#0E7C86] dark:accent-[#3DC0C8]"
                          />
                          <span className={checked ? 'text-slate-900 dark:text-white' : ''}>
                            {docLabel}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Overall Score & Priority Improvements */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Capaian keseluruhan
            </div>
            <div className="mt-2 font-display text-5xl font-bold text-slate-900 dark:text-white tabular-nums">
              {stats.avg}%
            </div>
            <div
              className={`mt-1.5 text-sm font-semibold ${textTone(stats.avg)}`}
            >
              {category.label}
            </div>
            <div className="mt-4 h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${barTone(stats.avg)}`}
                style={{ width: `${stats.avg}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Prioritas perbaikan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">
              Tiga standar dengan capaian paling rendah saat ini.
            </p>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {lowestThree.map((p) => {
                const missing = p.total - p.done;
                return (
                  <div
                    key={p.n}
                    className="flex items-start gap-3 py-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mt-0.5">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {p.n}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {missing > 0
                          ? `${missing} dokumen belum lengkap`
                          : 'Semua dokumen lengkap'}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold tabular-nums shrink-0 mt-0.5 ${textTone(
                        p.pct
                      )}`}
                    >
                      {p.pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
