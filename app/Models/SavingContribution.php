<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SavingContribution extends Model
{
    protected $fillable = [
        'saving_goal_id',
        'amount',
        'note',
        'contribution_date',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'contribution_date' => 'date:Y-m-d',
        ];
    }

    public function goal(): BelongsTo
    {
        return $this->belongsTo(SavingGoal::class, 'saving_goal_id');
    }
}
