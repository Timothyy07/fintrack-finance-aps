<?php

namespace App\Http\Controllers;

use App\Models\SavingGoal;
use App\Support\ActivityLogger;
use App\Support\FinTrackPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class GoalController extends Controller
{
    public function index(): Response
    {
        $goals = SavingGoal::query()
            ->with(['contributions' => fn ($query) => $query->orderByDesc('contribution_date')->orderByDesc('id')])
            ->orderBy('due_date')
            ->orderBy('id')
            ->get()
            ->map(fn (SavingGoal $goal) => FinTrackPresenter::goal($goal));

        return Inertia::render('Goals/Index', ['goals' => $goals]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateGoal($request);

        DB::transaction(function () use ($validated): void {
            $goal = SavingGoal::create([
                'name' => $validated['name'],
                'target_amount' => $validated['target'],
                'saved_amount' => 0,
                'due_date' => $validated['dueDate'],
            ]);

            ActivityLogger::record('Target tabungan '.$goal->name.' dibuat');
        });

        return redirect()->back()->with('success', 'Target tabungan berhasil dibuat.');
    }

    public function update(Request $request, SavingGoal $goal): RedirectResponse
    {
        $validated = $this->validateGoal($request);

        if ($validated['target'] < $goal->saved_amount) {
            return redirect()->back()
                ->withErrors(['target' => 'Target tidak boleh lebih kecil dari tabungan yang sudah terkumpul.'])
                ->withInput();
        }

        DB::transaction(function () use ($goal, $validated): void {
            $goal->update([
                'name' => $validated['name'],
                'target_amount' => $validated['target'],
                'due_date' => $validated['dueDate'],
            ]);

            ActivityLogger::record('Target tabungan '.$goal->name.' diperbarui');
        });

        return redirect()->back()->with('success', 'Target tabungan berhasil diperbarui.');
    }

    public function destroy(SavingGoal $goal): RedirectResponse
    {
        DB::transaction(function () use ($goal): void {
            $name = $goal->name;
            $goal->delete();
            ActivityLogger::record('Target tabungan '.$name.' dihapus');
        });

        return redirect()->back()->with('success', 'Target tabungan berhasil dihapus.');
    }

    public function addSavings(Request $request, SavingGoal $goal): RedirectResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'integer', 'min:1'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($goal, $validated): void {
            $lockedGoal = SavingGoal::query()->lockForUpdate()->findOrFail($goal->id);
            $remaining = max(0, $lockedGoal->target_amount - $lockedGoal->saved_amount);

            if ($validated['amount'] > $remaining) {
                throw ValidationException::withMessages([
                    'amount' => 'Nominal melebihi sisa target tabungan.',
                ]);
            }

            $lockedGoal->increment('saved_amount', $validated['amount']);
            $lockedGoal->contributions()->create([
                'amount' => $validated['amount'],
                'note' => $validated['note'] ?? null,
                'contribution_date' => now()->toDateString(),
            ]);

            ActivityLogger::record('Tabungan untuk '.$lockedGoal->name.' ditambahkan sebesar Rp'.number_format($validated['amount'], 0, ',', '.'));
        });

        return redirect()->back()->with('success', 'Tabungan berhasil ditambahkan.');
    }

    private function validateGoal(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'target' => ['required', 'integer', 'min:1'],
            'dueDate' => ['required', 'date'],
        ]);
    }
}
