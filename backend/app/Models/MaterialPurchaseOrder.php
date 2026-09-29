<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class MaterialPurchaseOrder extends Model
{
    use SoftDeletes, LogsActivity;

    protected $table = 'material_purchase_orders';

    protected $fillable = [
        'po_number',
        'supplier_id',
        'location_id',
        'status',
        'subtotal',
        'total',
        'notes',
        'created_by',
        'approved_by',
        'ordered_at',
        'expected_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal'    => 'float',
            'total'       => 'float',
            'ordered_at'  => 'datetime',
            'expected_at' => 'date',
        ];
    }

    // ── Relationships ──────────────────────────────────────────────────────────

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(MaterialPurchaseOrderItem::class, 'material_purchase_order_id');
    }

    // ── State helpers ─────────────────────────────────────────────────────────

    public function isEditable(): bool
    {
        return $this->status === 'draft';
    }

    public function canBeApproved(): bool
    {
        return $this->status === 'pending_approval';
    }

    public function canReceive(): bool
    {
        return in_array($this->status, ['approved', 'partially_received']);
    }

    public function canBeCancelled(): bool
    {
        return in_array($this->status, ['draft', 'pending_approval', 'approved']);
    }

    // ── Scopes ────────────────────────────────────────────────────────────────

    public function scopePending($query)
    {
        return $query->whereIn('status', ['pending_approval', 'approved', 'partially_received']);
    }

    // ── Static helpers ────────────────────────────────────────────────────────

    /**
     * Generate the next sequential PO number: PO-2026-0001
     */
    public static function generatePoNumber(): string
    {
        $year  = date('Y');
        $last  = static::whereYear('created_at', $year)->max('id') ?? 0;
        return sprintf('PO-%s-%04d', $year, $last + 1);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['status', 'total', 'supplier_id', 'expected_at'])
            ->logOnlyDirty()
            ->useLogName('PurchaseOrder');
    }
}
