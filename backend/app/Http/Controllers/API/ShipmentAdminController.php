<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Shipment;
use App\Services\ShipmentService;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Exception;

class ShipmentAdminController extends Controller
{
    public function __construct(
        private ShipmentService $shipmentService,
        private SettingsService $settings
    ) {}

    /**
     * Get paginated shipments list with KPI summary stats & issues feed.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $locationId = $user?->location_id ?: $request->location_id;

        $query = Shipment::with(['order.customer'])
            ->when($locationId, fn($q) => $q->whereHas('order', fn($oq) => $oq->where('location_id', $locationId)))
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->courier, fn($q) => $q->where('courier', $request->courier))
            ->when($request->search, function ($q) use ($request) {
                $search = $request->search;
                $q->where(function ($sq) use ($search) {
                    $sq->where('tracking_number', 'like', "%{$search}%")
                       ->orWhere('tracking_code', 'like', "%{$search}%")
                       ->orWhere('consignment_id', 'like', "%{$search}%")
                       ->orWhere('invoice', 'like', "%{$search}%")
                       ->orWhere('recipient_name', 'like', "%{$search}%")
                       ->orWhere('recipient_phone', 'like', "%{$search}%")
                       ->orWhereHas('order', fn($oq) => $oq->where('order_number', 'like', "%{$search}%"));
                });
            });

        if ($request->boolean('issues_only')) {
            $query->where(function ($iq) {
                $iq->whereIn('status', ['failed', 'returned'])
                   ->orWhere(function ($sq) {
                       $sq->where('status', 'in_transit')
                          ->where('shipped_at', '<=', now()->subHours(48));
                   });
            });
        }

        $shipments = (clone $query)->orderBy('created_at', 'desc')->paginate($request->per_page ?? 20);

        // Summary KPI Stats
        $summary = [
            'total_shipments' => Shipment::count(),
            'pending_count'   => Shipment::where('status', 'pending')->count(),
            'booked_count'    => Shipment::whereNotNull('booked_at')->count(),
            'in_transit'      => Shipment::where('status', 'in_transit')->count(),
            'delivered_count' => Shipment::where('status', 'delivered')->count(),
            'failed_returned' => Shipment::whereIn('status', ['failed', 'returned'])->count(),
            'total_cod'        => (float) Shipment::sum('cod_amount'),
            'total_fees'       => (float) Shipment::sum('delivery_fee'),
        ];

        // Integrated Issues Feed (failed bookings, returned, or stuck in transit > 48h)
        $issuesFeed = Shipment::with(['order.customer'])
            ->where(function ($iq) {
                $iq->whereIn('status', ['failed', 'returned'])
                   ->orWhere(function ($sq) {
                       $sq->where('status', 'in_transit')
                          ->where('shipped_at', '<=', now()->subHours(48));
                   });
            })
            ->orderBy('updated_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function ($s) {
                $issueType = match($s->status) {
                    'failed'   => 'Delivery Failed',
                    'returned' => 'Shipment Returned',
                    default    => 'Stuck in Transit (> 48h)',
                };
                return [
                    'id'               => $s->id,
                    'order_id'         => $s->order_id,
                    'order_number'     => $s->order?->order_number ?? 'N/A',
                    'courier'          => $s->courier,
                    'tracking_number'  => $s->tracking_number ?? $s->tracking_code,
                    'consignment_id'   => $s->consignment_id,
                    'status'           => $s->status,
                    'issue_type'       => $issueType,
                    'recipient_name'   => $s->recipient_name,
                    'recipient_phone'  => $s->recipient_phone,
                    'last_synced_at'   => $s->last_synced_at?->toIso8601String(),
                ];
            });

        return response()->json([
            'success' => true,
            'data'    => $shipments->items(),
            'meta'    => [
                'current_page' => $shipments->currentPage(),
                'last_page'    => $shipments->lastPage(),
                'total'        => $shipments->total(),
                'summary'      => $summary,
                'issues_feed'  => $issuesFeed,
            ]
        ]);
    }

    /**
     * Bulk Book selected orders with Steadfast Courier.
     */
    public function bulkBookSteadfast(Request $request): JsonResponse
    {
        $request->validate([
            'order_ids'   => ['required', 'array', 'min:1'],
            'order_ids.*' => ['integer', 'exists:orders,id'],
        ]);

        $orderIds = $request->order_ids;
        $orders = Order::with(['shipment', 'customer'])->whereIn('id', $orderIds)->get();

        $successCount = 0;
        $skippedCount = 0;
        $errors = [];

        foreach ($orders as $order) {
            if ($order->shipment) {
                $skippedCount++;
                continue;
            }

            // Ensure order is confirmed, processing or shipped to book
            if (!in_array($order->status, ['pending', 'shipped', 'confirmed', 'processing'])) {
                $errors[] = "Order #{$order->order_number}: Must be confirmed/processing to book.";
                continue;
            }

            // Book with Steadfast FIRST so a courier API failure never leaves the order stuck in 'shipped' with deducted stock
            try {
                $this->shipmentService->createShipment($order, 'steadfast');
                $order->refresh();

                if ($order->status !== 'shipped') {
                    app(\App\Services\OrderService::class)->updateStatus(
                        order: $order,
                        newStatus: 'shipped',
                        userId: auth()->id(),
                        note: 'Bulk dispatched via Steadfast'
                    );
                }
                $successCount++;
            } catch (Exception $e) {
                $errors[] = "Order #{$order->order_number}: " . $e->getMessage();
            }
        }

        return response()->json([
            'success' => true,
            'message' => "Bulk booking completed. Booked: {$successCount}, Skipped (Already booked): {$skippedCount}.",
            'details' => [
                'success_count' => $successCount,
                'skipped_count' => $skippedCount,
                'errors'        => $errors,
            ]
        ]);
    }

    /**
     * Bulk Refresh Live Status for selected orders from Steadfast.
     */
    public function bulkRefreshStatus(Request $request): JsonResponse
    {
        $request->validate([
            'order_ids'   => ['required', 'array', 'min:1'],
            'order_ids.*' => ['integer', 'exists:orders,id'],
        ]);

        $shipments = Shipment::whereIn('order_id', $request->order_ids)->get();

        $refreshedCount = 0;
        $errors = [];

        foreach ($shipments as $shipment) {
            try {
                $this->shipmentService->syncShipmentStatus($shipment);
                $refreshedCount++;
            } catch (Exception $e) {
                $errors[] = "Shipment #{$shipment->id}: " . $e->getMessage();
            }
        }

        return response()->json([
            'success' => true,
            'message' => "Refreshed status for {$refreshedCount} shipments.",
            'details' => [
                'refreshed_count' => $refreshedCount,
                'errors'          => $errors,
            ]
        ]);
    }

    /**
     * Automatically or manually sync all active (non-final) Steadfast shipments.
     * Throttled to once every 2 minutes unless ?force=1 is passed.
     */
    public function syncActiveSteadfast(Request $request): JsonResponse
    {
        $force = $request->boolean('force', false);
        $cacheKey = 'steadfast_active_sync_last_run';
        $lastRun = \Illuminate\Support\Facades\Cache::get($cacheKey);

        if (!$force && $lastRun) {
            return response()->json([
                'success' => true,
                'message' => 'Steadfast statuses were recently synced.',
                'data'    => [
                    'synced_count'   => 0,
                    'updated_count'  => 0,
                    'throttled'      => true,
                    'last_synced_at' => $lastRun,
                ],
            ]);
        }

        $lock = \Illuminate\Support\Facades\Cache::lock('steadfast_active_sync_lock', 45);
        if (!$lock->get()) {
            return response()->json([
                'success' => true,
                'message' => 'Steadfast sync is already in progress.',
                'data'    => [
                    'synced_count'   => 0,
                    'updated_count'  => 0,
                    'throttled'      => true,
                    'last_synced_at' => $lastRun,
                ],
            ]);
        }

        try {
            $activeShipments = Shipment::with('order')
                ->where('courier', 'steadfast')
                ->whereNotIn('status', ['delivered', 'returned', 'failed'])
                ->orderByRaw('CASE WHEN last_synced_at IS NULL THEN 0 ELSE 1 END, last_synced_at ASC')
                ->limit(25)
                ->get();

            $syncedCount = 0;
            $updatedCount = 0;

            foreach ($activeShipments as $shipment) {
                try {
                    $changed = $this->shipmentService->syncShipmentStatus($shipment);
                    $syncedCount++;
                    if ($changed) {
                        $updatedCount++;
                    }
                } catch (\Throwable $e) {
                    // Continue syncing remaining active parcels even if one fails
                }
            }

            $nowIso = now()->toIso8601String();
            \Illuminate\Support\Facades\Cache::put($cacheKey, $nowIso, now()->addSeconds(120));

            return response()->json([
                'success' => true,
                'message' => $updatedCount > 0
                    ? "Synced {$syncedCount} active Steadfast parcel(s); {$updatedCount} updated."
                    : "Checked {$syncedCount} active Steadfast parcel(s); all up to date.",
                'data'    => [
                    'synced_count'   => $syncedCount,
                    'updated_count'  => $updatedCount,
                    'throttled'      => false,
                    'last_synced_at' => $nowIso,
                ],
            ]);
        } finally {
            $lock->release();
        }
    }

    /**
     * Refresh single shipment status.
     */
    public function refreshSingleStatus(Shipment $shipment): JsonResponse
    {
        try {
            $this->shipmentService->syncShipmentStatus($shipment);
            return response()->json([
                'success' => true,
                'message' => 'Shipment status refreshed successfully.',
                'data'    => $shipment->fresh(['order'])
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }

    /**
     * Get official Steadfast courier label info for 3" x 3" sticker printing.
     */
    public function getCourierLabel(Order $order): JsonResponse
    {
        $order->load(['shipment', 'customer']);
        $shipment = $order->shipment;

        if (!$shipment) {
            return response()->json([
                'success' => false,
                'message' => 'No active shipment found for this order. Please book with courier first.'
            ], 404);
        }

        $consignmentId = $shipment->consignment_id ?? $shipment->tracking_code ?? $shipment->tracking_number;
        $primaryLabelUrl = "https://portal.packzy.com/user/consignments/label/{$consignmentId}";
        $fallbackLabelUrl = "https://portal.steadfast.com.bd/user/consignments/label/{$consignmentId}";

        return response()->json([
            'success' => true,
            'data'    => [
                'order_id'          => $order->id,
                'order_number'      => $order->order_number,
                'courier'           => $shipment->courier ?? 'steadfast',
                'consignment_id'    => $consignmentId,
                'tracking_code'     => $shipment->tracking_code,
                'tracking_number'   => $shipment->tracking_number,
                'label_url'         => $primaryLabelUrl,
                'fallback_label_url'=> $fallbackLabelUrl,
                'cod_amount'        => $shipment->cod_amount ?? $order->grand_total,
                'recipient_name'    => $shipment->recipient_name ?? $order->customer?->name ?? $order->guest_name,
                'recipient_phone'   => $shipment->recipient_phone ?? $order->customer?->phone ?? $order->guest_phone,
                'recipient_address' => $shipment->recipient_address ?? $order->shipping_address['address'] ?? 'Dhaka, Bangladesh',
                'created_at'        => $shipment->created_at?->toIso8601String(),
            ]
        ]);
    }
}
