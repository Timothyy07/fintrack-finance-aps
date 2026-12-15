import { Head } from '@inertiajs/react';
import { GoalsPage } from '@/features/goals-page';
import type { SavingGoal } from '@/types/finance';

type Props = { goals: SavingGoal[] };

export default function Index(props: Props) {
  return <><Head title="Target tabungan" /><GoalsPage {...props} /></>;
}
