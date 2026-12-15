import { useState, type ReactNode } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
  ArrowLeftRight,
  FileSpreadsheet,
  LayoutDashboard,
  Plus,
  Settings2,
  Target,
  Wallet,
} from 'lucide-react';
import { Brand } from '@/components/brand';
import { QuickAddDialog } from '@/components/ui/quick-add-dialog';

type NavigationItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
};

type SharedPageProps = Record<string, unknown> & {
  flash?: { success?: string | null; error?: string | null };
  preferences?: { animations_enabled?: boolean };
};

const navigation: NavigationItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Transaksi', href: '/transactions', icon: ArrowLeftRight },
  { label: 'Anggaran', href: '/budgets', icon: Wallet },
  { label: 'Target', href: '/goals', icon: Target },
  { label: 'Laporan', href: '/reports', icon: FileSpreadsheet },
  { label: 'Pengaturan', href: '/settings', icon: Settings2 },
];

const pageContent: Record<string, { eyebrow: string; title: string; description: string }> = {
  '/dashboard': { eyebrow: 'KEUANGAN PRIBADI', title: 'Uangmu, lebih jelas.', description: 'Lihat arus uang, ruang anggaran, dan langkah kecil berikutnya.' },
  '/transactions': { eyebrow: 'CATATAN KEUANGAN', title: 'Setiap rupiah tercatat.', description: 'Pantau uang masuk dan keluar tanpa membuatnya rumit.' },
  '/budgets': { eyebrow: 'RENCANA BULANAN', title: 'Atur ruang gerakmu.', description: 'Tetapkan batas yang realistis untuk kategori pengeluaranmu.' },
  '/goals': { eyebrow: 'RENCANA MASA DEPAN', title: 'Sedikit demi sedikit.', description: 'Bangun kebiasaan menabung lewat target yang terasa dekat.' },
  '/reports': { eyebrow: 'POLA & INSIGHT', title: 'Temukan polanya.', description: 'Pahami kategori yang paling banyak menggunakan uangmu.' },
  '/settings': { eyebrow: 'RUANG PRIBADI', title: 'Atur sesuai kebutuhan.', description: 'Lihat informasi aplikasi dan preferensi tampilan Fintrack Finance Aps.' },
};

function NavigationLink({ item, mobile = false, active }: { item: NavigationItem; mobile?: boolean; active: boolean }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={`${mobile ? 'flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-2' : 'flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left'} transition ${active ? 'bg-[#1a1a1d] text-white' : 'text-fog hover:bg-carbon hover:text-white'}`}
    >
      <Icon size={mobile ? 18 : 16} strokeWidth={1.65} />
      <span className={mobile ? 'max-w-full truncate text-[9px]' : 'text-[12px]'}>{item.label}</span>
    </Link>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const { url, props } = usePage<SharedPageProps>();
  const pathname = url.split('?')[0];
  const currentPage = pageContent[pathname] ?? pageContent['/dashboard'];
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const flash = props.flash;
  const motionClass = props.preferences?.animations_enabled === false ? 'motion-disabled' : '';

  return (
    <div className={`min-h-screen bg-obsidian text-bone ${motionClass}`}>
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-[238px] shrink-0 flex-col border-r border-graphite bg-onyx px-5 pb-5 pt-6 lg:flex">
          <Brand compact />
          <div className="mt-9 rounded-lg border border-graphite bg-carbon p-3">
            <span className="text-[10px] uppercase tracking-[.13em] text-ash">Workspace</span>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#4a4231] bg-[#272319] text-[12px] text-[#d9c48c]">F</div>
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-bone">Keuangan pribadi</p>
                <p className="mt-1 text-[10px] text-ash">Ruang keuanganmu</p>
              </div>
            </div>
          </div>

          <p className="mb-3 mt-8 px-2 text-[10px] font-semibold uppercase tracking-[.16em] text-ash">Menu utama</p>
          <nav className="space-y-1" aria-label="Navigasi utama">
            {navigation.slice(0, 5).map((item) => (
              <NavigationLink key={item.href} item={item} active={pathname === item.href} />
            ))}
          </nav>

          <p className="mb-3 mt-7 px-2 text-[10px] font-semibold uppercase tracking-[.16em] text-ash">Lainnya</p>
          <NavigationLink item={navigation[5]} active={pathname === navigation[5].href} />

          <div className="mt-auto flex items-center gap-2 border-t border-graphite pt-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#29251d] text-[11px] text-[#d7c99f]">F</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium text-bone">Fintrack Finance Aps</p>
              <p className="mt-1 text-[10px] text-ash">Keuangan pribadi</p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-24 lg:pb-8">
          <div className="mx-auto max-w-[1216px] px-4 pb-8 pt-5 sm:px-7 sm:pt-7 lg:px-10 lg:pt-9">
            <header className="mb-7 sm:mb-9">
              <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
                <Brand compact />
                <div className="flex shrink-0 items-center gap-2">
                  <button type="button" onClick={() => setQuickAddOpen(true)} className="button-primary min-h-10 gap-2 px-3 text-[11px]">
                    <Plus size={15} /> Tambah
                  </button>
                  <Link href="/settings" aria-label="Pengaturan" className="flex h-10 w-10 items-center justify-center rounded-full border border-graphite text-mist transition hover:border-steel hover:text-white">
                    <Settings2 size={16} />
                  </Link>
                </div>
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="eyebrow">{currentPage.eyebrow}</p>
                  <h1 className="display mt-2 text-[clamp(30px,3.4vw,48px)] leading-tight text-white">{currentPage.title}</h1>
                  <p className="mt-2 max-w-xl text-[11px] leading-5 text-fog sm:text-[13px]">{currentPage.description}</p>
                </div>
                <div className="hidden shrink-0 items-center gap-2 lg:flex">
                  <button type="button" onClick={() => setQuickAddOpen(true)} className="button-primary min-h-10 gap-2 px-4 text-[12px]">
                    <Plus size={15} /> Tambah transaksi
                  </button>
                  <Link href="/settings" aria-label="Pengaturan" className="flex h-10 w-10 items-center justify-center rounded-full border border-graphite text-mist transition hover:border-steel hover:text-white">
                    <Settings2 size={16} />
                  </Link>
                </div>
              </div>
            </header>

            {flash?.success ? <div role="status" className="flash-message">{flash.success}</div> : null}
            {flash?.error ? <div role="alert" className="mb-4 rounded-lg border border-red-900/60 bg-red-950/30 p-3 text-[11px] text-red-200">{flash.error}</div> : null}

            {children}

            <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-graphite pt-5 text-[10px] text-ash">
              <span>Fintrack Finance Aps · Keuangan pribadi yang lebih jelas.</span>
            </footer>
          </div>
        </main>
      </div>

      <nav aria-label="Navigasi mobile" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-graphite bg-onyx/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden">
        <NavigationLink item={navigation[0]} mobile active={pathname === navigation[0].href} />
        <NavigationLink item={navigation[1]} mobile active={pathname === navigation[1].href} />
        <button type="button" onClick={() => setQuickAddOpen(true)} aria-label="Tambah transaksi" className="flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-1.5 text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-onyx"><Plus size={19} /></span>
          <span className="text-[9px]">Tambah</span>
        </button>
        <NavigationLink item={navigation[2]} mobile active={pathname === navigation[2].href} />
        <NavigationLink item={navigation[3]} mobile active={pathname === navigation[3].href} />
        <NavigationLink item={navigation[4]} mobile active={pathname === navigation[4].href} />
      </nav>

      {quickAddOpen ? <QuickAddDialog onClose={() => setQuickAddOpen(false)} /> : null}
    </div>
  );
}
