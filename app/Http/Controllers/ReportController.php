<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Models\Transaction;
use App\Support\FinTrackPresenter;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(): Response
    {
        $transactions = Transaction::query()->orderByDesc('date')->orderByDesc('id')->get();
        $budgets = Budget::query()->where('month', now()->format('Y-m'))->orderBy('id')->get()
            ->map(fn (Budget $budget) => FinTrackPresenter::budget($budget));

        return Inertia::render('Reports/Index', [
            'transactions' => $transactions->map(fn (Transaction $transaction) => FinTrackPresenter::transaction($transaction)),
            'budgets' => $budgets,
        ]);
    }
}
