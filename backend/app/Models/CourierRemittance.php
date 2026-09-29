<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CourierRemittance extends Model
{
    protected $fillable = [
        'courier',
        'remittance_id',
        'reference',
        'amount',
        'remittance_date',
        'status',
        'raw_data',
        'journal_entry_id',
    ];

    protected function casts(): array
    {
        return [
            'amount'          => 'decimal:2',
            'remittance_date' => 'datetime',
            'raw_data'        => 'array',
        ];
    }

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }
}
