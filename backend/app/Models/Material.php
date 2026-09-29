<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Material extends Model
{
    use SoftDeletes, LogsActivity;

    protected $fillable = [
        'sku',
        'name',
        'category_id',
        'unit_of_measure',
        'reorder_level',
        'standard_cost',
        'image_path',
        'notes',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'reorder_level'  => 'float',
            'standard_cost'  => 'float',
            'is_active'      => 'boolean',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'sku', 'reorder_level', 'standard_cost', 'is_active'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    // ── Relationships ──────────────────────────────────────────────────────────

    public function category(): BelongsTo
    {
        return $this->belongsTo(MaterialCategory::class, 'category_id');
    }

    /**
     * Per-location stock records.
     */
    public function stocks(): HasMany
    {
        return $this->hasMany(MaterialStock::class);
    }

    public function boms(): HasMany
    {
        return $this->hasMany(ProductBom::class);
    }

    /**
     * All stock movement history for this material.
     */
    public function movements(): HasMany
    {
        return $this->hasMany(MaterialStockMovement::class);
    }

    public function wastage(): HasMany
    {
        return $this->hasMany(MaterialWastage::class);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Total stock across all locations.
     */
    public function getTotalStockAttribute(): float
    {
        return (float) $this->stocks->sum('quantity');
    }

    /**
     * Whether stock is below reorder level (any location).
     */
    public function isLowStock(): bool
    {
        return $this->getTotalStockAttribute() <= $this->reorder_level;
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeLowStock($query)
    {
        return $query->whereHas('stocks', function ($q) {
            $q->whereColumn('quantity', '<=', 'materials.reorder_level');
        });
    }
}
