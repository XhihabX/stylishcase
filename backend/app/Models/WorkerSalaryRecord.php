<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkerSalaryRecord extends Model
{
    protected $table = 'worker_salary_records';

    protected $fillable = [
        'worker_id',
        'location_id',
        'period_start',
        'period_end',
        'working_days',
        'absent_days',
        'gross_salary',
        'deductions',
        'net_salary',
        'status',
        'paid_at',
        'paid_by',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'period_start' => 'date',
            'period_end'   => 'date',
            'gross_salary' => 'float',
            'deductions'   => 'float',
            'net_salary'   => 'float',
            'paid_at'      => 'datetime',
        ];
    }

    public function worker(): BelongsTo
    {
        return $this->belongsTo(Worker::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function paidBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'paid_by');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }
}
