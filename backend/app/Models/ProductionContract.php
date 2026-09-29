<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductionContract extends Model
{
    protected $table = 'production_contracts';

    protected $fillable = [
        'worker_id',
        'product_id',
        'product_variant_id',
        'target_quantity',
        'total_contract_price',
        'units_completed',
        'status',
        'start_date',
        'end_date',
    ];

    protected $casts = [
        'target_quantity'      => 'integer',
        'units_completed'      => 'integer',
        'total_contract_price' => 'float',
        'start_date'           => 'date',
        'end_date'             => 'date',
    ];

    public function worker(): BelongsTo
    {
        return $this->belongsTo(Worker::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }

    public function getEffectiveRateAttribute(): float
    {
        if ($this->target_quantity <= 0) {
            return 0.0;
        }
        return (float) ($this->total_contract_price / $this->target_quantity);
    }
}
