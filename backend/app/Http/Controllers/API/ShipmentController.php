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
            'courier' => ['required', 'string', 'in:manual,pathao,steadfast'],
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
        $expectedSecret = match ($providerKey) {
            'steadfast' => env('STEADFAST_WEBHOOK_SECRET', env('STEADFAST_SECRET_KEY')),
            'pathao'    => env('PATHAO_WEBHOOK_SECRET', env('PATHAO_CLIENT_SECRET')),
            default     => env(strtoupper($providerKey) . '_WEBHOOK_SECRET'),
        };

        $providedSecret = $request->header('X-Webhook-Secret') 
            ?? $request->header('X-Steadfast-Secret') 
            ?? $request->header('X-Pathao-Signature')
            ?? $request->input('token')
            ?? $request->input('secret');

        if (empty($expectedSecret) || !hash_equals((string)$expectedSecret, (string)$providedSecret)) {
            \Illuminate\Support\Facades\Log::warning("Unauthorized courier webhook attempt for provider '{$provider}' from IP {$request->ip()}");
            return response()->json([
                'success' => false, 
                'message' => 'Unauthorized webhook execution. Provide valid signature/secret.'
            ], 401);
        }

        try {
            $this->shipmentService->handleWebhook($provider, $request->all());
            
            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Courier webhook processing error: " . $e->getMessage());
            return response()->json(['success' => false, 'message' => $e->getMessage()], 400);
        }
    }
}
