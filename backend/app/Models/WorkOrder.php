<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class WorkOrder extends Model
{
    use SoftDeletes, LogsActivity;

    protected $table = 'work_orders';

    protected $fillable = [
        'wo_number',
        'location_id',
        'status',
        'notes',
        'created_by',
        'started_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'started_at'   => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    // ── Relationships ──────────────────────────────────────────────────────────

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(WorkOrderItem::class);
    }

    public function workerAssignments(): HasMany
    {
        return $this->hasMany(WorkOrderWorkerAssignment::class);
    }

    public function materialConsumptions(): HasMany
    {
        return $this->hasMany(WorkOrderMaterialConsumption::class);
    }

    // ── State helpers ─────────────────────────────────────────────────────────

    public function canStart(): bool
    {
        return $this->status === 'draft';
    }

    public function canPause(): bool
    {
        return $this->status === 'in_progress';
    }

    public function canResume(): bool
    {
        return $this->status === 'paused';
    }

    public function canComplete(): bool
    {
        return in_array($this->status, ['in_progress', 'paused']);
    }

    public function canCancel(): bool
    {
        return in_array($this->status, ['draft', 'in_progress', 'paused']);
    }

    public function isActive(): bool
    {
        return in_array($this->status, ['in_progress', 'paused']);
    }

    // ── Static ────────────────────────────────────────────────────────────────

    public static function generateWoNumber(): string
    {
        $year = date('Y');
        $last = static::whereYear('created_at', $year)->max('id') ?? 0;
        return sprintf('WO-%s-%04d', $year, $last + 1);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['status', 'location_id', 'started_at', 'completed_at'])
            ->logOnlyDirty()
            ->useLogName('WorkOrder');
    }
}
