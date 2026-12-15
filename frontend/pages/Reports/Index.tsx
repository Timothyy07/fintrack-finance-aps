import { Head } from '@inertiajs/react';
import { ReportsPage } from '@/features/reports-page';
import type { Budget, Transaction } from '@/types/finance';

type Props = { transactions: Transaction[]; budgets: Budget[] };

export default function Index(props: Props) {
  return <><Head title="Laporan" /><ReportsPage {...props} /></>;
}
