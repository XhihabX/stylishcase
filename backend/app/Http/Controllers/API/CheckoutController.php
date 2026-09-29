<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CheckoutController extends Controller
{
    public function __construct(private OrderService $orderService) {}

    public function process(Request $request): JsonResponse
    {
        $data = $request->validate([
            'guest_name'       => ['required_without:customer_id', 'string', 'max:255'],
            'guest_phone'      => ['required_without:customer_id', 'string', 'max:50'],
            'guest_email'      => ['nullable', 'email', 'max:255'],
            'customer_id'      => ['nullable', 'exists:customers,id'],
            'shipping_address' => ['required', 'array'],
            'items'            => ['required', 'array', 'min:1'],
            'items.*.variant_id'=> ['required', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'payment_method'   => ['required', 'in:cod'], // Only COD supported for now
            'coupon_code'      => ['nullable', 'string'],
            'notes'            => ['nullable', 'string', 'max:1000'],
            'delivery_note'    => ['nullable', 'string', 'max:1000'],
        ]);

        $data['channel'] = 'online';
        $data['notes'] = $request->input('notes') ?? $request->input('delivery_note') ?? ($request->input('shipping_address.notes') ?? null);

        try {
            $order = $this->orderService->createOrder($data);
            
            return response()->json([
                'success' => true,
                'message' => 'Order placed successfully.',
                'data'    => $order
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }
}
