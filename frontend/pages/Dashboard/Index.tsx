import { Head } from '@inertiajs/react';
import { DashboardPage } from '@/features/dashboard-page';
import type { ActivityItem, Budget, SavingGoal, Transaction } from '@/types/finance';

type Props = {
  transactions: Transaction[];
  currentMonthTransactions: Transaction[];
  budgets: Budget[];
  goals: SavingGoal[];
  activities: ActivityItem[];
};

export default function Index(props: Props) {
  return <><Head title="Dashboard" /><DashboardPage {...props} /></>;
}
