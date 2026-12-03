import React from 'react';
import {
  BarChart3,
  BookOpen,
  Building2,
  CheckSquare,
  FilePlus2,
  FolderOpen,
  GraduationCap,
  Handshake,
  Home,
  Inbox,
  Send,
  Settings,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { RouteId } from '../types/siap';

interface NavGroup {
  group: string;
  items: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    group: 'Utama',
    items: [{ id: 'dashboard', label: 'Dasbor', icon: Home }],
  },
  {
    group: '1. Pelayanan Persuratan',
    items: [
      { id: 'surat-masuk', label: 'Surat Masuk', icon: Inbox },
      { id: 'surat-keluar', label: 'Surat Keluar', icon: Send },
      { id: 'buat-surat', label: 'Buat Surat', icon: FilePlus2 },
    ],
  },
  {
    group: '2–7. Pelayanan Sekolah',
    items: [
      { id: 'gtk', label: '2. Kepegawaian GTK', icon: Users },
      { id: 'kesiswaan', label: '3. Kesiswaan', icon: GraduationCap },
      { id: 'kurikulum', label: '4. Kurikulum', icon: BookOpen },
      { id: 'sarpras', label: '5. Sarana & Prasarana', icon: Building2 },
      { id: 'keuangan', label: '6. Keuangan & BOS', icon: Wallet },
      { id: 'humas', label: '7. Humas & Layanan', icon: Handshake },
    ],
  },
  {
    group: '8. Arsip, Mutu & Laporan',
    items: [
      { id: 'arsip', label: '8. Arsip Dokumen', icon: FolderOpen },
      { id: 'eks', label: 'Evaluasi 8 Standar', icon: CheckSquare },
      { id: 'laporan', label: 'Laporan Terpadu', icon: BarChart3 },
    ],
  },
  {
    group: 'Sistem & Database',
    items: [{ id: 'pengaturan', label: 'Pengaturan & Backup', icon: Settings }],
  },
];

export const ROUTE_TITLES: Record<RouteId, string> = {
  dashboard: 'Dasbor',
  'surat-masuk': 'Surat Masuk',
  'surat-keluar': 'Surat Keluar',
  'buat-surat': 'Buat Surat',
  gtk: 'Kepegawaian GTK',
  kesiswaan: 'Kesiswaan',
  kurikulum: 'Kurikulum & Penilaian',
  sarpras: 'Sarana & Prasarana',
  keuangan: 'Keuangan & BOS',
  humas: 'Humas & Layanan Umum',
  arsip: 'Arsip Dokumen',
  eks: 'Evaluasi Kinerja 8 Standar',
  laporan: 'Laporan Terpadu',
  pengaturan: 'Pengaturan & Backup Database',
};

interface SidebarProps {
  currentRoute: RouteId;
  schoolName: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (route: RouteId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  schoolName,
  mobileOpen,
  onCloseMobile,
  onNavigate,
}) => {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/55 lg:hidden no-print"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Menu utama"
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col bg-[#0F212C] dark:bg-[#07111A] text-slate-300 border-r border-slate-800/80 transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-4 pt-5 pb-4 border-b border-slate-800/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0E7C86] text-white font-display font-bold text-sm">
              SP
            </div>
            <div className="min-w-0">
              <div className="font-display text-base font-bold text-white leading-tight truncate">
                SIAP Sekolah
              </div>
              <div className="text-xs text-slate-400 truncate">
                {schoolName || 'Administrasi Persekolahan'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.group}>
              <div className="px-3 mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500">
                {group.group}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = currentRoute === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        onCloseMobile();
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#1C3B4C] text-white'
                          : 'text-slate-300 hover:bg-[#17303F] hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#3DC0C8]' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/70 text-xs text-slate-400 leading-relaxed">
          8 Standar Pelayanan Administrasi · Penyimpanan server otomatis.
        </div>
      </aside>
    </>
  );
};
