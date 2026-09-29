<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\FailedBooking;
use App\Services\ShipmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Exception;

class FailedBookingController extends Controller
{
    public function __construct(private ShipmentService $shipmentService) {}

    /**
     * Get paginated failed bookings queue.
     */
    public function index(Request $request): JsonResponse
    {
        $filter = $request->filter ?? 'unresolved';

        $query = FailedBooking::with(['order.customer'])
            ->when($filter === 'unresolved', fn($q) => $q->whereNull('resolved_at'))
            ->when($filter === 'resolved', fn($q) => $q->whereNotNull('resolved_at'))
            ->orderBy('created_at', 'desc');

        $failedBookings = $query->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data'    => $failedBookings->items(),
            'meta'    => [
                'current_page'      => $failedBookings->currentPage(),
                'last_page'         => $failedBookings->lastPage(),
                'total'             => $failedBookings->total(),
                'unresolved_count'  => FailedBooking::whereNull('resolved_at')->count(),
                'resolved_count'    => FailedBooking::whereNotNull('resolved_at')->count(),
            ]
        ]);
    }

    /**
     * Retry dispatching a failed booking.
     */
    public function retry(FailedBooking $failedBooking): JsonResponse
    {
        $order = $failedBooking->order;
        if (!$order) {
            return response()->json(['success' => false, 'message' => 'Associated order not found.'], 404);
        }

        if ($order->shipment) {
            $failedBooking->update(['resolved_at' => now()]);
            return response()->json(['success' => true, 'message' => 'Order is already booked. Marked issue as resolved.']);
        }

        try {
            $this->shipmentService->createShipment($order, $failedBooking->courier ?? 'steadfast');
            $failedBooking->update(['resolved_at' => now()]);

            return response()->json([
                'success' => true,
                'message' => 'Successfully retried and booked order with Steadfast!',
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Retry Failed: ' . $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Manually mark a failed booking as resolved (e.g. handled by phone).
     */
    public function resolve(FailedBooking $failedBooking): JsonResponse
    {
        $failedBooking->update(['resolved_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'Failed booking issue marked as resolved manually.',
            'data'    => $failedBooking
        ]);
    }
}
