<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\WorkerDailyLog;
use App\Models\Worker;
use App\Models\WorkerLedgerEntry;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class WorkerDailyLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $logs = WorkerDailyLog::with('worker')
            ->when($request->worker_id, fn($q) => $q->where('worker_id', $request->worker_id))
            ->when($request->date, fn($q) => $q->where('date', $request->date))
            ->orderBy('date', 'desc')
            ->orderBy('id', 'desc')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data' => $logs->items(),
            'meta' => [
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
                'total' => $logs->total(),
            ]
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'worker_id' => 'required|exists:workers,id',
            'date' => 'required|date',
            'work_type' => 'required|in:pieces,days,monthly',
            'units_completed' => 'required|numeric|min:0',
            'unit_rate' => 'required|numeric|min:0',
            'advance_taken' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string'
        ]);

        try {
            $log = DB::transaction(function () use ($data) {
                $worker = Worker::findOrFail($data['worker_id']);
                
                $earnedAmount = $data['units_completed'] * $data['unit_rate'];
                $advanceTaken = $data['advance_taken'] ?? 0;
                
                // Get previous running balance
                $lastLog = WorkerDailyLog::where('worker_id', $worker->id)
                    ->where('date', '<=', $data['date'])
                    ->orderBy('date', 'desc')
                    ->orderBy('id', 'desc')
                    ->first();
                    
                $prevBalance = $lastLog ? $lastLog->running_balance : 0;
                $newBalance = $prevBalance + $earnedAmount - $advanceTaken;

                $log = WorkerDailyLog::create([
                    'worker_id' => $worker->id,
                    'date' => $data['date'],
                    'work_type' => $data['work_type'],
                    'units_completed' => $data['units_completed'],
                    'unit_rate' => $data['unit_rate'],
                    'earned_amount' => $earnedAmount,
                    'advance_taken' => $advanceTaken,
                    'running_balance' => $newBalance,
                    'notes' => $data['notes'] ?? null,
                ]);

                // Record Ledger Entries
                if ($earnedAmount > 0) {
                    WorkerLedgerEntry::create([
                        'worker_id' => $worker->id,
                        'date' => $data['date'],
                        'type' => 'earnings',
                        'amount' => $earnedAmount,
                        'description' => "Earnings for {$data['units_completed']} {$data['work_type']} @ {$data['unit_rate']}",
                        'reference_id' => $log->id,
                        'reference_type' => 'App\Models\WorkerDailyLog'
                    ]);
                }

                if ($advanceTaken > 0) {
                    WorkerLedgerEntry::create([
                        'worker_id' => $worker->id,
                        'date' => $data['date'],
                        'type' => 'advance',
                        'amount' => $advanceTaken,
                        'description' => 'Daily Advance Taken',
                        'reference_id' => $log->id,
                        'reference_type' => 'App\Models\WorkerDailyLog'
                    ]);
                }

                return $log;
            });

            return response()->json([
                'success' => true,
                'message' => 'Daily log recorded successfully',
                'data' => $log
            ]);

        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to record daily log: ' . $e->getMessage()
            ], 500);
        }
    }
}
