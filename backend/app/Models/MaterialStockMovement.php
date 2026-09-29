<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class MaterialStockMovement extends Model
{
    const UPDATED_AT = null; // immutable ledger — no updated_at

    protected $fillable = [
        'material_id',
        'location_id',
        'type',
        'quantity',
        'reference_type',
        'reference_id',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'quantity'   => 'float',
            'created_at' => 'datetime',
        ];
    }

    // ── Relationships ──────────────────────────────────────────────────────────

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Polymorphic source: MaterialPurchaseOrder, WorkOrder, StockTransfer, null (manual).
     */
    public function reference(): MorphTo
    {
        return $this->morphTo();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    public static array $INBOUND_TYPES = [
        'purchase_in',
        'adjustment_in',
        'transfer_in',
        'opening_balance',
    ];

    public static array $OUTBOUND_TYPES = [
        'consumption_out',
        'wastage',
        'adjustment_out',
        'transfer_out',
    ];

    /**
     * Returns +quantity for inbound types, -quantity for outbound.
     */
    public function getSignedQuantityAttribute(): float
    {
        return in_array($this->type, self::$INBOUND_TYPES)
            ? abs($this->quantity)
            : -abs($this->quantity);
    }

    public function getIsInboundAttribute(): bool
    {
        return in_array($this->type, self::$INBOUND_TYPES);
    }
}
