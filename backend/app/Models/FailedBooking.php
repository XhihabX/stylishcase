<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FailedBooking extends Model
{
    protected $fillable = [
        'order_id',
        'courier',
        'error_message',
        'attempted_at',
        'resolved_at',
    ];

    protected function casts(): array
    {
        return [
            'attempted_at' => 'datetime',
            'resolved_at'  => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
