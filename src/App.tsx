import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArsipView } from './components/ArsipView';
import { BuatSuratView } from './components/BuatSuratView';
import { DashboardView } from './components/DashboardView';
import { EksView } from './components/EksView';
import { GtkView } from './components/GtkView';
import { HumasView } from './components/HumasView';
import { KesiswaanView } from './components/KesiswaanView';
import { KeuanganView } from './components/KeuanganView';
import { KurikulumView } from './components/KurikulumView';
import { LaporanView } from './components/LaporanView';
import { Modal } from './components/Modal';
import { PengaturanView } from './components/PengaturanView';
import { SarprasView } from './components/SarprasView';
import { Sidebar } from './components/Sidebar';
import { SuratKeluarView } from './components/SuratKeluarView';
import { SuratMasukView } from './components/SuratMasukView';
import { TopBar } from './components/TopBar';
import { DISPOSISI_OPTIONS, isoDate } from './lib/defaults';
import type {
  ArsipDoc,
  GtkMember,
  HumasItem,
  KeuanganItem,
  KurikulumItem,
  MutasiSiswa,
  RouteId,
  SarprasItem,
  SchoolConfig,
  SiapDatabase,
  SuratKeluar,
  SuratMasuk,
  ThemeMode,
  TingkatSiswa,
} from './types/siap';

const VALID_ROUTES: RouteId[] = [
  'dashboard',
  'surat-masuk',
  'surat-keluar',
  'buat-surat',
  'gtk',
  'kesiswaan',
  'kurikulum',
  'sarpras',
  'keuangan',
  'humas',
  'arsip',
  'eks',
  'laporan',
  'pengaturan',
];

function getInitialRoute(): RouteId {
  const hash = window.location.hash.replace(/^#/, '') as RouteId;
  return VALID_ROUTES.includes(hash) ? hash : 'dashboard';
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('siap-theme');
    if (saved === 'light' || saved === 'dark' || saved === 'auto') return saved;
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

export default function App() {
  const [route, setRoute] = useState<RouteId>(getInitialRoute);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const [db, setDb] = useState<SiapDatabase | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [themeMode, setThemeMode] = useState<ThemeMode>(getInitialTheme);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Quick Add Surat Masuk modal from Dashboard
  const [quickMasukOpen, setQuickMasukOpen] = useState(false);
  const [qmTgl, setQmTgl] = useState(isoDate());
  const [qmAsal, setQmAsal] = useState('');
  const [qmPerihal, setQmPerihal] = useState('');
  const [qmTujuan, setQmTujuan] = useState(DISPOSISI_OPTIONS[0]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isDark = themeMode === 'dark' || (themeMode === 'auto' && systemDark);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
    try {
      if (mode === 'auto') localStorage.removeItem('siap-theme');
      else localStorage.setItem('siap-theme', mode);
    } catch {
      // ignore storage errors
    }
  };

  const navigate = useCallback((nextRoute: RouteId) => {
    setRoute(nextRoute);
    if (window.location.hash !== `#${nextRoute}`) {
      window.location.hash = nextRoute;
    }
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const fetchDatabase = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/siap');
      if (!res.ok) {
        throw new Error('Gagal memuat data SIAP Sekolah dari server.');
      }
      const data = (await res.json()) as SiapDatabase;
      setDb(data);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Terjadi kesalahan jaringan.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDatabase();
  }, [fetchDatabase]);

  const persistTimerRef = useRef<number | null>(null);
  const saveDb = useCallback(
    (updater: (prev: SiapDatabase) => SiapDatabase, toastOnDone?: string) => {
      setDb((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        if (persistTimerRef.current) {
          window.clearTimeout(persistTimerRef.current);
        }
        persistTimerRef.current = window.setTimeout(async () => {
          try {
            const res = await fetch('/api/siap', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(next),
            });
            if (!res.ok) throw new Error('Gagal menyimpan ke server.');
            if (toastOnDone) showToast(toastOnDone);
          } catch {
            showToast('Gagal menyimpan perubahan ke server');
          }
        }, 180);
        return next;
      });
    },
    [showToast]
  );

  // Generic helper for appending rows with incrementing id
  const appendWithIds = <T extends { id: number }>(
    existing: T[],
    newItems: Omit<T, 'id'>[]
  ): T[] => {
    let maxId = existing.reduce((m, x) => Math.max(m, x.id), 0);
    const added = newItems.map((item) => {
      maxId += 1;
      return { ...item, id: maxId } as T;
    });
    return [...existing, ...added];
  };

  // 1. Surat Masuk & Keluar
  const handleAddMasuk = (item: Omit<SuratMasuk, 'id'>) => {
    saveDb((p) => ({ ...p, masuk: appendWithIds(p.masuk, [item]) }), 'Surat masuk dicatat');
  };
  const handleBulkImportMasuk = (items: Omit<SuratMasuk, 'id'>[]) => {
    saveDb(
      (p) => ({ ...p, masuk: appendWithIds(p.masuk, items) }),
      `${items.length} surat masuk berhasil diimpor`
    );
  };
  const handleUpdateMasuk = (item: SuratMasuk) => {
    saveDb(
      (p) => ({ ...p, masuk: p.masuk.map((x) => (x.id === item.id ? item : x)) }),
      'Surat masuk diperbarui'
    );
  };
  const handleDeleteMasuk = (id: number) => {
    saveDb(
      (p) => ({ ...p, masuk: p.masuk.filter((x) => x.id !== id) }),
      'Surat masuk dihapus'
    );
  };

  const handleAddKeluar = (item: Omit<SuratKeluar, 'id'>) => {
    saveDb((p) => ({ ...p, keluar: appendWithIds(p.keluar, [item]) }), 'Surat keluar dicatat');
  };
  const handleBulkImportKeluar = (items: Omit<SuratKeluar, 'id'>[]) => {
    saveDb(
      (p) => ({ ...p, keluar: appendWithIds(p.keluar, items) }),
      `${items.length} surat keluar berhasil diimpor`
    );
  };
  const handleUpdateKeluar = (item: SuratKeluar) => {
    saveDb(
      (p) => ({ ...p, keluar: p.keluar.map((x) => (x.id === item.id ? item : x)) }),
      'Surat keluar diperbarui'
    );
  };
  const handleDeleteKeluar = (id: number) => {
    saveDb(
      (p) => ({ ...p, keluar: p.keluar.filter((x) => x.id !== id) }),
      'Surat keluar dihapus'
    );
  };

  // 2. GTK
  const handleAddGtk = (item: Omit<GtkMember, 'id'>) => {
    saveDb((p) => ({ ...p, gtk: appendWithIds(p.gtk, [item]) }), 'Data GTK ditambahkan');
  };
  const handleBulkImportGtk = (items: Omit<GtkMember, 'id'>[]) => {
    saveDb(
      (p) => ({ ...p, gtk: appendWithIds(p.gtk, items) }),
      `${items.length} data GTK berhasil diimpor`
    );
  };
  const handleUpdateGtk = (item: GtkMember) => {
    saveDb(
      (p) => ({ ...p, gtk: p.gtk.map((x) => (x.id === item.id ? item : x)) }),
      'Data GTK diperbarui'
    );
  };
  const handleDeleteGtk = (id: number) => {
    saveDb(
      (p) => ({ ...p, gtk: p.gtk.filter((x) => x.id !== id) }),
      'Data GTK dihapus'
    );
  };

  // 3. Kesiswaan
  const handleUpdateSiswa = (updated: TingkatSiswa[]) => {
    saveDb((p) => ({ ...p, siswa: updated }), 'Data peserta didik diperbarui');
  };
  const handleAddMutasi = (item: Omit<MutasiSiswa, 'id'>) => {
    saveDb(
      (p) => ({ ...p, mutasi: appendWithIds(p.mutasi, [item]) }),
      'Catatan mutasi ditambahkan'
    );
  };
  const handleBulkImportMutasi = (items: Omit<MutasiSiswa, 'id'>[]) => {
    saveDb(
      (p) => ({ ...p, mutasi: appendWithIds(p.mutasi, items) }),
      `${items.length} catatan mutasi diimpor`
    );
  };
  const handleDeleteMutasi = (id: number) => {
    saveDb(
      (p) => ({ ...p, mutasi: p.mutasi.filter((x) => x.id !== id) }),
      'Catatan mutasi dihapus'
    );
  };

  // 4. Kurikulum
  const handleAddKurikulum = (item: Omit<KurikulumItem, 'id'>) => {
    saveDb(
      (p) => ({ ...p, kurikulum: appendWithIds(p.kurikulum, [item]) }),
      'Dokumen kurikulum ditambahkan'
    );
  };
  const handleBulkImportKurikulum = (items: Omit<KurikulumItem, 'id'>[]) => {
    saveDb(
      (p) => ({ ...p, kurikulum: appendWithIds(p.kurikulum, items) }),
      `${items.length} dokumen kurikulum diimpor`
    );
  };
  const handleUpdateKurikulum = (item: KurikulumItem) => {
    saveDb(
      (p) => ({
        ...p,
        kurikulum: p.kurikulum.map((x) => (x.id === item.id ? item : x)),
      }),
      'Dokumen kurikulum diperbarui'
    );
  };
  const handleDeleteKurikulum = (id: number) => {
    saveDb(
      (p) => ({ ...p, kurikulum: p.kurikulum.filter((x) => x.id !== id) }),
      'Dokumen kurikulum dihapus'
    );
  };

  // 5. Sarpras
  const handleAddSarpras = (item: Omit<SarprasItem, 'id'>) => {
    saveDb(
      (p) => ({ ...p, sarpras: appendWithIds(p.sarpras, [item]) }),
      'Aset sarpras ditambahkan'
    );
  };
  const handleBulkImportSarpras = (items: Omit<SarprasItem, 'id'>[]) => {
    saveDb(
      (p) => ({ ...p, sarpras: appendWithIds(p.sarpras, items) }),
      `${items.length} aset sarpras diimpor`
    );
  };
  const handleUpdateSarpras = (item: SarprasItem) => {
    saveDb(
      (p) => ({
        ...p,
        sarpras: p.sarpras.map((x) => (x.id === item.id ? item : x)),
      }),
      'Aset sarpras diperbarui'
    );
  };
  const handleDeleteSarpras = (id: number) => {
    saveDb(
      (p) => ({ ...p, sarpras: p.sarpras.filter((x) => x.id !== id) }),
      'Aset sarpras dihapus'
    );
  };

  // 6. Keuangan & BOS
  const handleAddKeuangan = (item: Omit<KeuanganItem, 'id'>) => {
    saveDb(
      (p) => ({ ...p, keuangan: appendWithIds(p.keuangan, [item]) }),
      'Transaksi keuangan dicatat'
    );
  };
  const handleBulkImportKeuangan = (items: Omit<KeuanganItem, 'id'>[]) => {
    saveDb(
      (p) => ({ ...p, keuangan: appendWithIds(p.keuangan, items) }),
      `${items.length} transaksi keuangan diimpor`
    );
  };
  const handleUpdateKeuangan = (item: KeuanganItem) => {
    saveDb(
      (p) => ({
        ...p,
        keuangan: p.keuangan.map((x) => (x.id === item.id ? item : x)),
      }),
      'Transaksi keuangan diperbarui'
    );
  };
  const handleDeleteKeuangan = (id: number) => {
    saveDb(
      (p) => ({ ...p, keuangan: p.keuangan.filter((x) => x.id !== id) }),
      'Transaksi keuangan dihapus'
    );
  };

  // 7. Humas & Layanan
  const handleAddHumas = (item: Omit<HumasItem, 'id'>) => {
    saveDb(
      (p) => ({ ...p, humas: appendWithIds(p.humas, [item]) }),
      'Layanan humas dicatat'
    );
  };
  const handleBulkImportHumas = (items: Omit<HumasItem, 'id'>[]) => {
    saveDb(
      (p) => ({ ...p, humas: appendWithIds(p.humas, items) }),
      `${items.length} layanan humas diimpor`
    );
  };
  const handleUpdateHumas = (item: HumasItem) => {
    saveDb(
      (p) => ({
        ...p,
        humas: p.humas.map((x) => (x.id === item.id ? item : x)),
      }),
      'Layanan humas diperbarui'
    );
  };
  const handleDeleteHumas = (id: number) => {
    saveDb(
      (p) => ({ ...p, humas: p.humas.filter((x) => x.id !== id) }),
      'Layanan humas dihapus'
    );
  };

  // 8. Arsip & EKS
  const handleToggleEks = (key: string, checked: boolean) => {
    saveDb((prev) => {
      const nextEks = { ...prev.eks };
      if (checked) nextEks[key] = true;
      else delete nextEks[key];
      return { ...prev, eks: nextEks };
    });
  };

  const handleAddArsip = (item: Omit<ArsipDoc, 'id'>) => {
    saveDb((p) => ({ ...p, arsip: appendWithIds(p.arsip, [item]) }), 'Berkas arsip dicatat');
  };
  const handleBulkImportArsip = (items: Omit<ArsipDoc, 'id'>[]) => {
    saveDb(
      (p) => ({ ...p, arsip: appendWithIds(p.arsip, items) }),
      `${items.length} berkas arsip diimpor`
    );
  };
  const handleUpdateArsip = (item: ArsipDoc) => {
    saveDb(
      (p) => ({ ...p, arsip: p.arsip.map((x) => (x.id === item.id ? item : x)) }),
      'Berkas arsip diperbarui'
    );
  };
  const handleDeleteArsip = (id: number) => {
    saveDb(
      (p) => ({ ...p, arsip: p.arsip.filter((x) => x.id !== id) }),
      'Berkas arsip dihapus'
    );
  };

  // Config & Backup
  const handleSaveConfig = (cfg: SchoolConfig) => {
    saveDb((prev) => ({ ...prev, cfg }), 'Identitas sekolah disimpan');
  };

  const handleImportDb = (imported: SiapDatabase) => {
    saveDb(() => imported, 'Data cadangan berhasil dipulihkan');
  };

  const handleResetDefaults = async () => {
    try {
      const res = await fetch('/api/siap/reset', { method: 'POST' });
      if (!res.ok) throw new Error('Gagal mereset data');
      const fresh = (await res.json()) as SiapDatabase;
      setDb(fresh);
      showToast('Data dikembalikan ke contoh awal');
    } catch {
      showToast('Gagal mereset data');
    }
  };

  const handleQuickMasukSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qmAsal.trim() || !qmPerihal.trim()) return;
    handleAddMasuk({
      tgl: qmTgl,
      asal: qmAsal.trim(),
      perihal: qmPerihal.trim(),
      tujuan: qmTujuan,
      status: 'Baru',
    });
    setQmAsal('');
    setQmPerihal('');
    setQuickMasukOpen(false);
  };

  return (
    <div className="relative min-h-screen flex bg-[#F2F5F7] dark:bg-[#0A141B] text-[#13222E] dark:text-[#E5EDF2]">
      {/* Atmospheric SMA Negeri 9 Surabaya campus background */}
      <div
        aria-hidden="true"
        className="no-print fixed inset-0 z-0 pointer-events-none overflow-hidden"
      >
        {!imgFailed && (
          <img
            src="/src/assets/images/sman9_surabaya_campus_1796283503982.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center opacity-[0.14] dark:opacity-[0.14] scale-[1.02]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F2F5F7]/70 via-[#F2F5F7]/85 to-[#F2F5F7]/95 dark:from-[#0A141B]/72 dark:via-[#0A141B]/86 dark:to-[#0A141B]/95" />
      </div>

      <Sidebar
        currentRoute={route}
        schoolName={db?.cfg.sekolah || 'SIAP Sekolah'}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={navigate}
      />

      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <TopBar
          currentRoute={route}
          isDark={isDark}
          onToggleTheme={() => handleThemeChange(isDark ? 'light' : 'dark')}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigateBuatSurat={() => navigate('buat-surat')}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {loading && !db && (
            <div className="space-y-6 animate-pulse">
              <div className="h-48 w-full rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-28 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28]"
                  />
                ))}
              </div>
            </div>
          )}

          {loadError && !db && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#111E28] p-8 text-center">
              <p className="text-sm text-rose-700 dark:text-rose-400 font-medium">
                {loadError}
              </p>
              <button
                type="button"
                onClick={fetchDatabase}
                className="mt-4 rounded-lg bg-[#0E7C86] dark:bg-[#3DC0C8] px-4 py-2 text-sm font-semibold text-white dark:text-[#06222A]"
              >
                Muat ulang
              </button>
            </div>
          )}

          {db && route === 'dashboard' && (
            <DashboardView
              db={db}
              onNavigate={navigate}
              onQuickAddMasuk={() => {
                setQmTgl(isoDate());
                setQmAsal('');
                setQmPerihal('');
                setQmTujuan(DISPOSISI_OPTIONS[0]);
                setQuickMasukOpen(true);
              }}
            />
          )}

          {db && route === 'surat-masuk' && (
            <SuratMasukView
              items={db.masuk}
              onAdd={handleAddMasuk}
              onBulkImport={handleBulkImportMasuk}
              onUpdate={handleUpdateMasuk}
              onDelete={handleDeleteMasuk}
              onToast={showToast}
            />
          )}

          {db && route === 'surat-keluar' && (
            <SuratKeluarView
              items={db.keluar}
              onAdd={handleAddKeluar}
              onBulkImport={handleBulkImportKeluar}
              onUpdate={handleUpdateKeluar}
              onDelete={handleDeleteKeluar}
              onNavigateBuatSurat={() => navigate('buat-surat')}
              onToast={showToast}
            />
          )}

          {db && route === 'buat-surat' && (
            <BuatSuratView
              cfg={db.cfg}
              keluar={db.keluar}
              onSaveKeluar={(item) => {
                handleAddKeluar(item);
                navigate('surat-keluar');
              }}
              onToast={showToast}
            />
          )}

          {db && route === 'gtk' && (
            <GtkView
              items={db.gtk}
              onAdd={handleAddGtk}
              onBulkImport={handleBulkImportGtk}
              onUpdate={handleUpdateGtk}
              onDelete={handleDeleteGtk}
              onToast={showToast}
            />
          )}

          {db && route === 'kesiswaan' && (
            <KesiswaanView
              siswa={db.siswa}
              mutasi={db.mutasi}
              onUpdateSiswa={handleUpdateSiswa}
              onAddMutasi={handleAddMutasi}
              onBulkImportMutasi={handleBulkImportMutasi}
              onDeleteMutasi={handleDeleteMutasi}
              onToast={showToast}
            />
          )}

          {db && route === 'kurikulum' && (
            <KurikulumView
              items={db.kurikulum}
              onAdd={handleAddKurikulum}
              onBulkImport={handleBulkImportKurikulum}
              onUpdate={handleUpdateKurikulum}
              onDelete={handleDeleteKurikulum}
              onToast={showToast}
            />
          )}

          {db && route === 'sarpras' && (
            <SarprasView
              items={db.sarpras}
              onAdd={handleAddSarpras}
              onBulkImport={handleBulkImportSarpras}
              onUpdate={handleUpdateSarpras}
              onDelete={handleDeleteSarpras}
              onToast={showToast}
            />
          )}

          {db && route === 'keuangan' && (
            <KeuanganView
              items={db.keuangan}
              onAdd={handleAddKeuangan}
              onBulkImport={handleBulkImportKeuangan}
              onUpdate={handleUpdateKeuangan}
              onDelete={handleDeleteKeuangan}
              onToast={showToast}
            />
          )}

          {db && route === 'humas' && (
            <HumasView
              items={db.humas}
              onAdd={handleAddHumas}
              onBulkImport={handleBulkImportHumas}
              onUpdate={handleUpdateHumas}
              onDelete={handleDeleteHumas}
              onToast={showToast}
            />
          )}

          {db && route === 'eks' && (
            <EksView
              eks={db.eks}
              onToggleItem={handleToggleEks}
              onNavigateLaporan={() => navigate('laporan')}
            />
          )}

          {db && route === 'arsip' && (
            <ArsipView
              items={db.arsip}
              onAdd={handleAddArsip}
              onBulkImport={handleBulkImportArsip}
              onUpdate={handleUpdateArsip}
              onDelete={handleDeleteArsip}
              onToast={showToast}
            />
          )}

          {db && route === 'laporan' && (
            <LaporanView db={db} onToast={showToast} />
          )}

          {db && route === 'pengaturan' && (
            <PengaturanView
              cfg={db.cfg}
              db={db}
              themeMode={themeMode}
              onSaveConfig={handleSaveConfig}
              onChangeTheme={handleThemeChange}
              onImportDatabase={handleImportDb}
              onRestoreDatabase={(restored) => setDb(restored)}
              onResetDefaults={handleResetDefaults}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Quick Add Surat Masuk Modal from Dashboard */}
      <Modal
        open={quickMasukOpen}
        title="Catat Surat Masuk"
        onClose={() => setQuickMasukOpen(false)}
      >
        <form onSubmit={handleQuickMasukSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="qm-tgl"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Tanggal diterima
            </label>
            <input
              id="qm-tgl"
              type="date"
              required
              value={qmTgl}
              onChange={(e) => setQmTgl(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="qm-asal"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Asal surat
            </label>
            <input
              id="qm-asal"
              type="text"
              required
              placeholder="Contoh: Dinas Pendidikan Provinsi Jawa Timur"
              value={qmAsal}
              onChange={(e) => setQmAsal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="qm-perihal"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Perihal
            </label>
            <input
              id="qm-perihal"
              type="text"
              required
              placeholder="Isi pokok surat"
              value={qmPerihal}
              onChange={(e) => setQmPerihal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="qm-tujuan"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Disposisi ke
            </label>
            <select
              id="qm-tujuan"
              value={qmTujuan}
              onChange={(e) => setQmTujuan(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172935] px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {DISPOSISI_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setQuickMasukOpen(false)}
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

      {/* Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2.5 text-xs font-semibold shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
