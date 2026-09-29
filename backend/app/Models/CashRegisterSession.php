<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CashRegisterSession extends Model
{
    protected $fillable = [
        'location_id',
        'terminal_name',
        'opened_by',
        'opening_balance',
        'closing_balance_expected',
        'closing_balance_counted',
        'status',
        'opened_at',
        'closed_at',
    ];

    protected function casts(): array
    {
        return [
            'opening_balance'          => 'float',
            'closing_balance_expected' => 'float',
            'closing_balance_counted'  => 'float',
            'opened_at'                => 'datetime',
            'closed_at'                => 'datetime',
        ];
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'opened_by');
    }
}
