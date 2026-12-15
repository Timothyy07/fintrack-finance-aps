<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Activity extends Model
{
    protected $fillable = ['text', 'date'];

    protected function casts(): array
    {
        return ['date' => 'date:Y-m-d'];
    }
}
