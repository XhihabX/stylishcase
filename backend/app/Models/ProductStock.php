<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductStock extends Model
{
    protected $table = 'product_stock';

    protected $fillable = [
        'product_variant_id',
        'location_id',
        'quantity',
        'average_cost',
    ];

    protected function casts(): array
    {
        return [
            'quantity'     => 'float',
            'average_cost' => 'float',
        ];
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }
}
