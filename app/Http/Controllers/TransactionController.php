<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Support\ActivityLogger;
use App\Support\FinTrackPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(): Response
    {
        $transactions = Transaction::query()
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('Transactions/Index', [
            'transactions' => $transactions->map(
                fn (Transaction $transaction) => FinTrackPresenter::transaction($transaction)
            ),
            'categories' => $transactions->pluck('category')->unique()->sort()->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateTransaction($request);

        DB::transaction(function () use ($validated): void {
            Transaction::create($validated);
            ActivityLogger::record('Transaksi '.$validated['title'].' ditambahkan');
        });

        return redirect()->back()->with('success', 'Transaksi berhasil disimpan.');
    }

    public function update(Request $request, Transaction $transaction): RedirectResponse
    {
        $validated = $this->validateTransaction($request);

        DB::transaction(function () use ($transaction, $validated): void {
            $transaction->update($validated);
            ActivityLogger::record('Transaksi '.$transaction->title.' diperbarui');
        });

        return redirect()->back()->with('success', 'Transaksi berhasil diperbarui.');
    }

    public function destroy(Transaction $transaction): RedirectResponse
    {
        DB::transaction(function () use ($transaction): void {
            $title = $transaction->title;
            $transaction->delete();
            ActivityLogger::record('Transaksi '.$title.' dihapus');
        });

        return redirect()->back()->with('success', 'Transaksi berhasil dihapus.');
    }

    public function toggleFavorite(Transaction $transaction): RedirectResponse
    {
        DB::transaction(function () use ($transaction): void {
            $transaction->update(['favorite' => ! $transaction->favorite]);
            ActivityLogger::record(
                ($transaction->favorite ? 'Transaksi ' : 'Favorit transaksi ').
                $transaction->title.
                ($transaction->favorite ? ' ditambahkan ke favorit' : ' dihapus')
            );
        });

        return redirect()->back()->with('success', 'Status favorit transaksi diperbarui.');
    }

    private function validateTransaction(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'category' => ['required', 'string', 'max:60'],
            'date' => ['required', 'date'],
            'amount' => ['required', 'integer', 'min:1'],
            'kind' => ['required', 'in:income,expense'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);
    }
}
