import React from 'react';
import {
  CheckCircle2,
  Clock,
  Inbox,
  Plus,
  Send,
  Users,
} from 'lucide-react';
import {
  calcEks,
  daysUntil,
  formatLongDate,
  formatShortDate,
  getEksCategory,
  isoDate,
} from '../lib/defaults';
import type { RouteId, SiapDatabase } from '../types/siap';

interface DashboardViewProps {
  db: SiapDatabase;
  onNavigate: (route: RouteId) => void;
  onQuickAddMasuk: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  db,
  onNavigate,
  onQuickAddMasuk,
}) => {
  const [heroImgError, setHeroImgError] = React.useState(false);
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 11
      ? 'Selamat pagi'
      : hour < 15
      ? 'Selamat siang'
      : hour < 18
      ? 'Selamat sore'
      : 'Selamat malam';

  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const countInMonth = (items: { tgl: string }[]) =>
    items.filter((x) => {
      const d = new Date(`${x.tgl}T00:00:00`);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).length;

  const openMasuk = db.masuk.filter((x) => x.status !== 'Selesai').length;
  const draftKeluar = db.keluar.filter((x) => x.status === 'Draft').length;
  const guruCount = db.gtk.filter((x) => x.t === 'Guru').length;
  const tendikCount = db.gtk.filter((x) => x.t === 'Tendik').length;

  const eksStats = calcEks(db.eks);
  const eksCategory = getEksCategory(eksStats.avg);

  // 6-month traffic chart
  const monthLabels: string[] = [];
  const masukSeries: number[] = [];
  const keluarSeries: number[] = [];

  for (let i = 5; i >= 0; i--) {
    const dm = new Date(currentYear, currentMonth - i, 1);
    monthLabels.push(dm.toLocaleDateString('id-ID', { month: 'short' }));
    const mCount = db.masuk.filter((x) => {
      const d = new Date(`${x.tgl}T00:00:00`);
      return d.getMonth() === dm.getMonth() && d.getFullYear() === dm.getFullYear();
    }).length;
    const kCount = db.keluar.filter((x) => {
      const d = new Date(`${x.tgl}T00:00:00`);
      return d.getMonth() === dm.getMonth() && d.getFullYear() === dm.getFullYear();
    }).length;
    masukSeries.push(mCount);
    keluarSeries.push(kCount);
  }

  const maxChartVal = Math.max(10, ...masukSeries, ...keluarSeries);
  const chartTop = Math.ceil(maxChartVal / 5) * 5;

  // Reminders
  const reminders: {
    days: number;
    title: string;
    subtitle: string;
    kind: 'kgb' | 'surat';
    route: RouteId;
  }[] = [];

  db.gtk.forEach((g) => {
    if (g.k) {
      const d = daysUntil(g.k);
      if (d <= 120) {
        reminders.push({
          days: d,
          title: 'Kenaikan gaji berkala',
          subtitle: g.n,
          kind: 'kgb',
          route: 'gtk',
        });
      }
    }
  });

  db.masuk
    .filter((x) => x.status === 'Baru')
    .forEach((x) => {
      reminders.push({
        days: daysUntil(x.tgl),
        title: 'Surat belum didisposisi',
        subtitle: x.perihal,
        kind: 'surat',
        route: 'surat-masuk',
      });
    });

  reminders.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'surat' ? -1 : 1;
    return a.days - b.days;
  });

  const lowestStandar = [...eksStats.per].sort((a, b) => a.pct - b.pct)[0];

  const recentActivity = [
    ...db.masuk.map((x) => ({
      tgl: x.tgl,
      title: `Surat masuk dari ${x.asal}`,
      subtitle: x.perihal,
      kind: 'masuk' as const,
      route: 'surat-masuk' as RouteId,
    })),
    ...db.keluar.map((x) => ({
      tgl: x.tgl,
      title: `Surat keluar ke ${x.tujuan}`,
      subtitle: x.perihal,
      kind: 'keluar' as const,
      route: 'surat-keluar' as RouteId,
    })),
  ]
    .sort((a, b) => (a.tgl < b.tgl ? 1 : -1))
    .slice(0, 5);

  const barToneClass = (pct: number) => {
    if (pct >= 85) return 'bg-emerald-600 dark:bg-emerald-500';
    if (pct >= 70) return 'bg-[#0E7C86] dark:bg-[#3DC0C8]';
    if (pct >= 50) return 'bg-amber-500';
    return 'bg-rose-600 dark:bg-rose-500';
  };

  return (
    <div className="space-y-6">
      {/* Campus Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-[#0F212C] to-[#12454E] min-h-[196px] flex items-end">
        {!heroImgError && (
          <img
            src="/src/assets/images/sman9_surabaya_campus_1796283503982.jpg"
            alt={`Gedung utama ${db.cfg.sekolah}`}
            referrerPolicy="no-referrer"
            onError={() => setHeroImgError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#091821]/92 via-[#0D212C]/78 to-[#0D212C]/45"
        />

        <div className="relative z-10 w-full p-6 sm:p-7 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-teal-200/90">
              {db.cfg.sekolah} · {formatLongDate(isoDate(now))}
            </div>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
              {greeting}, Operator TU
            </h1>
            <p className="mt-1 text-sm text-slate-200/90">
              Ringkasan operasional persuratan, kepegawaian, kesiswaan, dan evaluasi mutu sekolah hari ini.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onQuickAddMasuk}
              className="inline-flex items-center gap-2 rounded-lg bg-white text-[#0F212C] px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap shadow-xs"
            >
              <Plus className="h-4 w-4" />
              <span>Catat surat masuk</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('surat-masuk')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5 hover:border-[#0E7C86] dark:hover:border-[#3DC0C8] transition-colors"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Surat masuk bulan ini
          </div>
          <div className="mt-1.5 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {countInMonth(db.masuk)}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {openMasuk} surat belum selesai · total {db.masuk.length} agenda
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('surat-keluar')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5 hover:border-[#0E7C86] dark:hover:border-[#3DC0C8] transition-colors"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Surat keluar bulan ini
          </div>
          <div className="mt-1.5 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {countInMonth(db.keluar)}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {draftKeluar} masih draf · total {db.keluar.length} surat
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('gtk')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5 hover:border-[#0E7C86] dark:hover:border-[#3DC0C8] transition-colors"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            GTK terdata
          </div>
          <div className="mt-1.5 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {db.gtk.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {guruCount} guru · {tendikCount} tenaga kependidikan
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('eks')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5 hover:border-[#0E7C86] dark:hover:border-[#3DC0C8] transition-colors"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Capaian EKS
          </div>
          <div className="mt-1.5 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {eksStats.avg}%
          </div>
          <div
            className={`mt-1 text-xs font-semibold ${
              eksCategory.tone === 'good'
                ? 'text-emerald-700 dark:text-emerald-400'
                : eksCategory.tone === 'acc'
                ? 'text-[#0E7C86] dark:text-[#3DC0C8]'
                : eksCategory.tone === 'warn'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {eksCategory.label} · 8 standar nasional
          </div>
        </button>
      </div>

      {/* Main Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Traffic Chart */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Lalu lintas persuratan
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Jumlah surat masuk dan keluar selama enam bulan terakhir.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#0E7C86] dark:bg-[#3DC0C8]" />
                  Masuk
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#D98A2B] dark:bg-[#E8AE56]" />
                  Keluar
                </span>
              </div>
            </div>

            <div className="mt-5">
              <svg
                className="w-full h-auto"
                viewBox="0 0 460 220"
                role="img"
                aria-label="Grafik surat masuk dan keluar enam bulan terakhir"
              >
                {[0, 1, 2, 3, 4].map((step) => {
                  const val = (chartTop / 4) * step;
                  const y = 18 + (170 - (val / chartTop) * 170);
                  return (
                    <g key={step}>
                      <line
                        x1={32}
                        x2={448}
                        y1={y}
                        y2={y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeWidth={1}
                      />
                      <text
                        x={24}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[11px] tabular-nums"
                      >
                        {Math.round(val)}
                      </text>
                    </g>
                  );
                })}

                {monthLabels.map((label, idx) => {
                  const plotWidth = 448 - 32;
                  const groupWidth = plotWidth / monthLabels.length;
                  const cx = 32 + groupWidth * idx + groupWidth / 2;
                  const bw = 16;
                  const h1 = (masukSeries[idx] / chartTop) * 170;
                  const h2 = (keluarSeries[idx] / chartTop) * 170;
                  return (
                    <g key={label + idx}>
                      <rect
                        x={cx - bw - 2}
                        y={188 - h1}
                        width={bw}
                        height={Math.max(2, h1)}
                        rx={3}
                        className="fill-[#0E7C86] dark:fill-[#3DC0C8]"
                      />
                      <rect
                        x={cx + 2}
                        y={188 - h2}
                        width={bw}
                        height={Math.max(2, h2)}
                        rx={3}
                        className="fill-[#D98A2B] dark:fill-[#E8AE56]"
                      />
                      <text
                        x={cx}
                        y={208}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[11px]"
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>

        {/* Capaian per standar */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Capaian per standar EKS
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
              Dihitung dari kelengkapan dokumen bukti.
            </p>

            <div className="space-y-3">
              {eksStats.per.map((p) => (
                <div key={p.n}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-700 dark:text-slate-300 truncate pr-2">
                      {p.n.replace('Standar ', '')}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                      {p.pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barToneClass(p.pct)}`}
                      style={{ width: `${p.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate('eks')}
              className="text-xs font-semibold text-[#0E7C86] dark:text-[#3DC0C8] hover:underline"
            >
              Lengkapi dokumen bukti EKS →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Attention & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Perlu perhatian
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">
            Disusun dari data surat masuk, jadwal KGB GTK, dan capaian EKS.
          </p>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {reminders.slice(0, 4).map((r, i) => (
              <button
                key={`${r.title}-${i}`}
                type="button"
                onClick={() => onNavigate(r.route)}
                className="flex w-full items-start gap-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-2 -mx-2 transition-colors"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mt-0.5">
                  {r.kind === 'surat' ? (
                    <Inbox className="h-4 w-4" />
                  ) : (
                    <Users className="h-4 w-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {r.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {r.subtitle}
                  </div>
                </div>
                <div
                  className={`text-xs font-semibold tabular-nums shrink-0 mt-0.5 ${
                    r.kind === 'surat'
                      ? 'text-amber-700 dark:text-amber-400'
                      : r.days <= 30
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {r.kind === 'surat' ? 'Status Baru' : `${r.days} hari lagi`}
                </div>
              </button>
            ))}

            {lowestStandar && (
              <button
                type="button"
                onClick={() => onNavigate('eks')}
                className="flex w-full items-start gap-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-2 -mx-2 transition-colors"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mt-0.5">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    Standar EKS capaian terendah
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {lowestStandar.n}
                  </div>
                </div>
                <div className="text-xs font-semibold text-[#0E7C86] dark:text-[#3DC0C8] tabular-nums shrink-0 mt-0.5">
                  {lowestStandar.pct}%
                </div>
              </button>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Aktivitas terbaru
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">
            Surat masuk dan keluar yang paling akhir dicatat.
          </p>

          {recentActivity.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Belum ada surat tercatat.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentActivity.map((act, idx) => (
                <button
                  key={`${act.title}-${idx}`}
                  type="button"
                  onClick={() => onNavigate(act.route)}
                  className="flex w-full items-start gap-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mt-0.5">
                    {act.kind === 'masuk' ? (
                      <Inbox className="h-4 w-4" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {act.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {act.subtitle}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0 mt-0.5">
                    <Clock className="h-3 w-3" />
                    <span>{formatShortDate(act.tgl)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 8 Standar Pelayanan Ringkas */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111E28] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              8 Pelayanan Administrasi Sekolah
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Akses cepat ke seluruh layanan tata usaha dan pelaporan standar nasional.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('laporan')}
            className="text-xs font-semibold text-[#0E7C86] dark:text-[#3DC0C8] hover:underline"
          >
            Buka laporan terpadu →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              route: 'surat-masuk' as RouteId,
              title: '1. Persuratan',
              metric: `${db.masuk.length + db.keluar.length} surat`,
              sub: `${openMasuk} surat masuk aktif`,
            },
            {
              route: 'gtk' as RouteId,
              title: '2. Kepegawaian GTK',
              metric: `${db.gtk.length} pegawai`,
              sub: `${guruCount} guru · ${tendikCount} tendik`,
            },
            {
              route: 'kesiswaan' as RouteId,
              title: '3. Kesiswaan',
              metric: `${db.siswa.reduce((a, s) => a + s.laki + s.perempuan, 0)} siswa`,
              sub: `${db.siswa.reduce((a, s) => a + s.rombel, 0)} rombongan belajar`,
            },
            {
              route: 'kurikulum' as RouteId,
              title: '4. Kurikulum',
              metric: `${db.kurikulum.length} dokumen`,
              sub: `${db.kurikulum.filter((k) => k.status === 'Lengkap').length} lengkap`,
            },
            {
              route: 'sarpras' as RouteId,
              title: '5. Sarana & Prasarana',
              metric: `${db.sarpras.reduce((a, s) => a + s.jumlah, 0)} unit`,
              sub: `${db.sarpras.filter((s) => s.kondisi !== 'Baik').length} perlu perbaikan`,
            },
            {
              route: 'keuangan' as RouteId,
              title: '6. Keuangan & BOS',
              metric: `${db.keuangan.length} transaksi`,
              sub: `${db.keuangan.filter((k) => k.statusSpj !== 'Selesai').length} SPJ berjalan`,
            },
            {
              route: 'humas' as RouteId,
              title: '7. Humas & Layanan',
              metric: `${db.humas.length} layanan`,
              sub: `${db.humas.filter((h) => h.status !== 'Selesai').length} aktif / terjadwal`,
            },
            {
              route: 'arsip' as RouteId,
              title: '8. Arsip & Mutu EKS',
              metric: `${db.arsip.length} berkas`,
              sub: `EKS ${eksStats.avg}%`,
            },
          ].map((card) => (
            <button
              key={card.route}
              type="button"
              onClick={() => onNavigate(card.route)}
              className="text-left rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 hover:border-[#0E7C86] dark:hover:border-[#3DC0C8] hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
            >
              <div className="text-xs font-bold text-[#0E7C86] dark:text-[#3DC0C8]">
                {card.title}
              </div>
              <div className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {card.metric}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {card.sub}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
