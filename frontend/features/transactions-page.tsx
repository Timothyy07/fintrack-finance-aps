import { useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import { Download, Search } from 'lucide-react';
import { QuickAddDialog } from '@/components/ui/quick-add-dialog';
import { TransactionTable } from '@/components/ui/transaction-table';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/categories';
import { exportTransactions } from '@/lib/export';
import type { Transaction } from '@/types/finance';

type TransactionFilter = 'Semua' | 'Pemasukan' | 'Pengeluaran' | 'Favorit';

type TransactionsPageProps = {
  transactions: Transaction[];
  categories: string[];
};

export function TransactionsPage({ transactions, categories }: TransactionsPageProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionFilter>('Semua');
  const [categoryFilter, setCategoryFilter] = useState('Semua kategori');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const allCategories = [...new Set([...categories, ...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])].sort();

  const filteredTransactions = useMemo(() => transactions.filter((item) => {
    const searchText = `${item.title} ${item.category} ${item.note}`.toLocaleLowerCase('id-ID');
    const matchesSearch = searchText.includes(query.toLocaleLowerCase('id-ID'));
    const matchesType = typeFilter === 'Semua'
      || (typeFilter === 'Pemasukan' && item.kind === 'income')
      || (typeFilter === 'Pengeluaran' && item.kind === 'expense')
      || (typeFilter === 'Favorit' && item.favorite);
    const matchesCategory = categoryFilter === 'Semua kategori' || item.category === categoryFilter;
    return matchesSearch && matchesType && matchesCategory;
  }).sort((first, second) => second.date.localeCompare(first.date)), [categoryFilter, query, transactions, typeFilter]);

  const toggleFavorite = (id: number) => {
    router.patch(`/transactions/${id}/favorite`, {}, { preserveScroll: true });
  };

  const deleteTransaction = (transaction: Transaction) => {
    const confirmed = window.confirm(`Hapus transaksi "${transaction.title}"? Tindakan ini tidak dapat dibatalkan.`);
    if (confirmed) {
      router.delete(`/transactions/${transaction.id}`, { preserveScroll: true });
    }
  };

  return (
    <>
      <section className="surface overflow-hidden">
        <div className="border-b border-graphite p-4 sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative min-w-0 flex-1 xl:max-w-[410px]">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ash" />
              <input aria-label="Cari transaksi" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari transaksi atau kategori..." className="field field-with-icon text-[12px]" />
            </div>
            <div className="flex flex-wrap gap-2">
              <select aria-label="Filter kategori" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="field min-h-10 w-auto min-w-[150px] py-2 text-[11px]">
                <option>Semua kategori</option>
                {allCategories.map((category) => <option key={category}>{category}</option>)}
              </select>
              <button type="button" onClick={() => exportTransactions(filteredTransactions)} className="button-ghost min-h-10 gap-2 px-3 text-[11px]"><Download size={14} /> Ekspor CSV</button>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['Semua', 'Pemasukan', 'Pengeluaran', 'Favorit'] as const).map((filter) => (
                <button key={filter} type="button" aria-pressed={typeFilter === filter} onClick={() => setTypeFilter(filter)} className={`rounded-full border px-3 py-2 text-[10px] transition ${typeFilter === filter ? 'border-[#777a88] bg-[#1c1d22] text-white' : 'border-graphite text-ash hover:text-white'}`}>
                  {filter}
                </button>
              ))}
            </div>
            <span className="text-[10px] text-ash">{filteredTransactions.length} transaksi ditemukan</span>
          </div>
        </div>
        <TransactionTable
          rows={filteredTransactions}
          showNote
          showActions
          onToggleFavorite={toggleFavorite}
          onEdit={setEditingTransaction}
          onDelete={deleteTransaction}
        />
      </section>

      {editingTransaction ? (
        <QuickAddDialog
          key={editingTransaction.id}
          transaction={editingTransaction}
          onClose={() => setEditingTransaction(null)}
        />
      ) : null}
    </>
  );
}
