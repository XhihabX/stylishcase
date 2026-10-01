<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Product extends Model
{
    use SoftDeletes, LogsActivity;

    protected $fillable = [
        'sku_prefix',
        'name',
        'slug',
        'category_id',
        'product_type',
        'brand',
        'description',
        'cost_price',
        'base_price',
        'discount_price',
        'tax_class',
        'status',
        'is_pos_active',
        'is_ecom_active',
        'meta_title',
        'meta_description',
        'size_guide',
    ];

    protected $appends = ['total_stock'];

    public function getTotalStockAttribute(): float
    {
        if (!$this->relationLoaded('variants')) {
            return 0;
        }
        return (float) $this->variants->flatMap(fn($v) => $v->stocks ?? [])->sum('quantity');
    }

    protected function casts(): array
    {
        return [
            'cost_price'     => 'float',
            'base_price'     => 'float',
            'discount_price' => 'float',
            'is_pos_active'  => 'boolean',
            'is_ecom_active' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'category_id');
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class)->orderBy('created_at', 'desc');
    }

    public function boms(): HasMany
    {
        return $this->hasMany(ProductBom::class);
    }

    public function workerRates(): HasMany
    {
        return $this->hasMany(WorkerProductRate::class);
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(ProductionContract::class);
    }

    public function dailyEntries(): HasMany
    {
        return $this->hasMany(DailyProductionEntry::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopePosActive($query)
    {
        return $query->where('is_pos_active', true);
    }

    public function scopeEcomActive($query)
    {
        return $query->where('is_ecom_active', true);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'sku_prefix', 'base_price', 'status'])
            ->logOnlyDirty()
            ->useLogName('Product');
    }
}
