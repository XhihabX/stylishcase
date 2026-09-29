<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderReturnItem extends Model
{
    protected $table = 'order_return_items';

    protected $fillable = [
        'return_id',
        'order_item_id',
        'quantity',
        'condition',
        'restock_location_id',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
        ];
    }

    public function orderReturn(): BelongsTo
    {
        return $this->belongsTo(OrderReturn::class, 'return_id');
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class, 'order_item_id');
    }

    public function restockLocation(): BelongsTo
    {
        return $this->belongsTo(Location::class, 'restock_location_id');
    }
}
