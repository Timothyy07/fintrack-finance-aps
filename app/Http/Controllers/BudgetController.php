<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Support\ActivityLogger;
use App\Support\FinTrackPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BudgetController extends Controller
{
    public function index(): Response
    {
        $month = now()->format('Y-m');

        $budgets = Budget::query()
            ->where('month', $month)
            ->orderBy('category')
            ->get()
            ->map(fn (Budget $budget) => FinTrackPresenter::budget($budget));

        return Inertia::render('Budgets/Index', [
            'budgets' => $budgets,
            'month' => $month,
        ]);
    }

    /**
     * Simpan daftar anggaran untuk bulan berjalan.
     * Kategori yang dihapus dari form juga dihapus dari bulan tersebut.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'budgets' => ['present', 'array', 'max:50'],
            'budgets.*.category' => ['required', 'string', 'max:60', 'distinct:ignore_case'],
            'budgets.*.limit' => ['required', 'integer', 'min:0'],
        ]);

        $month = now()->format('Y-m');

        DB::transaction(function () use ($validated, $month): void {
            $categories = [];

            foreach ($validated['budgets'] as $item) {
                $category = trim($item['category']);
                $categories[] = $category;

                Budget::updateOrCreate(
                    ['category' => $category, 'month' => $month],
                    ['limit_amount' => $item['limit']],
                );
            }

            $query = Budget::query()->where('month', $month);

            if ($categories === []) {
                $query->delete();
            } else {
                $query->whereNotIn('category', $categories)->delete();
            }

            ActivityLogger::record('Anggaran bulan '.$month.' diperbarui');
        });

        return redirect()->back()->with('success', 'Anggaran berhasil diperbarui.');
    }
}
