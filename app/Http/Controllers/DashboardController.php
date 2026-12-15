<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\Budget;
use App\Models\SavingGoal;
use App\Models\Transaction;
use App\Support\FinTrackPresenter;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $today = Carbon::today();
        $monthStart = $today->copy()->startOfMonth();
        $monthEnd = $today->copy()->endOfMonth();

        $transactions = Transaction::query()
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->get();

        $currentMonthTransactions = $transactions->filter(function (Transaction $transaction) use ($monthStart, $monthEnd) {
            $date = $transaction->date->format('Y-m-d');
            return $date >= $monthStart->toDateString() && $date <= $monthEnd->toDateString();
        })->values();

        $budgets = Budget::query()
            ->where('month', $today->format('Y-m'))
            ->orderBy('id')
            ->get()
            ->map(fn (Budget $budget) => FinTrackPresenter::budget($budget));

        return Inertia::render('Dashboard/Index', [
            'transactions' => $transactions->map(fn (Transaction $transaction) => FinTrackPresenter::transaction($transaction)),
            'currentMonthTransactions' => $currentMonthTransactions->map(fn (Transaction $transaction) => FinTrackPresenter::transaction($transaction)),
            'budgets' => $budgets,
            'goals' => SavingGoal::query()->orderBy('due_date')->get()->map(fn (SavingGoal $goal) => FinTrackPresenter::goal($goal)),
            'activities' => Activity::query()->orderByDesc('date')->orderByDesc('id')->limit(5)->get()->map(fn (Activity $activity) => FinTrackPresenter::activity($activity)),
        ]);
    }
}
