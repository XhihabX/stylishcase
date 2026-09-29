<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MaterialPurchaseOrderItem extends Model
{
    public $timestamps = false;

    protected $table = 'material_purchase_order_items';

    protected $fillable = [
        'material_purchase_order_id',
        'material_id',
        'quantity_ordered',
        'quantity_received',
        'unit_cost',
    ];

    protected function casts(): array
    {
        return [
            'quantity_ordered'  => 'float',
            'quantity_received' => 'float',
            'unit_cost'         => 'float',
            'line_total'        => 'float',
        ];
    }

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(MaterialPurchaseOrder::class, 'material_purchase_order_id');
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }

    /**
     * Remaining quantity to be received.
     */
    public function getRemainingQuantityAttribute(): float
    {
        return max(0, $this->quantity_ordered - $this->quantity_received);
    }

    /**
     * Whether this line item is fully received.
     */
    public function isFullyReceived(): bool
    {
        return $this->quantity_received >= $this->quantity_ordered;
    }
}
