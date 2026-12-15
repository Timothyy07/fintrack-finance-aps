import { useEffect, type FormEvent } from 'react';
import { useForm } from '@inertiajs/react';
import { X } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/categories';
import { getLocalDateInputValue } from '@/lib/format';
import type { Transaction } from '@/types/finance';

type QuickAddDialogProps = {
  onClose: () => void;
  transaction?: Transaction | null;
};

export function QuickAddDialog({ onClose, transaction = null }: QuickAddDialogProps) {
  const { data, setData, post, put, processing, errors, reset } = useForm({
    kind: transaction?.kind ?? 'expense' as 'expense' | 'income',
    title: transaction?.title ?? '',
    amount: transaction ? String(transaction.amount) : '',
    date: transaction?.date ?? getLocalDateInputValue(),
    category: transaction?.category ?? EXPENSE_CATEGORIES[0],
    note: transaction?.note ?? '',
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const categories = data.kind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleKindChange = (kind: 'expense' | 'income') => {
    setData('kind', kind);
    setData('category', kind === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const options = {
      preserveScroll: true,
      onSuccess: () => {
        reset();
        onClose();
      },
    };

    if (transaction) {
      put(`/transactions/${transaction.id}`, options);
      return;
    }

    post('/transactions', options);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="quick-add-title" className="surface my-auto w-full max-w-[500px] p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{transaction ? 'UBAH TRANSAKSI' : 'TRANSAKSI BARU'}</p>
            <h2 id="quick-add-title" className="display mt-2 text-[29px] text-white">{transaction ? 'Perbarui transaksi' : 'Catat transaksi'}</h2>
            <p className="mt-2 text-[11px] leading-5 text-fog">Lengkapi informasi transaksi yang ingin dicatat.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup formulir" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-graphite text-fog hover:text-white">
            <X size={16} />
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-2 rounded-full border border-graphite p-1">
            <button type="button" aria-pressed={data.kind === 'expense'} onClick={() => handleKindChange('expense')} className={`min-h-9 rounded-full text-[11px] transition ${data.kind === 'expense' ? 'bg-[#e2e3e9] font-medium text-onyx' : 'text-mist hover:text-white'}`}>
              Pengeluaran
            </button>
            <button type="button" aria-pressed={data.kind === 'income'} onClick={() => handleKindChange('income')} className={`min-h-9 rounded-full text-[11px] transition ${data.kind === 'income' ? 'bg-[#e2e3e9] font-medium text-onyx' : 'text-mist hover:text-white'}`}>
              Pemasukan
            </button>
          </div>

          <div>
            <label htmlFor="transaction-title" className="mb-2 block text-[11px] text-mist">Nama transaksi</label>
            <input id="transaction-title" value={data.title} onChange={(event) => setData('title', event.target.value)} placeholder={data.kind === 'income' ? 'Gaji part-time' : 'Makan siang'} className="field rounded-md" required maxLength={120} />
            {errors.title ? <p className="form-error">{errors.title}</p> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="transaction-amount" className="mb-2 block text-[11px] text-mist">Nominal (Rp)</label>
              <input id="transaction-amount" type="number" min="1" step="1" value={data.amount} onChange={(event) => setData('amount', event.target.value)} placeholder="0" className="field rounded-md" required />
              {errors.amount ? <p className="form-error">{errors.amount}</p> : null}
            </div>
            <div>
              <label htmlFor="transaction-date" className="mb-2 block text-[11px] text-mist">Tanggal</label>
              <input id="transaction-date" type="date" value={data.date} onChange={(event) => setData('date', event.target.value)} className="field rounded-md" required />
              {errors.date ? <p className="form-error">{errors.date}</p> : null}
            </div>
          </div>

          <div>
            <label htmlFor="transaction-category" className="mb-2 block text-[11px] text-mist">Kategori</label>
            <select id="transaction-category" value={data.category} onChange={(event) => setData('category', event.target.value)} className="field rounded-md">
              {[...new Set([...categories, data.category])].map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            {errors.category ? <p className="form-error">{errors.category}</p> : null}
          </div>

          <div>
            <label htmlFor="transaction-note" className="mb-2 block text-[11px] text-mist">Catatan (opsional)</label>
            <textarea id="transaction-note" value={data.note} onChange={(event) => setData('note', event.target.value)} placeholder="Tambahkan catatan singkat" rows={2} className="field resize-y rounded-md" />
            {errors.note ? <p className="form-error">{errors.note}</p> : null}
          </div>

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="button-ghost flex-1 text-[11px]">Batal</button>
            <button type="submit" disabled={processing} className="button-primary flex-1 text-[11px]">{processing ? 'Menyimpan...' : transaction ? 'Simpan perubahan' : 'Simpan transaksi'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
