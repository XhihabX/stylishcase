<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shipment extends Model
{
    protected $fillable = [
        'order_id',
        'courier',
        'consignment_id',
        'tracking_code',
        'invoice',
        'tracking_number',
        'status',
        'cod_amount',
        'delivery_fee',
        'note',
        'recipient_name',
        'recipient_phone',
        'recipient_address',
        'courier_response',
        'booked_at',
        'shipped_at',
        'delivered_at',
        'tracking_source',
        'last_synced_at',
    ];

    protected function casts(): array
    {
        return [
            'cod_amount'       => 'float',
            'delivery_fee'     => 'float',
            'courier_response' => 'array',
            'booked_at'        => 'datetime',
            'shipped_at'       => 'datetime',
            'delivered_at'     => 'datetime',
            'last_synced_at'   => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
