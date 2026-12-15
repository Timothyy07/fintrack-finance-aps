<?php

namespace App\Support;

use App\Models\Activity;
use App\Models\Budget;
use App\Models\SavingGoal;
use App\Models\Transaction;
use Carbon\Carbon;

class FinTrackPresenter
{
    public static function transaction(Transaction $transaction): array
    {
        return [
            'id' => $transaction->id,
            'title' => $transaction->title,
            'category' => $transaction->category,
            'date' => $transaction->date->format('Y-m-d'),
            'amount' => (int) $transaction->amount,
            'kind' => $transaction->kind,
            'note' => $transaction->note ?? '',
            'favorite' => (bool) $transaction->favorite,
        ];
    }

    public static function budget(Budget $budget): array
    {
        $start = Carbon::createFromFormat('Y-m', $budget->month)->startOfMonth();
        $end = $start->copy()->endOfMonth();

        $spent = Transaction::query()
            ->where('category', $budget->category)
            ->where('kind', 'expense')
            ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
            ->sum('amount');

        return [
            'id' => $budget->id,
            'category' => $budget->category,
            'limit' => (int) $budget->limit_amount,
            'spent' => (int) $spent,
        ];
    }

    public static function goal(SavingGoal $goal): array
    {
        return [
            'id' => $goal->id,
            'name' => $goal->name,
            'target' => (int) $goal->target_amount,
            'saved' => (int) $goal->saved_amount,
            'dueDate' => $goal->due_date->format('Y-m-d'),
            'contributions' => $goal->relationLoaded('contributions')
                ? $goal->contributions->map(fn ($contribution) => [
                    'id' => $contribution->id,
                    'amount' => (int) $contribution->amount,
                    'note' => $contribution->note ?? '',
                    'date' => $contribution->contribution_date->format('Y-m-d'),
                ])->values()->all()
                : [],
        ];
    }

    public static function activity(Activity $activity): array
    {
        return [
            'id' => $activity->id,
            'text' => $activity->text,
            'date' => $activity->date->format('Y-m-d'),
        ];
    }
}
