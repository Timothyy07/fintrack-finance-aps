import { useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Download, TrendingUp } from 'lucide-react';
import { LineChart } from '@/components/line-chart';
import { CategoryBar } from '@/components/ui/category-bar';
import { StatCard } from '@/components/ui/stat-card';
import { TransactionTable } from '@/components/ui/transaction-table';
import { exportTransactions } from '@/lib/export';
import { formatIDR, getCurrentMonthLabel } from '@/lib/format';
import type { Budget, Transaction } from '@/types/finance';

type ReportPeriod = 'month' | 'quarter' | 'year' | 'all';
type ReportsPageProps = { transactions: Transaction[]; budgets: Budget[] };
type SharedPageProps = { preferences?: { charts_enabled?: boolean } };

export function ReportsPage({ transactions: allTransactions, budgets }: ReportsPageProps) {
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const { preferences } = usePage<SharedPageProps>().props;
  const chartsEnabled = preferences?.charts_enabled !== false;
  const rangeStart = getRangeStart(period);
  const transactions = useMemo(() => allTransactions.filter((item) => period === 'all' || item.date >= rangeStart), [allTransactions, period, rangeStart]);
  const income = sumAmount(transactions, 'income');
  const expense = sumAmount(transactions, 'expense');
  const net = income - expense;
  const expenseRows = transactions.filter((item) => item.kind === 'expense');
  const categoryTotals = [...expenseRows.reduce((totals, item) => {
    totals.set(item.category, (totals.get(item.category) ?? 0) + item.amount);
    return totals;
  }, new Map<string, number>()).entries()].sort((first, second) => second[1] - first[1]);
  const topCategory = categoryTotals[0];
  const savingRate = income > 0 ? Math.max(0, (net / income) * 100) : 0;
  const budgetTotal = budgets.reduce((sum, item) => sum + item.limit, 0);
  const monthlyTotals = getMonthlyTotals(transactions);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-[12px] font-medium text-white">Periode laporan</p><p className="mt-1 text-[10px] text-ash">Pilih rentang waktu untuk melihat ringkasan keuangan.</p></div>
        <div className="flex flex-wrap gap-1 rounded-full border border-graphite p-1">
          {([
            { value: 'month', label: 'Bulan ini' },
            { value: 'quarter', label: '3 bulan' },
            { value: 'year', label: 'Tahun ini' },
            { value: 'all', label: 'Semua' },
          ] as const).map((item) => (
            <button key={item.value} type="button" aria-pressed={period === item.value} onClick={() => setPeriod(item.value)} className={`min-h-8 rounded-full px-3 text-[10px] transition ${period === item.value ? 'bg-[#e2e3e9] text-onyx' : 'text-ash hover:text-white'}`}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total pemasukan" value={formatIDR(income)} icon={ArrowDownLeft} hint={periodLabel(period)} />
        <StatCard label="Total pengeluaran" value={formatIDR(expense)} icon={ArrowUpRight} hint={periodLabel(period)} />
        <StatCard label="Arus bersih" value={formatIDR(net)} icon={TrendingUp} hint={net >= 0 ? 'Uang masuk lebih besar' : 'Pengeluaran lebih besar'} accent={net >= 0} />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_.9fr]">
        <div className="surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><p className="text-[12px] text-fog">Komposisi pengeluaran</p><p className="mt-1 text-[10px] text-ash">Berdasarkan kategori · {periodLabel(period)}</p></div><button type="button" onClick={() => exportTransactions(expenseRows, 'fintrack-pengeluaran.csv')} className="button-ghost min-h-9 px-3 text-[10px]"><Download size={13} /> Ekspor CSV</button></div>
          {categoryTotals.length ? <div className="mt-7 space-y-5">{categoryTotals.map(([category, value]) => <CategoryBar key={category} label={category} value={value} total={expense} />)}</div> : <p className="mt-6 text-[11px] text-ash">Belum ada transaksi pada periode ini.</p>}
        </div>

        <div className="surface p-5 sm:p-6">
          <p className="text-[12px] text-fog">Ringkasan {periodLabel(period)}</p>
          <h2 className="display mt-3 text-[29px] text-white">{net >= 0 ? 'Arus masih positif.' : 'Saatnya tinjau pengeluaran.'}</h2>
          <p className="mt-3 text-[12px] leading-6 text-fog">{transactions.length ? `Pemasukan tercatat ${formatIDR(income)} dan pengeluaran ${formatIDR(expense)}. Selisih yang tersisa ${formatIDR(net)}.` : 'Belum ada transaksi pada periode ini.'}</p>
          <div className="mt-6 divide-y divide-graphite border-y border-graphite">
            {[{ label: 'Jumlah transaksi', value: String(transactions.length) }, { label: 'Rasio tabungan', value: `${Math.round(savingRate)}%` }, { label: 'Total batas anggaran', value: formatIDR(budgetTotal) }].map((row) => <div key={row.label} className="flex items-center justify-between gap-3 py-3 text-[11px]"><span className="text-fog">{row.label}</span><span className="font-medium text-bone">{row.value}</span></div>)}
          </div>
          <p className="mt-5 rounded-lg border border-graphite bg-carbon p-3 text-[10px] leading-5 text-ash">{topCategory ? `Kategori dengan pengeluaran tertinggi adalah ${topCategory[0]} sebesar ${formatIDR(topCategory[1])}.` : 'Insight kategori akan muncul ketika terdapat pengeluaran.'}</p>
        </div>
      </section>

      {chartsEnabled ? <section className="surface mt-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[12px] font-medium text-white">Tren arus bersih</p><p className="mt-1 text-[10px] text-ash">Visualisasi transaksi berdasarkan periode</p></div><span className="text-[10px] text-ash">{period === 'month' ? '30 hari' : period === 'quarter' ? '3 bulan' : period === 'year' ? '12 bulan' : 'Semua data'}</span></div>
        <div className="mt-5"><LineChart period={period === 'month' ? '1M' : period === 'quarter' ? '3M' : '1T'} transactions={transactions} /></div>
      </section> : <p className="mt-4 rounded-md border border-dashed border-graphite p-5 text-center text-[11px] text-ash">Grafik dinonaktifkan melalui pengaturan.</p>}

      <section className="surface mt-4 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-graphite px-5 py-4 sm:px-6"><div><p className="text-[12px] font-medium text-white">Detail transaksi laporan</p><p className="mt-1 text-[10px] text-ash">Pemasukan dan pengeluaran sesuai filter periode</p></div><Link href="/transactions" className="text-[10px] text-mist hover:text-white">Buka transaksi <ArrowRight size={12} className="ml-1 inline" /></Link></div>
        <TransactionTable rows={[...transactions].sort((first, second) => second.date.localeCompare(first.date))} />
      </section>

      <p className="mt-3 text-[10px] text-ash">Periode bulan berjalan: {getCurrentMonthLabel()}.</p>
      {chartsEnabled ? <MonthlyBars data={monthlyTotals} /> : null}
    </>
  );
}

function sumAmount(items: Transaction[], kind: Transaction['kind']) {
  return items.filter((item) => item.kind === kind).reduce((sum, item) => sum + item.amount, 0);
}

function getRangeStart(period: ReportPeriod) {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  if (period === 'quarter') start.setMonth(start.getMonth() - 2);
  if (period === 'year') start.setMonth(0);
  return `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-01`;
}

function periodLabel(period: ReportPeriod) {
  if (period === 'month') return 'Bulan ini';
  if (period === 'quarter') return 'Tiga bulan terakhir';
  if (period === 'year') return 'Tahun ini';
  return 'Semua data';
}

function getMonthlyTotals(items: Transaction[]) {
  const totals = new Map<string, { income: number; expense: number }>();
  items.forEach((item) => {
    const month = item.date.slice(0, 7);
    const current = totals.get(month) ?? { income: 0, expense: 0 };
    current[item.kind] += item.amount;
    totals.set(month, current);
  });
  return [...totals.entries()].sort((first, second) => first[0].localeCompare(second[0])).slice(-6);
}

function MonthlyBars({ data }: { data: [string, { income: number; expense: number }][] }) {
  const maximum = Math.max(1, ...data.flatMap(([, values]) => [values.income, values.expense]));

  return (
    <section className="surface mt-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[12px] font-medium text-white">Pemasukan dan pengeluaran per bulan</p><p className="mt-1 text-[10px] text-ash">Perbandingan pemasukan dan pengeluaran selama enam bulan terakhir</p></div><div className="flex gap-3 text-[10px] text-ash"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#c5b17b]" />Pemasukan</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#777a88]" />Pengeluaran</span></div></div>
      {data.length ? (
        <div className="mt-7 grid grid-cols-3 gap-4 sm:grid-cols-6">
          {data.map(([month, values]) => <div key={month} className="flex flex-col items-center gap-2"><div className="flex h-36 w-full items-end justify-center gap-1 border-b border-graphite pb-1"><div title={`Pemasukan ${formatIDR(values.income)}`} className="w-3 rounded-t-sm bg-[#c5b17b] sm:w-5" style={{ height: `${Math.max(3, (values.income / maximum) * 100)}%` }} /><div title={`Pengeluaran ${formatIDR(values.expense)}`} className="w-3 rounded-t-sm bg-[#777a88] sm:w-5" style={{ height: `${Math.max(3, (values.expense / maximum) * 100)}%` }} /></div><span className="text-[9px] text-ash">{new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(`${month}-01T12:00:00`))}</span></div>)}
        </div>
      ) : <p className="mt-6 text-[11px] text-ash">Belum ada data untuk ditampilkan.</p>}
    </section>
  );
}
