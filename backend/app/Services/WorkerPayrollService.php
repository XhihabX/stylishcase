<?php

namespace App\Services;

use App\Models\Worker;
use App\Models\WorkerAttendance;
use App\Models\WorkerSalaryRecord;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * WorkerPayrollService
 * ─────────────────────────────────────────────────────────────────────────────
 * Generates salary records from attendance data.
 * Only supports daily-rate workers in Phase 2 (monthly/per_piece in Phase 5).
 * ─────────────────────────────────────────────────────────────────────────────
 */
class WorkerPayrollService
{
    public function __construct(
        private ?AccountingService $accountingService = null
    ) {}
    /**
     * Generate salary records for all active daily-rate workers
     * for a given date range, at a given location.
     *
     * @return WorkerSalaryRecord[]
     */
    public function generate(
        int    $locationId,
        string $periodStart,
        string $periodEnd,
        int    $generatedBy
    ): array {
        $start = Carbon::parse($periodStart)->startOfDay();
        $end   = Carbon::parse($periodEnd)->endOfDay();

        $workers = Worker::active()
            ->when($locationId > 0, fn($q) => $q->atLocation($locationId))
            ->get();

        $records = [];

        DB::transaction(function () use ($workers, $locationId, $start, $end, $generatedBy, &$records) {
            foreach ($workers as $worker) {
                // Fetch attendance records for this period
                $attendance = WorkerAttendance::where('worker_id', $worker->id)
                    ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
                    ->get();

                $workingDays = $attendance->sum('working_day_multiplier');
                $absentDays  = $attendance->where('status', 'absent')->count();

                if ($worker->salary_type === 'per_piece') {
                    $pieceEarnings = $attendance->sum(function ($a) {
                        return $a->total_earned > 0 ? $a->total_earned : ($a->piece_count * $a->piece_rate);
                    });
                    $gross = round($pieceEarnings, 2);
                } else {
                    $gross = round($workingDays * $worker->daily_rate, 2);
                }
                $deductions = 0;
                $net        = max(0, $gross - $deductions);

                $record = WorkerSalaryRecord::updateOrCreate(
                    [
                        'worker_id'    => $worker->id,
                        'period_start' => $start->toDateString(),
                        'period_end'   => $end->toDateString(),
                    ],
                    [
                        'location_id'  => $worker->location_id ?? $locationId,
                        'working_days' => $workingDays,
                        'absent_days'  => $absentDays,
                        'gross_salary' => $gross,
                        'deductions'   => $deductions,
                        'net_salary'   => $net,
                        'status'       => 'pending',
                    ]
                );

                $records[] = $record;
            }
        });

        return $records;
    }

    /**
     * Mark a salary record as paid.
     */
    public function markPaid(WorkerSalaryRecord $record, int $paidBy): void
    {
        if ($record->status === 'paid') {
            throw new RuntimeException("This salary record is already marked as paid.");
        }

        $record->update([
            'status'  => 'paid',
            'paid_at' => now(),
            'paid_by' => $paidBy,
        ]);

        // Post double-entry ledger entry: Debit Wage Expense (5030), Credit Cash (1010)
        if ($this->accountingService && $record->net_salary > 0) {
            try {
                $wageAccId = $this->accountingService->getAccountIdByCode('5030');
                $cashAccId = $this->accountingService->getAccountIdByCode('1010');

                $this->accountingService->postEntry(
                    entryDate: now()->toDateString(),
                    lines: [
                        ['account_id' => $wageAccId, 'debit' => $record->net_salary, 'credit' => 0.0, 'memo' => "Payroll disbursed to Worker #{$record->worker_id}"],
                        ['account_id' => $cashAccId, 'debit' => 0.0, 'credit' => $record->net_salary, 'memo' => "Cash payment for Worker payroll #{$record->id}"],
                    ],
                    referenceType: WorkerSalaryRecord::class,
                    referenceId: $record->id,
                    notes: "Payroll Disbursed",
                    createdBy: $paidBy
                );
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Ledger error for payroll record #{$record->id}: {$e->getMessage()}");
            }
        }
    }

    /**
     * Count of pending salary records (for dashboard widget).
     */
    public function getPendingCount(): int
    {
        return WorkerSalaryRecord::pending()->count();
    }

    /**
     * Count present workers today at a location.
     */
    public function getPresentCount(?int $locationId = null): int
    {
        return WorkerAttendance::today()
            ->present()
            ->when($locationId, fn($q) => $q->where('location_id', $locationId))
            ->count();
    }

    /**
     * Count absent workers today at a location.
     */
    public function getAbsentCount(?int $locationId = null): int
    {
        return WorkerAttendance::today()
            ->absent()
            ->when($locationId, fn($q) => $q->where('location_id', $locationId))
            ->count();
    }
}
