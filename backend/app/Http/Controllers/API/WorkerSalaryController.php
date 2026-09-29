<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\WorkerSalaryRecord;
use App\Services\WorkerPayrollService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WorkerSalaryController extends Controller
{
    public function __construct(private WorkerPayrollService $payrollService) {}

    /**
     * GET /api/v1/salary-records
     */
    public function index(Request $request): JsonResponse
    {
        $records = WorkerSalaryRecord::with(['worker', 'location'])
            ->when($request->location_id, fn($q) => $q->where('location_id', $request->location_id))
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->worker_id, fn($q) => $q->where('worker_id', $request->worker_id))
            ->orderByDesc('period_start')
            ->paginate($request->per_page ?? 30);

        return response()->json([
            'success' => true,
            'data'    => $records->map(fn($r) => [
                'id'           => $r->id,
                'worker'       => $r->worker ? ['id' => $r->worker->id, 'name' => $r->worker->name] : ['id' => 0, 'name' => 'Deleted Worker'],
                'location'     => $r->location ? ['id' => $r->location->id, 'name' => $r->location->name] : ['id' => 0, 'name' => 'N/A'],
                'period_start' => $r->period_start->toDateString(),
                'period_end'   => $r->period_end->toDateString(),
                'working_days' => $r->working_days,
                'absent_days'  => $r->absent_days,
                'gross_salary' => $r->gross_salary,
                'deductions'   => $r->deductions,
                'net_salary'   => $r->net_salary,
                'status'       => $r->status,
                'paid_at'      => $r->paid_at?->toISOString(),
            ]),
            'meta'    => [
                'current_page' => $records->currentPage(),
                'last_page'    => $records->lastPage(),
                'total'        => $records->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/salary-records/generate
     * Generate salary records for a location + period.
     */
    public function generate(Request $request): JsonResponse
    {
        $data = $request->validate([
            'location_id'  => ['required', 'exists:locations,id'],
            'period_start' => ['required', 'date'],
            'period_end'   => ['required', 'date', 'after_or_equal:period_start'],
        ]);

        $records = $this->payrollService->generate(
            locationId:   $data['location_id'],
            periodStart:  $data['period_start'],
            periodEnd:    $data['period_end'],
            generatedBy:  auth()->id(),
        );

        return response()->json([
            'success' => true,
            'message' => count($records) . ' salary record(s) generated.',
            'data'    => $records,
        ], 201);
    }

    /**
     * PUT /api/v1/salary-records/{record}/pay
     * Mark a salary record as paid.
     */
    public function markPaid(WorkerSalaryRecord $record): JsonResponse
    {
        try {
            $this->payrollService->markPaid($record, auth()->id());
        } catch (\RuntimeException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Salary record marked as paid.',
            'data'    => $record->fresh(),
        ]);
    }

    /**
     * DELETE /api/v1/salary-records/{record}
     */
    public function destroy(WorkerSalaryRecord $record): JsonResponse
    {
        if ($record->status === 'paid') {
            return response()->json(['success' => false, 'message' => 'Paid salary records cannot be deleted.'], 422);
        }

        $record->delete();

        return response()->json(['success' => true, 'message' => 'Salary record deleted.']);
    }
}
