<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Worker;
use App\Models\WorkerAttendance;
use App\Models\WorkerCategory;
use App\Models\WorkerSalaryRecord;
use App\Services\WorkerPayrollService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WorkerController extends Controller
{
    public function __construct(private WorkerPayrollService $payrollService) {}

    /**
     * GET /api/v1/workers
     */
    public function index(Request $request): JsonResponse
    {
        $workers = Worker::with(['category', 'location'])
            ->when($request->search, fn($q) =>
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('phone', 'like', "%{$request->search}%")
            )
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->category_id, fn($q) => $q->where('category_id', $request->category_id))
            ->when($request->location_id, fn($q) => $q->where('location_id', $request->location_id))
            ->when(! $request->has('status'), fn($q) => $q->where('status', '!=', 'terminated'))
            ->orderBy('name')
            ->paginate($request->per_page ?? 30);

        // Append today's attendance status
        $today = today()->toDateString();
        $workerIds = $workers->pluck('id');
        $todayAttendance = WorkerAttendance::whereIn('worker_id', $workerIds)
            ->whereDate('date', $today)
            ->get()
            ->keyBy('worker_id');

        return response()->json([
            'success' => true,
            'data'    => $workers->map(fn($w) => [
                'id'                => $w->id,
                'name'              => $w->name,
                'phone'             => $w->phone,
                'status'            => $w->status,
                'salary_type'       => $w->salary_type,
                'daily_rate'        => $w->daily_rate,
                'joined_at'         => $w->joined_at?->toDateString(),
                'category'          => $w->category ? ['id' => $w->category->id, 'name' => $w->category->name] : null,
                'location'          => $w->location ? ['id' => $w->location->id, 'name' => $w->location->name] : null,
                'today_attendance'  => $todayAttendance->get($w->id)?->status,
            ]),
            'meta' => [
                'current_page' => $workers->currentPage(),
                'last_page'    => $workers->lastPage(),
                'total'        => $workers->total(),
            ],
        ]);
    }

    /**
     * GET /api/v1/worker-categories
     */
    public function categories(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => WorkerCategory::withCount('workers')->orderBy('name')->get(),
        ]);
    }

    /**
     * POST /api/v1/worker-categories
     */
    public function storeCategory(Request $request): JsonResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:255', 'unique:worker_categories,name']]);
        $cat  = WorkerCategory::create($data);
        return response()->json(['success' => true, 'message' => 'Category created.', 'data' => $cat], 201);
    }

    /**
     * POST /api/v1/workers
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'        => ['required', 'string', 'max:255'],
            'phone'       => ['nullable', 'string', 'max:30'],
            'nid_number'  => ['nullable', 'string', 'unique:workers,nid_number'],
            'category_id' => ['nullable', 'exists:worker_categories,id'],
            'location_id' => ['required', 'exists:locations,id'],
            'daily_rate'  => ['required', 'numeric', 'min:0'],
            'salary_type' => ['required', 'in:daily,monthly,per_piece'],
            'joined_at'   => ['nullable', 'date'],
            'notes'       => ['nullable', 'string'],
        ]);

        $worker = Worker::create(array_merge($data, ['status' => 'active']));

        return response()->json([
            'success' => true,
            'message' => 'Worker added.',
            'data'    => $worker->fresh()->load('category', 'location'),
        ], 201);
    }

    /**
     * GET /api/v1/workers/{worker}
     */
    public function show(Worker $worker): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $worker->load('category', 'location'),
        ]);
    }

    /**
     * PUT /api/v1/workers/{worker}
     */
    public function update(Request $request, Worker $worker): JsonResponse
    {
        $data = $request->validate([
            'name'        => ['sometimes', 'required', 'string', 'max:255'],
            'phone'       => ['nullable', 'string', 'max:30'],
            'nid_number'  => ['nullable', 'string', "unique:workers,nid_number,{$worker->id}"],
            'category_id' => ['nullable', 'exists:worker_categories,id'],
            'location_id' => ['sometimes', 'required', 'exists:locations,id'],
            'daily_rate'  => ['sometimes', 'required', 'numeric', 'min:0'],
            'salary_type' => ['sometimes', 'required', 'in:daily,monthly,per_piece'],
            'status'      => ['sometimes', 'required', 'in:active,inactive,terminated'],
            'joined_at'   => ['nullable', 'date'],
            'notes'       => ['nullable', 'string'],
        ]);

        $worker->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Worker updated.',
            'data'    => $worker->fresh()->load('category', 'location'),
        ]);
    }

    /**
     * GET /api/v1/workers/{worker}/attendance
     * Returns attendance for a date range (default: current month)
     */
    public function attendance(Request $request, Worker $worker): JsonResponse
    {
        $from = $request->from ?? today()->startOfMonth()->toDateString();
        $to   = $request->to   ?? today()->toDateString();

        $records = WorkerAttendance::where('worker_id', $worker->id)
            ->whereBetween('date', [$from, $to])
            ->orderBy('date', 'desc')
            ->get();

        return response()->json(['success' => true, 'data' => $records]);
    }

    /**
     * GET /api/v1/workers/{worker}/salary-records
     */
    public function salaryRecords(Worker $worker): JsonResponse
    {
        $records = WorkerSalaryRecord::where('worker_id', $worker->id)
            ->orderByDesc('period_start')
            ->get();

        return response()->json(['success' => true, 'data' => $records]);
    }

    /**
     * GET /api/v1/workers/list  (minimal, for dropdowns)
     */
    public function list(Request $request): JsonResponse
    {
        $workers = Worker::active()
            ->when($request->location_id, fn($q) => $q->where('location_id', $request->location_id))
            ->orderBy('name')
            ->get(['id', 'name', 'category_id', 'location_id', 'daily_rate', 'salary_type']);

        return response()->json(['success' => true, 'data' => $workers]);
    }

    /**
     * DELETE /api/v1/workers/{worker}
     */
    public function destroy(Worker $worker): JsonResponse
    {
        try {
            if ($worker->attendance()->count() > 0 || $worker->salaryRecords()->count() > 0) {
                $worker->update(['status' => 'terminated']);
                return response()->json([
                    'success' => true,
                    'message' => 'Worker has attendance or payroll history. Status changed to terminated.'
                ]);
            }

            $worker->delete();

            return response()->json([
                'success' => true,
                'message' => 'Worker deleted.'
            ]);
        } catch (\Throwable $e) {
            return response()->json(['success' => false, 'message' => 'Failed to delete worker: ' . $e->getMessage()], 500);
        }
    }

    /**
     * GET /api/v1/workers/{worker}/monthly-ledger
     * Returns dynamic monthly calendar ledger breakdown & summary totals for target year & month.
     */
    public function monthlyLedger(Request $request, Worker $worker): JsonResponse
    {
        $year  = intval($request->query('year', now()->year));
        $month = intval($request->query('month', now()->month));

        $startOfMonth = \Carbon\Carbon::createFromDate($year, $month, 1)->startOfDay();
        $endOfMonth   = $startOfMonth->copy()->endOfMonth()->endOfDay();
        $daysInMonth  = $startOfMonth->daysInMonth;

        $worker->load(['category', 'location']);

        // Ledger entries for target month
        $ledgerEntries = \App\Models\WorkerLedgerEntry::where('worker_id', $worker->id)
            ->whereBetween('date', [$startOfMonth->toDateString(), $endOfMonth->toDateString()])
            ->get();

        // Production units logged for target month
        $dailyEntries = \App\Models\DailyProductionEntry::with('items')
            ->where('worker_id', $worker->id)
            ->whereBetween('entry_date', [$startOfMonth->toDateString(), $endOfMonth->toDateString()])
            ->get();

        // Previous running balance up to start of month
        $previousBalance = (float) (\App\Models\WorkerLedgerEntry::where('worker_id', $worker->id)
            ->where('date', '<', $startOfMonth->toDateString())
            ->orderBy('id', 'desc')
            ->value('running_balance') ?? 0.0);

        $monthTotalUnits  = 0;
        $monthTotalEarned = 0.0;
        $monthTotalPaid   = 0.0;

        $dailyBreakdown = [];
        $runningBal = $previousBalance;

        for ($d = 1; $d <= $daysInMonth; $d++) {
            $dateStr = sprintf('%04d-%02d-%02d', $year, $month, $d);

            // Units produced on this date
            $dateDailyEntries = $dailyEntries->filter(fn($e) => $e->entry_date->toDateString() === $dateStr);
            $dayUnits = 0;
            foreach ($dateDailyEntries as $de) {
                foreach ($de->items as $item) {
                    $dayUnits += $item->quantity;
                }
            }
            $monthTotalUnits += $dayUnits;

            // Ledger earned & paid on this date
            $dateLedger = $ledgerEntries->filter(fn($le) => $le->date->toDateString() === $dateStr);
            $dayEarned = (float) $dateLedger->where('type', 'earned')->sum('amount');
            $dayPaid   = (float) $dateLedger->where('type', 'advance_paid')->sum('amount');

            $monthTotalEarned += $dayEarned;
            $monthTotalPaid   += $dayPaid;

            // Get latest running balance on this date if entries exist, else carry over runningBal
            $lastEntryOnDate = $dateLedger->sortBy('id')->last();
            if ($lastEntryOnDate) {
                $runningBal = (float) $lastEntryOnDate->running_balance;
            }

            $dailyBreakdown[] = [
                'date'            => $dateStr,
                'day_number'      => $d,
                'units_completed' => $dayUnits,
                'earned_amount'   => $dayEarned,
                'paid_amount'     => $dayPaid,
                'running_balance' => round($runningBal, 2),
            ];
        }

        // Current outstanding balance (latest balance up to end of target month)
        $currentOutstandingBalance = (float) (\App\Models\WorkerLedgerEntry::where('worker_id', $worker->id)
            ->where('date', '<=', $endOfMonth->toDateString())
            ->orderBy('id', 'desc')
            ->value('running_balance') ?? 0.0);

        return response()->json([
            'success' => true,
            'data'    => [
                'worker' => [
                    'id'          => $worker->id,
                    'name'        => $worker->name,
                    'phone'       => $worker->phone,
                    'salary_type' => $worker->salary_type,
                    'daily_rate'  => $worker->daily_rate,
                    'status'      => $worker->status,
                    'category'    => $worker->category ? ['id' => $worker->category->id, 'name' => $worker->category->name] : null,
                    'location'    => $worker->location ? ['id' => $worker->location->id, 'name' => $worker->location->name] : null,
                ],
                'year'                        => $year,
                'month'                       => $month,
                'days_in_month'               => $daysInMonth,
                'month_total_units'           => $monthTotalUnits,
                'month_total_earned'          => round($monthTotalEarned, 2),
                'month_total_paid'            => round($monthTotalPaid, 2),
                'current_outstanding_balance' => round($currentOutstandingBalance, 2),
                'daily_breakdown'             => $dailyBreakdown,
            ],
        ]);
    }

    /**
     * POST /api/v1/workers/{worker}/monthly-ledger
     * Batch save spreadsheet modifications for a given month
     */
    public function updateMonthlyLedger(Request $request, Worker $worker): JsonResponse
    {
        $data = $request->validate([
            'year'                      => ['required', 'integer', 'min:2020', 'max:2100'],
            'month'                     => ['required', 'integer', 'min:1', 'max:12'],
            'entries'                   => ['required', 'array'],
            'entries.*.date'            => ['required', 'date'],
            'entries.*.units_completed'  => ['nullable', 'integer', 'min:0'],
            'entries.*.earned_amount'   => ['nullable', 'numeric', 'min:0'],
            'entries.*.paid_amount'     => ['nullable', 'numeric', 'min:0'],
        ]);

        $year = (int) $data['year'];
        $month = (int) $data['month'];

        DB::transaction(function () use ($worker, $year, $month, $data) {
            foreach ($data['entries'] as $item) {
                $dateStr = $item['date'];
                $earnedAmount = max(0, floatval($item['earned_amount'] ?? 0));
                $paidAmount   = max(0, floatval($item['paid_amount'] ?? 0));

                // Clear existing ledger entries on this specific date
                \App\Models\WorkerLedgerEntry::where('worker_id', $worker->id)
                    ->where('date', $dateStr)
                    ->delete();

                // Re-create earned entry if > 0
                if ($earnedAmount > 0) {
                    \App\Models\WorkerLedgerEntry::create([
                        'worker_id'       => $worker->id,
                        'date'            => $dateStr,
                        'type'            => 'earned',
                        'amount'          => $earnedAmount,
                        'running_balance' => 0,
                        'reference_type'  => 'ManualLedgerEdit',
                        'reference_id'    => null,
                    ]);
                }

                // Re-create advance_paid entry if > 0
                if ($paidAmount > 0) {
                    \App\Models\WorkerLedgerEntry::create([
                        'worker_id'       => $worker->id,
                        'date'            => $dateStr,
                        'type'            => 'advance_paid',
                        'amount'          => $paidAmount,
                        'running_balance' => 0,
                        'reference_type'  => 'ManualLedgerEdit',
                        'reference_id'    => null,
                    ]);
                }
            }

            // Recalculate running balances chronologically for all entries of this worker
            $allEntries = \App\Models\WorkerLedgerEntry::where('worker_id', $worker->id)
                ->orderBy('date', 'asc')
                ->orderBy('id', 'asc')
                ->get();

            $runningBal = 0.0;
            foreach ($allEntries as $entry) {
                if ($entry->type === 'earned') {
                    $runningBal += (float) $entry->amount;
                } else {
                    $runningBal -= (float) $entry->amount;
                }
                $entry->update(['running_balance' => round($runningBal, 2)]);
            }
        });

        return $this->monthlyLedger(new Request(['year' => $year, 'month' => $month]), $worker);
    }
}
