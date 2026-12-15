<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use App\Support\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(): Response
    {
        $settings = Setting::firstOrCreate(['id' => 1]);

        return Inertia::render('Settings/Index', [
            'settings' => [
                'language' => $settings->language,
                'currency' => $settings->currency,
                'theme' => $settings->theme,
                'animationsEnabled' => $settings->animations_enabled,
                'chartsEnabled' => $settings->charts_enabled,
                'responsiveEnabled' => $settings->responsive_enabled,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'language' => ['required', 'in:id'],
            'currency' => ['required', 'in:IDR'],
            'theme' => ['required', 'in:dark'],
            'animationsEnabled' => ['required', 'boolean'],
            'chartsEnabled' => ['required', 'boolean'],
            'responsiveEnabled' => ['required', 'boolean'],
        ]);

        DB::transaction(function () use ($validated): void {
            Setting::firstOrCreate(['id' => 1])->update([
                'language' => $validated['language'],
                'currency' => $validated['currency'],
                'theme' => $validated['theme'],
                'animations_enabled' => $validated['animationsEnabled'],
                'charts_enabled' => $validated['chartsEnabled'],
                'responsive_enabled' => $validated['responsiveEnabled'],
            ]);

            ActivityLogger::record('Preferensi aplikasi diperbarui');
        });

        return redirect()->back()->with('success', 'Preferensi berhasil disimpan.');
    }
}
