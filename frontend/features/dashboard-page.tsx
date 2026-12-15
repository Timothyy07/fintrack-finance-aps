import { useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Activity, ArrowDownLeft, ArrowRight, ArrowUpRight, PiggyBank, Target, Wallet } from 'lucide-react';
import { LineChart } from '@/components/line-chart';
import { CategoryBar } from '@/components/ui/category-bar';
import { StatCard } from '@/components/ui/stat-card';
import { TransactionTable } from '@/components/ui/transaction-table';
import { formatDate, formatIDR, getCurrentMonthLabel } from '@/lib/format';
import type { ActivityItem, Budget, SavingGoal, Transaction } from '@/types/finance';

type SharedPageProps = { preferences?: { charts_enabled?: boolean } };

type DashboardPageProps = {
  transactions: Transaction[];
  currentMonthTransactions: Transaction[];
  budgets: Budget[];
  goals: SavingGoal[];
  activities: ActivityItem[];
};

export function DashboardPage({ transactions, currentMonthTransactions, budgets, goals, activities }: DashboardPageProps) {
  const [period, setPeriod] = useState('1M');
  const { preferences } = usePage<SharedPageProps>().props;
  const chartsEnabled = preferences?.charts_enabled !== false;
  const incomeTotal = sumAmount(currentMonthTransactions, 'income');
  const expenseTotal = sumAmount(currentMonthTransactions, 'expense');
  const netTotal = incomeTotal - expenseTotal;
  const savingRate = incomeTotal > 0 ? Math.max(0, (netTotal / incomeTotal) * 100) : 0;
  const budgetTotal = budgets.reduce((sum, item) => sum + item.limit, 0);
  const budgetUsed = budgets.reduce((sum, item) => sum + item.spent, 0);
  const budgetPercent = budgetTotal > 0 ? Math.min(100, Math.round((budgetUsed / budgetTotal) * 100)) : 0;

  const expenseByCategory = useMemo(() => {
    const totals = new Map<string, number>();
    currentMonthTransactions.filter((item) => item.kind === 'expense').forEach((item) => {
      totals.set(item.category, (totals.get(item.category) ?? 0) + item.amount);
    });
    return [...totals.entries()].sort((first, second) => second[1] - first[1]);
  }, [currentMonthTransactions]);

  const recentTransactions = transactions.slice(0, 5);

  return (
    <>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Arus bersih bulan ini" value={formatIDR(netTotal)} icon={Wallet} hint="Pemasukan dikurangi pengeluaran" accent />
        <StatCard label="Pemasukan" value={formatIDR(incomeTotal)} icon={ArrowDownLeft} hint={`${currentMonthTransactions.filter((item) => item.kind === 'income').length} transaksi bulan ini`} />
        <StatCard label="Pengeluaran" value={formatIDR(expenseTotal)} icon={ArrowUpRight} hint={`${currentMonthTransactions.filter((item) => item.kind === 'expense').length} transaksi bulan ini`} />
        <StatCard label="Rasio tabungan" value={`${Math.round(savingRate)}%`} icon={PiggyBank} hint="Dari pemasukan bulan ini" />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.42fr_.88fr]">
        <div className="surface min-w-0 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[12px] text-fog">Arus bersih tercatat</p>
              <p className="display mt-2 break-words text-[31px] text-white sm:text-[37px]">{formatIDR(netTotal)}</p>
              <p className="mt-1 text-[10px] text-ash">Akumulasi transaksi · {periodLabel(period)} terakhir</p>
            </div>
            <div className="flex rounded-full border border-graphite p-1">
              {['1M', '3M', '6M', '1T'].map((item) => (
                <button key={item} type="button" aria-pressed={period === item} onClick={() => setPeriod(item)} className={`min-h-8 rounded-full px-3 text-[10px] transition ${period === item ? 'bg-[#e2e3e9] text-onyx' : 'text-ash hover:text-white'}`}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          {chartsEnabled ? <div className="mt-5"><LineChart period={period} transactions={transactions} /></div> : <p className="mt-5 rounded-md border border-dashed border-graphite p-5 text-center text-[11px] text-ash">Grafik dinonaktifkan melalui pengaturan.</p>}
          <div className="mt-2 flex justify-between text-[10px] text-ash"><span>{period === '1M' ? '30 hari lalu' : period === '3M' ? '12 minggu lalu' : period === '6M' ? '6 bulan lalu' : '12 bulan lalu'}</span><span>Saat ini</span></div>
        </div>

        <div className="surface p-5 sm:p-6">
          <div className="flex items-center justify-between"><p className="text-[12px] text-fog">Anggaran bulanan</p><Link href="/budgets" className="text-[10px] text-mist underline underline-offset-4 hover:text-white">Lihat detail</Link></div>
          <p className="display mt-5 break-words text-[35px] leading-none text-white">{formatIDR(Math.max(0, budgetTotal - budgetUsed))}</p>
          <p className="mt-2 text-[11px] text-ash">Sisa dari total anggaran {formatIDR(budgetTotal)}.</p>
          <div role="progressbar" aria-label="Penggunaan total anggaran" aria-valuemin={0} aria-valuemax={100} aria-valuenow={budgetPercent} className="mt-6 h-2 overflow-hidden rounded-full bg-graphite">
            <div className="h-full rounded-full bg-gradient-to-r from-[#ae9357] via-[#fff0cc] to-[#ae9357]" style={{ width: `${budgetPercent}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-[10px]"><span className="text-[#c5b17b]">{budgetPercent}% terpakai</span><span className="text-ash">{formatIDR(budgetUsed)} terpakai</span></div>
          <div className="mt-6 border-t border-graphite pt-5">
            <div className="flex items-center justify-between"><div><p className="text-[11px] text-bone">Target aktif</p><p className="mt-1.5 text-[10px] text-ash">{goals.length} target tabungan</p></div><span className="flex h-9 w-9 items-center justify-center rounded-full border border-graphite text-copper"><Target size={16} /></span></div>
          </div>
          <Link href="/goals" className="mt-5 flex min-h-10 w-full items-center justify-between rounded-full border border-graphite px-4 py-2.5 text-[11px] text-mist transition hover:border-steel hover:text-white">Lihat target <ArrowRight size={13} /></Link>
        </div>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_.85fr]">
        <div className="surface min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-graphite px-5 py-4 sm:px-6">
            <div><p className="text-[12px] font-medium text-white">Transaksi terbaru</p><p className="mt-1 text-[10px] text-ash">Catatan uang yang baru ditambahkan</p></div>
            <Link href="/transactions" className="inline-flex items-center gap-1.5 text-[10px] text-mist transition hover:text-white">Semua transaksi <ArrowRight size={12} /></Link>
          </div>
          <TransactionTable rows={recentTransactions} />
        </div>
        <div className="surface p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><p className="text-[12px] text-fog">Pengeluaran per kategori</p><p className="mt-1 text-[10px] text-ash">{getCurrentMonthLabel()}</p></div><Link href="/reports" aria-label="Buka laporan" className="flex h-8 w-8 items-center justify-center rounded-full border border-graphite text-mist hover:text-white"><ArrowRight size={13} /></Link></div>
          {expenseByCategory.length ? <div className="mt-6 space-y-5">{expenseByCategory.slice(0, 4).map(([category, value]) => <CategoryBar key={category} label={category} value={value} total={expenseTotal} />)}</div> : <p className="mt-6 text-[11px] text-ash">Belum ada pengeluaran pada bulan ini.</p>}
          <Link href="/reports" className="button-ghost mt-6 w-full text-[11px]">Buka laporan lengkap <ArrowRight size={13} /></Link>
        </div>
      </section>

      <section className="surface mt-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3"><div><p className="text-[12px] font-medium text-white">Aktivitas terakhir</p><p className="mt-1 text-[10px] text-ash">Riwayat aktivitas terbaru</p></div><Activity size={16} className="text-ash" /></div>
        <div className="mt-4 divide-y divide-graphite">
          {activities.length ? activities.slice(0, 4).map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[11px]"><span className="text-mist">{item.text}</span><span className="text-[10px] text-ash">{formatDate(item.date)}</span></div>) : <p className="py-4 text-[11px] text-ash">Belum ada aktivitas.</p>}
        </div>
      </section>
    </>
  );
}

function sumAmount(items: Transaction[], kind: Transaction['kind']) {
  return items.filter((item) => item.kind === kind).reduce((sum, item) => sum + item.amount, 0);
}

function periodLabel(period: string) {
  if (period === '1M') return '30 hari';
  if (period === '3M') return '3 bulan';
  if (period === '6M') return '6 bulan';
  return '12 bulan';
}
