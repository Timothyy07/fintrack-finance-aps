import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Activity, Check, Plus, Trash2 } from 'lucide-react';
import { formatIDR } from '@/lib/format';
import { EXPENSE_CATEGORIES } from '@/lib/categories';
import type { Budget } from '@/types/finance';

type BudgetPageProps = { budgets: Budget[]; month: string };
type BudgetFormRow = { id: number; category: string; limit: string };

export function BudgetsPage({ budgets, month }: BudgetPageProps) {
  const { data, setData, put, processing, errors } = useForm<{ budgets: BudgetFormRow[] }>({
    budgets: budgets.map((budget) => ({ id: budget.id, category: budget.category, limit: String(budget.limit) })),
  });
  const [newCategory, setNewCategory] = useState('');

  const budgetTotal = useMemo(() => data.budgets.reduce((sum, item) => sum + Number(item.limit || 0), 0), [data.budgets]);
  const budgetUsed = data.budgets.reduce((sum, budget) => {
    const savedBudget = budgets.find((item) => item.category === budget.category);
    return sum + (savedBudget?.spent ?? 0);
  }, 0);
  const budgetLeft = budgetTotal - budgetUsed;
  const percentUsed = budgetTotal > 0 ? Math.min(100, Math.round((budgetUsed / budgetTotal) * 100)) : 0;
  const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date(`${month}-01T12:00:00`));
  const availableCategories = EXPENSE_CATEGORIES.filter((category) => !data.budgets.some((budget) => budget.category === category));

  const updateLimit = (index: number, value: string) => {
    setData('budgets', data.budgets.map((item, rowIndex) => rowIndex === index ? { ...item, limit: value } : item));
  };

  const addBudget = () => {
    if (!newCategory || data.budgets.some((item) => item.category === newCategory)) return;

    setData('budgets', [
      ...data.budgets,
      { id: -Date.now(), category: newCategory, limit: '0' },
    ]);
    setNewCategory('');
  };

  const removeBudget = (category: string) => {
    setData('budgets', data.budgets.filter((item) => item.category !== category));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    put('/budgets', { preserveScroll: true });
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
      <section className="surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-[12px] text-fog">Anggaran {monthLabel}</p><p className="display mt-2 text-[32px] text-white">{formatIDR(budgetUsed)} <span className="text-[13px] text-ash">/ {formatIDR(budgetTotal)}</span></p></div>
          <span className="rounded-full border border-[#39352b] px-3 py-1.5 text-[10px] text-[#c5b17b]">Dalam rencana</span>
        </div>
        <div role="progressbar" aria-label="Penggunaan anggaran bulan ini" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentUsed} className="mt-5 h-2 overflow-hidden rounded-full bg-graphite">
          <div className="h-full rounded-full bg-gradient-to-r from-[#ae9357] to-[#fff0cc]" style={{ width: `${percentUsed}%` }} />
        </div>
        <div className="mt-3 flex items-center justify-between text-[10px]"><span className="text-[#c5b17b]">{percentUsed}% terpakai</span><span className="text-ash">Sisa {formatIDR(budgetLeft)}</span></div>

        <form className="mt-7" onSubmit={handleSubmit}>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-[12px] font-medium text-white">Batas per kategori</h2><span className="text-[10px] text-ash">IDR / bulan</span></div>
          <div className="divide-y divide-graphite">
            {data.budgets.map((budget, index) => {
              const original = budgets.find((item) => item.id === budget.id || item.category === budget.category);
              const spent = original?.spent ?? 0;
              const limit = Number(budget.limit || 0);
              const percent = limit > 0 ? (spent / limit) * 100 : 0;
              const error = errors[`budgets.${index}.limit` as keyof typeof errors];

              return (
                <div key={budget.id} className="py-4 first:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor={`budget-${budget.id}`} className="text-[12px] text-bone">{budget.category}</label>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-ash">Terpakai {formatIDR(spent)}</span>
                      <button type="button" onClick={() => removeBudget(budget.category)} aria-label={`Hapus anggaran ${budget.category}`} title={`Hapus anggaran ${budget.category}`} className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ash transition hover:bg-red-950/40 hover:text-red-300"><Trash2 size={13} /></button>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-graphite"><div className={`h-full rounded-full ${percent > 100 ? 'bg-[#c78068]' : 'bg-gradient-to-r from-[#ae9357] to-[#fff0cc]'}`} style={{ width: `${Math.min(100, percent)}%` }} /></div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[10px] text-ash">Batas:</span>
                    <div className="relative max-w-[190px] flex-1"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-ash">Rp</span><input id={`budget-${budget.id}`} type="number" min="0" step="10000" value={budget.limit} onChange={(event) => updateLimit(index, event.target.value)} className="field field-with-prefix rounded-md py-2 pr-3 text-[11px]" /></div>
                    <span className="ml-auto text-[10px] text-ash">{Math.round(percent)}%</span>
                  </div>
                  {error ? <p className="form-error">{String(error)}</p> : null}
                </div>
              );
            })}
            {!data.budgets.length ? <p className="py-5 text-center text-[11px] text-ash">Belum ada anggaran untuk bulan ini.</p> : null}
          </div>
          {errors.budgets ? <p className="form-error">{String(errors.budgets)}</p> : null}

          {availableCategories.length ? (
            <div className="mt-5 flex flex-col gap-2 border-t border-graphite pt-5 sm:flex-row">
              <label htmlFor="new-budget-category" className="sr-only">Kategori anggaran baru</label>
              <select id="new-budget-category" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} className="field min-h-10 flex-1 rounded-md text-[11px]">
                <option value="">Pilih kategori untuk ditambahkan</option>
                {availableCategories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              <button type="button" onClick={addBudget} disabled={!newCategory} className="button-ghost min-h-10 text-[11px] disabled:opacity-40"><Plus size={14} /> Tambah kategori</button>
            </div>
          ) : null}

          <button type="submit" disabled={processing} className="button-primary mt-5 w-full text-[11px]">{processing ? 'Menyimpan...' : 'Terapkan perubahan'} <Check size={14} /></button>
        </form>
      </section>

      <section className="surface h-fit p-5 sm:p-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-graphite text-copper"><Activity size={17} /></div>
        <h2 className="display mt-6 text-[27px] text-white">Sedikit ruang, lebih tenang.</h2>
        <p className="mt-3 text-[12px] leading-6 text-fog">Gunakan batas sebagai panduan, bukan hukuman. Sesuaikan angka dengan kebutuhan kuliah, tempat tinggal, dan rutinitasmu.</p>
        <div className="mt-6 space-y-3 border-t border-graphite pt-5">
          {[{ label: 'Total batas bulanan', value: formatIDR(budgetTotal) }, { label: 'Total pengeluaran', value: formatIDR(budgetUsed) }, { label: 'Sisa anggaran', value: formatIDR(budgetLeft) }].map((row) => <div key={row.label} className="flex items-center justify-between gap-3 text-[11px]"><span className="text-fog">{row.label}</span><span className="font-medium text-bone">{row.value}</span></div>)}
        </div>
      </section>
    </div>
  );
}
