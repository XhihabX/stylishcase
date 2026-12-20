<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProductVariant extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'product_id',
        'sku',
        'barcode',
        'size',
        'color',
        'attributes',
        'image_url',
        'price',
        'discount_price',
        'cost_price',
        'weight_grams',
        'reorder_level',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'attributes'     => 'array',
            'price'          => 'float',
            'discount_price' => 'float',
            'cost_price'     => 'float',
            'weight_grams'   => 'float',
            'reorder_level'  => 'float',
            'is_active'      => 'boolean',
        ];
    }

    /**
     * Format a human-readable label from custom attributes (falling back to size · color).
     */
    public function getDisplayLabelAttribute(): string
    {
        $rawAttrs = $this->getAttributeValue('attributes');
        $attrs = is_array($rawAttrs) ? array_filter($rawAttrs, fn($v) => $v !== null && trim((string) $v) !== '') : [];
        if (!empty($attrs)) {
            return implode(' · ', array_values($attrs));
        }
        return implode(' · ', array_filter([$this->size, $this->color], fn($v) => $v !== null && trim((string) $v) !== ''));
    }

    public function setBarcodeAttribute($value): void
    {
        $this->attributes['barcode'] = (!empty($value) && trim((string) $value) !== '') ? trim((string) $value) : null;
    }

    public function getTotalStockAttribute(): float
    {
        return (float) $this->stocks->sum('quantity');
    }

    public function isLowStock(): bool
    {
        return $this->getTotalStockAttribute() <= ($this->reorder_level ?? 5.0);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function stocks(): HasMany
    {
        return $this->hasMany(ProductStock::class);
    }

    public function boms(): HasMany
    {
        return $this->hasMany(ProductBom::class, 'product_variant_id');
    }

    public function workerRates(): HasMany
    {
        return $this->hasMany(WorkerProductRate::class, 'product_variant_id');
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(ProductionContract::class, 'product_variant_id');
    }

    public function dailyEntryItems(): HasMany
    {
        return $this->hasMany(DailyProductionEntryItem::class, 'product_variant_id');
    }

    /**
     * Get the effective active selling price (accounts for variant or product level discount price)
     */
    public function getEffectivePriceAttribute(): float
    {
        $varDiscount = (float) ($this->discount_price ?? 0);
        $varPrice = (float) ($this->price ?? 0);
        $parentDiscount = (float) ($this->product->discount_price ?? 0);
        $parentBase = (float) ($this->product->base_price ?? 0);

        // 1. Variant discount price
        if ($varDiscount > 0 && ($varPrice <= 0 || $varDiscount < $varPrice)) {
            return $varDiscount;
        }
        // 2. Parent product discount price
        if ($parentDiscount > 0 && $parentDiscount < $parentBase) {
            return $parentDiscount;
        }
        // 3. Variant base price or parent base price
        return $varPrice > 0 ? $varPrice : $parentBase;
    }

    /**
     * Get the effective base regular price before discount
     */
    public function getEffectiveBasePriceAttribute(): float
    {
        $varPrice = (float) ($this->price ?? 0);
        $parentBase = (float) ($this->product->base_price ?? 0);
        return $varPrice > 0 ? $varPrice : $parentBase;
    }

    /**
     * Get the effective discount price (falls back to parent product's discount price)
     */
    public function getEffectiveDiscountPriceAttribute(): ?float
    {
        return $this->discount_price ?? $this->product->discount_price;
    }

    /**
     * Get the effective cost price
     */
    public function getEffectiveCostPriceAttribute(): float
    {
        return $this->cost_price ?? $this->product->cost_price ?? 0.0;
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
