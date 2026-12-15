<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['language', 'currency', 'theme', 'animations_enabled', 'charts_enabled', 'responsive_enabled'];

    protected function casts(): array
    {
        return [
            'animations_enabled' => 'boolean',
            'charts_enabled' => 'boolean',
            'responsive_enabled' => 'boolean',
        ];
    }
}
