<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Worker;
use App\Models\WorkerAttendance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WorkerAttendanceController extends Controller
{
    /**
     * GET /api/v1/attendance
     * Bulk attendance for a date (default: today), filterable by location.
     */
    public function index(Request $request): JsonResponse
    {
        $date = $request->date ?? today()->toDateString();

        $workers = Worker::with(['category', 'location'])
            ->active()
            ->when($request->location_id, fn($q) => $q->where('location_id', $request->location_id))
            ->orderBy('name')
            ->get();

        $existing = WorkerAttendance::whereIn('worker_id', $workers->pluck('id'))
            ->whereDate('date', $date)
            ->get()
            ->keyBy('worker_id');

        $rows = $workers->map(function ($w) use ($existing, $date) {
            $att = $existing->get($w->id);
            $pieceCount = $att?->piece_count ?? 0;
            $pieceRate = $att?->piece_rate ?? 0;
            $totalEarned = $att?->total_earned ?? ($pieceCount * $pieceRate);

            return [
                'worker_id'    => $w->id,
                'worker_name'  => $w->name,
                'salary_type'  => $w->salary_type,
                'daily_rate'   => $w->daily_rate,
                'category'     => $w->category?->name,
                'location'     => $w->location?->name,
                'date'         => $date,
                'status'       => $att?->status ?? 'present',
                'item_name'    => $att?->item_name ?? 'Accessory Item',
                'piece_count'  => (float) $pieceCount,
                'piece_rate'   => (float) $pieceRate,
                'total_earned' => (float) $totalEarned,
                'notes'        => $att?->notes ?? null,
                'attendance_id'=> $att?->id ?? null,
            ];
        });

        return response()->json(['success' => true, 'data' => $rows, 'date' => $date]);
    }

    /**
     * POST /api/v1/attendance/bulk
     * Mark attendance for multiple workers at once.
     */
    public function bulkMark(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date'                  => ['required', 'date', 'before_or_equal:today'],
            'location_id'           => ['required', 'exists:locations,id'],
            'records'               => ['required', 'array', 'min:1'],
            'records.*.worker_id'   => ['required', 'exists:workers,id'],
            'records.*.status'      => ['required', 'in:present,absent,half_day,on_leave'],
            'records.*.item_name'   => ['nullable', 'string'],
            'records.*.piece_count' => ['nullable', 'numeric', 'min:0'],
            'records.*.piece_rate'  => ['nullable', 'numeric', 'min:0'],
            'records.*.total_earned'=> ['nullable', 'numeric', 'min:0'],
            'records.*.notes'       => ['nullable', 'string'],
        ]);

        $saved = 0;

        DB::transaction(function () use ($data, &$saved) {
            foreach ($data['records'] as $record) {
                $pieceCount = isset($record['piece_count']) ? (float)$record['piece_count'] : 0;
                $pieceRate  = isset($record['piece_rate'])  ? (float)$record['piece_rate']  : 0;
                $totalEarned = isset($record['total_earned']) && $record['total_earned'] > 0
                    ? (float)$record['total_earned']
                    : ($pieceCount * $pieceRate);

                WorkerAttendance::updateOrCreate(
                    [
                        'worker_id' => $record['worker_id'],
                        'date'      => $data['date'],
                    ],
                    [
                        'location_id'  => $data['location_id'],
                        'status'       => $record['status'],
                        'item_name'    => $record['item_name'] ?? 'Accessory Item',
                        'piece_count'  => $pieceCount,
                        'piece_rate'   => $pieceRate,
                        'total_earned' => $totalEarned,
                        'notes'        => $record['notes'] ?? null,
                    ]
                );
                $saved++;
            }
        });

        return response()->json([
            'success' => true,
            'message' => "{$saved} attendance record(s) saved for {$data['date']}.",
        ]);
    }

    /**
     * GET /api/v1/attendance/summary
     * Returns totals for today: present, absent, not-marked.
     */
    public function summary(Request $request): JsonResponse
    {
        $date = $request->date ?? today()->toDateString();
        $locationId = $request->location_id;

        $totalWorkers = Worker::active()
            ->when($locationId, fn($q) => $q->where('location_id', $locationId))
            ->count();

        $marked = WorkerAttendance::whereDate('date', $date)
            ->when($locationId, fn($q) => $q->where('location_id', $locationId));

        return response()->json([
            'success' => true,
            'data'    => [
                'date'          => $date,
                'total_workers' => $totalWorkers,
                'present'       => (clone $marked)->whereIn('status', ['present', 'half_day'])->count(),
                'absent'        => (clone $marked)->where('status', 'absent')->count(),
                'on_leave'      => (clone $marked)->where('status', 'on_leave')->count(),
                'not_marked'    => $totalWorkers - (clone $marked)->count(),
            ],
        ]);
    }
}
