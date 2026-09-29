<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DailyProductionEntry extends Model
{
    protected $table = 'daily_production_entries';

    protected $fillable = [
        'entry_date',
        'worker_id',
        'product_id',
        'cash_advance_paid',
        'total_bill',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'entry_date'        => 'date',
        'cash_advance_paid' => 'float',
        'total_bill'        => 'float',
    ];

    public function worker(): BelongsTo
    {
        return $this->belongsTo(Worker::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(DailyProductionEntryItem::class, 'entry_id');
    }
}
