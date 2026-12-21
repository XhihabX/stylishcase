<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\ShipmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ShipmentController extends Controller
{
    public function __construct(private ShipmentService $shipmentService) {}

    public function store(Request $request, Order $order): JsonResponse
    {
        $request->validate([
            'courier' => ['required', 'string', 'in:manual,steadfast'],
        ]);

        try {
            $shipment = $this->shipmentService->createShipment($order, $request->courier);

            return response()->json([
                'success' => true,
                'message' => 'Shipment created successfully',
                'data'    => $shipment
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    public function webhook(Request $request, string $provider): JsonResponse
    {
        $providerKey = strtolower($provider);
        if ($providerKey !== 'steadfast') {
            return response()->json(['success' => false, 'message' => 'Unsupported courier provider.'], 400);
        }

        $expectedSecret = config('services.steadfast.webhook_secret');
        
        if (empty($expectedSecret)) {
            \Illuminate\Support\Facades\Log::critical("FATAL: Steadfast webhook secret is missing in config/services.php or .env!");
            abort(500, 'Server configuration error: Missing webhook secret.');
        }

        $providedSecret = $request->bearerToken()
            ?? $request->header('X-Webhook-Secret')
            ?? $request->header('X-Steadfast-Secret')
            ?? $request->input('token')
            ?? $request->input('secret');

        if (!hash_equals((string)$expectedSecret, (string)$providedSecret)) {
            \Illuminate\Support\Facades\Log::warning("Unauthorized steadfast webhook attempt from IP {$request->ip()}");
            return response()->json([
                'success' => false, 
                'message' => 'Unauthorized webhook execution. Provide valid signature/secret.'
            ], 401);
        }

        try {
            $this->shipmentService->handleWebhook($provider, $request->all());
            
            return response()->json(['success' => true]);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error("Courier webhook processing error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => config('app.debug') ? $e->getMessage() : 'Webhook processing failed.',
            ], 400);
        }
    }
}
