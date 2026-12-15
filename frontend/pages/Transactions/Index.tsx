import { Head } from '@inertiajs/react';
import { TransactionsPage } from '@/features/transactions-page';
import type { Transaction } from '@/types/finance';

type Props = { transactions: Transaction[]; categories: string[] };

export default function Index(props: Props) {
  return <><Head title="Transaksi" /><TransactionsPage {...props} /></>;
}
