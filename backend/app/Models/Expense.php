<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Expense extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'expense_category_id',
        'location_id',
        'title',
        'quantity',
        'unit_rate',
        'amount',
        'paid_amount',
        'payment_method',
        'vendor_name',
        'reference_no',
        'date',
        'notes',
        'receipt_path',
        'recorded_by',
    ];

    protected $appends = ['due_amount'];

    protected function casts(): array
    {
        return [
            'quantity'    => 'float',
            'unit_rate'   => 'float',
            'amount'      => 'float',
            'paid_amount' => 'float',
            'date'        => 'date:Y-m-d',
        ];
    }

    public function getDueAmountAttribute(): float
    {
        $total = (float) ($this->amount ?? 0);
        $paid = $this->paid_amount !== null ? (float) $this->paid_amount : $total;
        return round(max(0.0, $total - $paid), 2);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ExpenseCategory::class, 'expense_category_id');
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
