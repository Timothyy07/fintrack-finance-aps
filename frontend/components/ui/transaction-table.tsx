import { ArrowDownLeft, Heart, Pencil, Trash2 } from 'lucide-react';
import type { Transaction } from '@/types/finance';
import { formatDate, formatIDR } from '@/lib/format';

type TransactionTableProps = {
  rows: Transaction[];
  showNote?: boolean;
  showActions?: boolean;
  onToggleFavorite?: (id: number) => void;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
};

export function TransactionTable({
  rows,
  showNote = false,
  showActions = false,
  onToggleFavorite,
  onEdit,
  onDelete,
}: TransactionTableProps) {
  if (!rows.length) {
    return <div className="px-5"><p className="py-10 text-center text-[11px] text-ash">Tidak ada transaksi pada tampilan ini.</p></div>;
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[650px] border-collapse text-left">
        <thead>
          <tr className="border-b border-graphite text-[10px] text-ash">
            <th className="px-4 py-3 font-medium sm:px-6">Transaksi</th>
            <th className="px-3 py-3 font-medium">Kategori</th>
            <th className="px-3 py-3 font-medium">Tanggal</th>
            <th className="px-3 py-3 text-right font-medium">Nominal</th>
            {showActions ? <th className="px-4 py-3 text-right font-medium sm:px-6">Aksi</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => {
            const isIncome = item.kind === 'income';
            const initial = item.title.trim().slice(0, 1).toUpperCase() || '?';

            return (
              <tr key={item.id} className="border-b border-graphite/75 last:border-0 transition hover:bg-white/[.015]">
                <td className="px-4 py-3.5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-graphite text-[11px] ${isIncome ? 'bg-[#26251d] text-[#d7c99f]' : 'bg-carbon text-silver'}`}>
                      {isIncome ? <ArrowDownLeft size={14} /> : initial}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-bone">{item.title}</p>
                      {showNote && item.note ? <p className="mt-1 max-w-[180px] truncate text-[10px] text-ash">{item.note}</p> : null}
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5 text-[10px] text-fog">{item.category}</td>
                <td className="px-3 py-3.5 text-[10px] text-fog">{formatDate(item.date)}</td>
                <td className={`whitespace-nowrap px-3 py-3.5 text-right text-[11px] font-medium ${isIncome ? 'text-[#d5c18d]' : 'text-bone'}`}>
                  {isIncome ? '+' : '−'}{formatIDR(item.amount)}
                </td>
                {showActions ? (
                  <td className="px-3 py-3.5 text-right sm:px-5">
                    <div className="inline-flex items-center gap-1">
                      {onToggleFavorite ? (
                        <button type="button" title={item.favorite ? 'Hapus dari favorit' : 'Tambahkan ke favorit'} aria-label={item.favorite ? 'Hapus dari favorit' : 'Tambahkan ke favorit'} onClick={() => onToggleFavorite(item.id)} className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white/5 ${item.favorite ? 'text-copper' : 'text-ash hover:text-white'}`}>
                          <Heart size={14} fill={item.favorite ? 'currentColor' : 'none'} />
                        </button>
                      ) : null}
                      {onEdit ? (
                        <button type="button" title="Ubah transaksi" aria-label={`Ubah transaksi ${item.title}`} onClick={() => onEdit(item)} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ash transition hover:bg-white/5 hover:text-white">
                          <Pencil size={14} />
                        </button>
                      ) : null}
                      {onDelete ? (
                        <button type="button" title="Hapus transaksi" aria-label={`Hapus transaksi ${item.title}`} onClick={() => onDelete(item)} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ash transition hover:bg-red-950/40 hover:text-red-300">
                          <Trash2 size={14} />
                        </button>
                      ) : null}
                    </div>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
