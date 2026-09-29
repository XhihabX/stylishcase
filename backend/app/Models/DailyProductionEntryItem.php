<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DailyProductionEntryItem extends Model
{
    protected $table = 'daily_production_entry_items';

    protected $fillable = [
        'entry_id',
        'product_variant_id',
        'quantity',
        'unit_rate_used',
        'line_amount',
    ];

    protected $casts = [
        'quantity'       => 'integer',
        'unit_rate_used' => 'float',
        'line_amount'    => 'float',
    ];

    public function entry(): BelongsTo
    {
        return $this->belongsTo(DailyProductionEntry::class, 'entry_id');
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
