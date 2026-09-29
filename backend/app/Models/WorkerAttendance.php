<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkerAttendance extends Model
{
    protected $table = 'worker_attendance';

    protected $fillable = [
        'worker_id',
        'location_id',
        'date',
        'status',
        'item_name',
        'piece_count',
        'piece_rate',
        'total_earned',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'date'         => 'date',
            'piece_count'  => 'float',
            'piece_rate'   => 'float',
            'total_earned' => 'float',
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

    // ── Scopes ────────────────────────────────────────────────────────────────

    public function scopeForDate(Builder $query, string $date): Builder
    {
        return $query->whereDate('date', $date);
    }

    public function scopeToday(Builder $query): Builder
    {
        return $query->whereDate('date', today());
    }

    public function scopePresent(Builder $query): Builder
    {
        return $query->whereIn('status', ['present', 'half_day']);
    }

    public function scopeAbsent(Builder $query): Builder
    {
        return $query->where('status', 'absent');
    }

    /**
     * Effective working-day multiplier:
     *   present  = 1.0, half_day = 0.5, absent/on_leave = 0.0
     */
    public function getWorkingDayMultiplierAttribute(): float
    {
        return match ($this->status) {
            'present'  => 1.0,
            'half_day' => 0.5,
            default    => 0.0,
        };
    }
}
