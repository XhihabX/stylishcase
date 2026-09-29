<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Worker extends Model
{
    use SoftDeletes, LogsActivity;

    protected $fillable = [
        'name',
        'phone',
        'nid_number',
        'category_id',
        'location_id',
        'daily_rate',
        'salary_type',
        'status',
        'joined_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'daily_rate' => 'float',
            'joined_at'  => 'date',
        ];
    }

    // ── Relationships ──────────────────────────────────────────────────────────

    public function category(): BelongsTo
    {
        return $this->belongsTo(WorkerCategory::class, 'category_id');
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function attendance(): HasMany
    {
        return $this->hasMany(WorkerAttendance::class);
    }

    public function salaryRecords(): HasMany
    {
        return $this->hasMany(WorkerSalaryRecord::class);
    }

    public function workOrderAssignments(): HasMany
    {
        return $this->hasMany(WorkOrderWorkerAssignment::class);
    }

    public function productRates(): HasMany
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

    public function ledgerEntries(): HasMany
    {
        return $this->hasMany(WorkerLedgerEntry::class);
    }

    // ── Scopes ────────────────────────────────────────────────────────────────

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeAtLocation($query, int $locationId)
    {
        return $query->where('location_id', $locationId);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Attendance record for today (null if not marked yet).
     */
    public function todayAttendance(): ?WorkerAttendance
    {
        return $this->attendance()
            ->whereDate('date', today())
            ->first();
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'status', 'daily_rate', 'location_id'])
            ->logOnlyDirty()
            ->useLogName('Worker');
    }
}
