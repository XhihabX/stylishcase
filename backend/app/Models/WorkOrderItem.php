<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\ProductVariant;

class WorkOrderItem extends Model
{
    public $timestamps = false;

    protected $table = 'work_order_items';

    protected $fillable = [
        'work_order_id',
        'product_id',
        'product_variant_id',
        'description',
        'quantity_planned',
        'quantity_completed',
    ];

    protected function casts(): array
    {
        return [
            'quantity_planned'   => 'float',
            'quantity_completed' => 'float',
        ];
    }

    public function workOrder(): BelongsTo
    {
        return $this->belongsTo(WorkOrder::class);
    }

    public function productVariant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class);
    }

    public function getRemainingQuantityAttribute(): float
    {
        return max(0, $this->quantity_planned - $this->quantity_completed);
    }

    public function getCompletionPercentAttribute(): int
    {
        if ($this->quantity_planned <= 0) return 0;
        return (int) min(100, ($this->quantity_completed / $this->quantity_planned) * 100);
    }
}
