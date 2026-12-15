<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'preferences' => fn () => Setting::firstOrCreate(['id' => 1])->only([
                'language', 'currency', 'theme', 'animations_enabled', 'charts_enabled', 'responsive_enabled',
            ]),
        ];
    }
}
