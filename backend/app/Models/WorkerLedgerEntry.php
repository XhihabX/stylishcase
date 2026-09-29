<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkerLedgerEntry extends Model
{
    protected $table = 'worker_ledger_entries';

    protected $fillable = [
        'worker_id',
        'date',
        'type',
        'amount',
        'running_balance',
        'reference_type',
        'reference_id',
    ];

    protected $casts = [
        'date'            => 'date',
        'amount'          => 'float',
        'running_balance' => 'float',
    ];

    public function worker(): BelongsTo
    {
        return $this->belongsTo(Worker::class);
    }
}
