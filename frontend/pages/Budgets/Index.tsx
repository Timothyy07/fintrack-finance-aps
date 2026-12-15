import { Head } from '@inertiajs/react';
import { BudgetsPage } from '@/features/budgets-page';
import type { Budget } from '@/types/finance';

type Props = { budgets: Budget[]; month: string };

export default function Index(props: Props) {
  return <><Head title="Anggaran" /><BudgetsPage {...props} /></>;
}
