<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkerProductRate extends Model
{
    protected $table = 'worker_product_rates';

    protected $fillable = [
        'worker_id',
        'product_id',
        'product_variant_id',
        'rate_per_unit',
        'effective_from',
    ];

    protected $casts = [
        'rate_per_unit'  => 'float',
        'effective_from' => 'date',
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
}
