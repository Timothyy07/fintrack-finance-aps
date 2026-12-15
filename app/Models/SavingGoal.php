<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SavingGoal extends Model
{
    protected $fillable = ['name', 'target_amount', 'saved_amount', 'due_date'];

    protected function casts(): array
    {
        return [
            'target_amount' => 'integer',
            'saved_amount' => 'integer',
            'due_date' => 'date:Y-m-d',
        ];
    }

    public function contributions(): HasMany
    {
        return $this->hasMany(SavingContribution::class, 'saving_goal_id');
    }
}
