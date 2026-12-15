<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Budget extends Model
{
    protected $fillable = ['category', 'month', 'limit_amount'];

    protected function casts(): array
    {
        return ['limit_amount' => 'integer'];
    }
}
