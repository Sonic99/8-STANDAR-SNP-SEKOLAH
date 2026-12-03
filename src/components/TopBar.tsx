import React from 'react';
import { FilePlus2, Menu, Moon, Sun } from 'lucide-react';
import type { RouteId } from '../types/siap';
import { ROUTE_TITLES } from './Sidebar';

interface TopBarProps {
  currentRoute: RouteId;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onNavigateBuatSurat: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentRoute,
  isDark,
  onToggleTheme,
  onOpenMobileMenu,
  onNavigateBuatSurat,
}) => {
  return (
    <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111E28]/95 backdrop-blur px-4 sm:px-6 lg:px-8">
      {/* Zone 1: Mobile menu trigger + Breadcrumb trail */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-display font-bold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
            SIAP Sekolah
          </span>
          <span className="text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-slate-600 dark:text-slate-300 truncate">
            {ROUTE_TITLES[currentRoute]}
          </span>
        </div>
      </div>

      {/* Zone 2 & 3: Theme switch + single primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          title={isDark ? 'Mode terang' : 'Mode gelap'}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {currentRoute !== 'buat-surat' && (
          <button
            type="button"
            onClick={onNavigateBuatSurat}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A] hover:brightness-110 transition-all whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Buat Surat</span>
          </button>
        )}
      </div>
    </header>
  );
};
