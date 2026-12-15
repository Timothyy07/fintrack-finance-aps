<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $fillable = ['title', 'category', 'date', 'amount', 'kind', 'note', 'favorite'];

    protected function casts(): array
    {
        return ['date' => 'date:Y-m-d', 'amount' => 'integer', 'favorite' => 'boolean'];
    }
}
