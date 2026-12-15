export type TransactionKind = 'income' | 'expense';

export type Transaction = {
  id: number;
  title: string;
  category: string;
  date: string;
  amount: number;
  kind: TransactionKind;
  note: string;
  favorite: boolean;
};

export type Budget = {
  id: number;
  category: string;
  limit: number;
  spent: number;
};

export type SavingContribution = {
  id: number;
  amount: number;
  note: string;
  date: string;
};

export type SavingGoal = {
  id: number;
  name: string;
  target: number;
  saved: number;
  dueDate: string;
  contributions: SavingContribution[];
};

export type ActivityItem = {
  id: number;
  text: string;
  date: string;
};

export type AppSettings = {
  language: 'id';
  currency: 'IDR';
  theme: 'dark';
  animationsEnabled: boolean;
  chartsEnabled: boolean;
  responsiveEnabled: boolean;
};
