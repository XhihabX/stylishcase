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
            $worker->delete();

            return response()->json([
                'success' => true,
                'message' => 'Worker moved to Recycle Bin.'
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
        // Auto-patch worker_daily_logs table if columns are missing
        if (\Illuminate\Support\Facades\Schema::hasTable('worker_daily_logs') && !\Illuminate\Support\Facades\Schema::hasColumn('worker_daily_logs', 'product_name')) {
            try {
                \Illuminate\Support\Facades\Schema::table('worker_daily_logs', function ($table) {
                    $table->unsignedBigInteger('product_id')->nullable()->after('worker_id');
                    $table->unsignedBigInteger('product_variant_id')->nullable()->after('product_id');
                    $table->string('product_name', 255)->nullable()->after('product_variant_id');
                });
            } catch (\Throwable $e) {
                // Ignore if already patched concurrently
            }
        }

        $year  = intval($request->query('year', now()->year));
        $month = intval($request->query('month', now()->month));

        $startOfMonth = \Carbon\Carbon::createFromDate($year, $month, 1)->startOfDay();
        $endOfMonth   = $startOfMonth->copy()->endOfMonth()->endOfDay();
        $daysInMonth  = $startOfMonth->daysInMonth;

        $worker->load(['category', 'location']);

        // Daily logs for target month with product relation
        $dailyLogs = \App\Models\WorkerDailyLog::with(['product', 'variant'])
            ->where('worker_id', $worker->id)
            ->whereBetween('date', [$startOfMonth->toDateString(), $endOfMonth->toDateString()])
            ->orderBy('id', 'asc')
            ->get();

        // Previous running balance up to start of month
        $previousBalance = (float) (\App\Models\WorkerDailyLog::where('worker_id', $worker->id)
            ->where('date', '<', $startOfMonth->toDateString())
            ->orderBy('date', 'desc')
            ->orderBy('id', 'desc')
            ->value('running_balance') ?? 0.0);

        $monthTotalUnits  = 0;
        $monthTotalEarned = 0.0;
        $monthTotalPaid   = 0.0;

        $dailyBreakdown = [];
        $runningBal = $previousBalance;

        for ($d = 1; $d <= $daysInMonth; $d++) {
            $dateStr = sprintf('%04d-%02d-%02d', $year, $month, $d);

            // Fetch all daily logs for this specific date (support multiple products per day)
            $dateLogs = $dailyLogs->where('date', $dateStr);

            $dayUnits  = (float) $dateLogs->sum('units_completed');
            $dayEarned = (float) $dateLogs->sum('earned_amount');
            $dayPaid   = (float) $dateLogs->sum('advance_taken');
            
            $firstLog  = $dateLogs->first();
            $unitRate  = $firstLog ? (float) ($firstLog->unit_rate ?? 0) : (float) ($worker->daily_rate ?? 0);
            $workType  = $firstLog ? ($firstLog->work_type ?? 'days') : ($worker->salary_type === 'piece_rate' ? 'pieces' : 'days');
            
            // Build Product Display Name
            $productNames = $dateLogs->map(function($l) {
                if (!empty($l->product_name)) return $l->product_name;
                if ($l->product) return $l->product->name;
                return null;
            })->filter()->unique()->values();

            $primaryProductName = $productNames->isNotEmpty() 
                ? ($productNames->count() > 1 ? $productNames->first() . ' (+' . ($productNames->count() - 1) . ' more)' : $productNames->first())
                : null;

            if ($dateLogs->isNotEmpty()) {
                $runningBal = (float) $dateLogs->last()->running_balance;
            }

            $monthTotalUnits  += $dayUnits;
            $monthTotalEarned += $dayEarned;
            $monthTotalPaid   += $dayPaid;

            $entriesList = $dateLogs->map(function($l) {
                return [
                    'id'               => $l->id,
                    'product_id'       => $l->product_id,
                    'product_name'     => $l->product_name ?? ($l->product ? $l->product->name : null),
                    'work_type'        => $l->work_type,
                    'unit_rate'        => (float) $l->unit_rate,
                    'units_completed'  => (float) $l->units_completed,
                    'earned_amount'    => (float) $l->earned_amount,
                    'advance_taken'    => (float) $l->advance_taken,
                ];
            })->values()->toArray();

            $dailyBreakdown[] = [
                'date'            => $dateStr,
                'day_number'      => $d,
                'product_id'      => $firstLog ? $firstLog->product_id : null,
                'product_name'    => $primaryProductName,
                'work_type'       => $workType,
                'unit_rate'       => $unitRate,
                'units_completed' => $dayUnits,
                'earned_amount'   => $dayEarned,
                'paid_amount'     => $dayPaid,
                'running_balance' => round($runningBal, 2),
                'entries'         => $entriesList,
            ];
        }

        // Current outstanding balance (latest balance up to end of target month)
        $currentOutstandingBalance = (float) (\App\Models\WorkerDailyLog::where('worker_id', $worker->id)
            ->where('date', '<=', $endOfMonth->toDateString())
            ->orderBy('date', 'desc')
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
     * POST /api/v1/workers/{worker}/daily-log
     * Single universal daily log entry intake with product selector, rate override & worker default update
     */
    public function storeDailyLog(Request $request, Worker $worker): JsonResponse
    {
        $data = $request->validate([
            'date'                        => ['required', 'date'],
            'product_id'                  => ['nullable', 'integer', 'exists:products,id'],
            'product_variant_id'          => ['nullable', 'integer', 'exists:product_variants,id'],
            'product_name'                => ['nullable', 'string', 'max:255'],
            'work_type'                   => ['nullable', 'string', 'in:pieces,days,piece_rate,daily_rate,monthly_rate,custom'],
            'unit_rate'                   => ['required', 'numeric', 'min:0'],
            'units_completed'             => ['nullable', 'numeric', 'min:0'],
            'earned_amount'               => ['nullable', 'numeric', 'min:0'],
            'advance_taken'               => ['nullable', 'numeric', 'min:0'],
            'update_worker_default_rate'  => ['nullable', 'boolean'],
            'notes'                       => ['nullable', 'string'],
        ]);

        $dateStr = $data['date'];
        $unitsCompleted = max(0, floatval($data['units_completed'] ?? 0));
        $unitRate       = max(0, floatval($data['unit_rate'] ?? 0));
        $advanceTaken   = max(0, floatval($data['advance_taken'] ?? 0));
        
        // Resolve Product Name if product_id is passed
        $productId   = $data['product_id'] ?? null;
        $productVariantId = $data['product_variant_id'] ?? null;
        $productName = $data['product_name'] ?? null;

        if ($productId && empty($productName)) {
            $prodObj = \App\Models\Product::find($productId);
            if ($prodObj) {
                $productName = $prodObj->name;
            }
        }

        // Auto-calculate earned amount if not explicitly passed
        $earnedAmount   = isset($data['earned_amount']) && $data['earned_amount'] !== '' 
            ? max(0, floatval($data['earned_amount'])) 
            : round($unitsCompleted * $unitRate, 2);

        $workType = $data['work_type'] ?? ($worker->salary_type === 'piece_rate' ? 'pieces' : 'days');

        DB::transaction(function () use ($worker, $dateStr, $productId, $productVariantId, $productName, $workType, $unitRate, $unitsCompleted, $earnedAmount, $advanceTaken, $data) {
            // Optional: update worker's master rate in database if toggled
            if (!empty($data['update_worker_default_rate'])) {
                $worker->update([
                    'daily_rate'  => $unitRate,
                    'salary_type' => in_array($workType, ['pieces', 'piece_rate']) ? 'piece_rate' : 'daily_rate',
                ]);
            }

            // Create daily log entry (allows multiple distinct logs per worker per day for different products)
            \App\Models\WorkerDailyLog::create([
                'worker_id'          => $worker->id,
                'date'               => $dateStr,
                'product_id'         => $productId,
                'product_variant_id' => $productVariantId,
                'product_name'       => $productName,
                'work_type'          => $workType,
                'unit_rate'          => $unitRate,
                'units_completed'    => $unitsCompleted,
                'earned_amount'      => $earnedAmount,
                'advance_taken'      => $advanceTaken,
                'notes'              => $data['notes'] ?? null,
                'running_balance'    => 0, // calculated next
            ]);

            // Recalculate chronological running balance for all entries of this worker
            $allEntries = \App\Models\WorkerDailyLog::where('worker_id', $worker->id)
                ->orderBy('date', 'asc')
                ->orderBy('id', 'asc')
                ->get();

            $runningBal = 0.0;
            foreach ($allEntries as $entry) {
                $runningBal += (float) $entry->earned_amount;
                $runningBal -= (float) $entry->advance_taken;
                
                $entry->update(['running_balance' => round($runningBal, 2)]);
            }
        });

        $dateObj = \Carbon\Carbon::parse($dateStr);
        return $this->monthlyLedger(new Request(['year' => $dateObj->year, 'month' => $dateObj->month]), $worker);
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
            'entries.*.product_id'      => ['nullable', 'integer'],
            'entries.*.product_name'    => ['nullable', 'string'],
            'entries.*.units_completed' => ['nullable', 'numeric', 'min:0'],
            'entries.*.earned_amount'   => ['nullable', 'numeric', 'min:0'],
            'entries.*.paid_amount'     => ['nullable', 'numeric', 'min:0'],
            'entries.*.unit_rate'       => ['nullable', 'numeric', 'min:0'],
            'entries.*.work_type'       => ['nullable', 'string'],
        ]);

        $year = (int) $data['year'];
        $month = (int) $data['month'];

        DB::transaction(function () use ($worker, $year, $month, $data) {
            foreach ($data['entries'] as $item) {
                $dateStr = $item['date'];
                $unitsCompleted = max(0, floatval($item['units_completed'] ?? 0));
                $earnedAmount = max(0, floatval($item['earned_amount'] ?? 0));
                $paidAmount   = max(0, floatval($item['paid_amount'] ?? 0));
                
                $workType    = $item['work_type'] ?? ($worker->salary_type === 'piece_rate' ? 'pieces' : 'days');
                $unitRate    = isset($item['unit_rate']) && $item['unit_rate'] !== '' ? floatval($item['unit_rate']) : ($worker->daily_rate ?? 0);
                $productId   = $item['product_id'] ?? null;
                $productName = $item['product_name'] ?? null;

                // Update or create daily log for this date
                $existing = \App\Models\WorkerDailyLog::where('worker_id', $worker->id)->where('date', $dateStr)->first();
                if ($existing) {
                    $existing->update([
                        'product_id'      => $productId ?? $existing->product_id,
                        'product_name'    => $productName ?? $existing->product_name,
                        'work_type'       => $workType,
                        'units_completed' => $unitsCompleted,
                        'unit_rate'       => $unitRate,
                        'earned_amount'   => $earnedAmount,
                        'advance_taken'   => $paidAmount,
                    ]);
                } else {
                    \App\Models\WorkerDailyLog::create([
                        'worker_id'       => $worker->id,
                        'date'            => $dateStr,
                        'product_id'      => $productId,
                        'product_name'    => $productName,
                        'work_type'       => $workType,
                        'units_completed' => $unitsCompleted,
                        'unit_rate'       => $unitRate,
                        'earned_amount'   => $earnedAmount,
                        'advance_taken'   => $paidAmount,
                        'running_balance' => 0,
                    ]);
                }
            }

            // Recalculate running balances chronologically for all entries of this worker
            $allEntries = \App\Models\WorkerDailyLog::where('worker_id', $worker->id)
                ->orderBy('date', 'asc')
                ->orderBy('id', 'asc')
                ->get();

            $runningBal = 0.0;
            foreach ($allEntries as $entry) {
                $runningBal += (float) $entry->earned_amount;
                $runningBal -= (float) $entry->advance_taken;
                
                $entry->update(['running_balance' => round($runningBal, 2)]);
            }
        });

        return $this->monthlyLedger(new Request(['year' => $year, 'month' => $month]), $worker);
    }
}
