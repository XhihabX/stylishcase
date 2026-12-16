<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\CourierRemittance;
use App\Services\CourierFinanceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourierFinanceController extends Controller
{
    public function __construct(private CourierFinanceService $financeService) {}

    /**
     * Get live Steadfast balance & outstanding Courier Receivable balance.
     */
    public function balance(): JsonResponse
    {
        $steadfastBalance = $this->financeService->getSteadfastBalance();
        $outstanding      = $this->financeService->getOutstandingReceivable();

        return response()->json([
            'success' => true,
            'data'    => [
                'steadfast_balance'      => $steadfastBalance,
                'outstanding_receivable' => $outstanding,
            ]
        ]);
    }

    /**
     * Get remittances list & finance overview.
     */
    public function remittances(Request $request): JsonResponse
    {
        $remittances = CourierRemittance::with('journalEntry')
            ->orderBy('remittance_date', 'desc')
            ->paginate($request->per_page ?? 20);

        $steadfastBalance = $this->financeService->getSteadfastBalance();
        $outstanding      = $this->financeService->getOutstandingReceivable();
        $totalRemitted    = (float) CourierRemittance::sum('amount');

        return response()->json([
            'success' => true,
            'data'    => $remittances->items(),
            'meta'    => [
                'current_page'           => $remittances->currentPage(),
                'last_page'              => $remittances->lastPage(),
                'total'                  => $remittances->total(),
                'steadfast_balance'      => $steadfastBalance,
                'outstanding_receivable' => $outstanding,
                'total_remitted'         => $totalRemitted,
            ]
        ]);
    }

    /**
     * Trigger manual sync of Steadfast remittance payouts.
     */
    public function syncRemittances(): JsonResponse
    {
        $result = $this->financeService->syncRemittances();

        if (($result['success'] ?? true) === false) {
            return response()->json([
                'success' => false,
                'message' => 'Steadfast remittance sync failed: ' . ($result['error'] ?? 'Unknown error'),
                'data'    => $result,
            ], 502);
        }

        return response()->json([
            'success' => true,
            'message' => "Synced {$result['synced_count']} new remittance(s) totaling " . number_format($result['total_amount'], 2) . " BDT.",
            'data'    => $result
        ]);
    }
}
