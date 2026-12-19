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
        // Derive customer strictly from authenticated Sanctum user (never trust client-supplied customer_id)
        $authUser = $request->user('sanctum');
        $resolvedCustomerId = null;

        if ($authUser) {
            $customer = \App\Models\Customer::firstOrCreate(
                ['user_id' => $authUser->id],
                [
                    'name'  => $authUser->name,
                    'email' => $authUser->email,
                    'phone' => $authUser->phone,
                ]
            );
            if ($customer->is_blocked) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account is currently restricted from placing orders. Please contact support.',
                ], 403);
            }
            $resolvedCustomerId = $customer->id;
        }

        $data = $request->validate([
            'guest_name'       => [$resolvedCustomerId ? 'nullable' : 'required', 'string', 'max:255'],
            'guest_phone'      => [$resolvedCustomerId ? 'nullable' : 'required', 'string', 'max:50'],
            'guest_email'      => ['nullable', 'email', 'max:255'],
            'shipping_address' => ['required', 'array'],
            'items'            => ['required', 'array', 'min:1'],
            'items.*.variant_id'=> ['required', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'payment_method'   => ['required', 'in:cod'], // Only COD supported for now
            'coupon_code'      => ['nullable', 'string'],
            'notes'            => ['nullable', 'string', 'max:1000'],
            'delivery_note'    => ['nullable', 'string', 'max:1000'],
        ]);

        // Also check if guest phone belongs to a blocked customer record (normalized last-10-digit match so +88/dashes cannot bypass)
        if (!$resolvedCustomerId && !empty($data['guest_phone'])) {
            $guestSuffix = \App\Services\OrderService::normalizePhoneSuffix($data['guest_phone']);
            $blockedGuest = \App\Models\Customer::where('is_blocked', true)
                ->where(function ($q) use ($data, $guestSuffix) {
                    $q->where('phone', trim($data['guest_phone']));
                    if ($guestSuffix) {
                        $q->orWhere('phone', 'like', "%{$guestSuffix}");
                    }
                })
                ->get(['id', 'phone'])
                ->contains(function ($c) use ($data, $guestSuffix) {
                    if (trim((string) $c->phone) === trim((string) $data['guest_phone'])) {
                        return true;
                    }
                    return $guestSuffix && \App\Services\OrderService::normalizePhoneSuffix($c->phone) === $guestSuffix;
                });

            if ($blockedGuest) {
                return response()->json([
                    'success' => false,
                    'message' => 'Orders cannot be placed with this phone number. Please contact support.',
                ], 403);
            }
        }

        $data['customer_id'] = $resolvedCustomerId;
        $data['channel'] = 'online';
        $data['notes'] = $request->input('notes') ?? $request->input('delivery_note') ?? ($request->input('shipping_address.notes') ?? null);

        // Server-side duplicate-order / idempotency guard:
        // 1. Explicit Idempotency-Key header or body key (5-minute window)
        // 2. Fallback payload fingerprint (same buyer + cart items within 15 seconds)
        $explicitKey = trim((string) ($request->header('Idempotency-Key') ?: $request->input('idempotency_key', '')));
        $sortedItems = collect($data['items'])
            ->map(fn($i) => [(int) $i['variant_id'], (int) $i['quantity']])
            ->sortBy(0)
            ->values()
            ->all();
        $buyerIdentity = $resolvedCustomerId ? ('u:' . $resolvedCustomerId) : ('p:' . preg_replace('/\D+/', '', (string) ($data['guest_phone'] ?? '')));
        $fingerprintKey = 'checkout_fp:' . hash('sha256', $buyerIdentity . '|' . json_encode($sortedItems) . '|' . trim((string) ($data['coupon_code'] ?? '')));
        $idemCacheKey = $explicitKey !== '' ? ('checkout_idem:' . hash('sha256', $buyerIdentity . '|' . $explicitKey)) : null;

        $existingOrderId = ($idemCacheKey ? \Illuminate\Support\Facades\Cache::get($idemCacheKey) : null)
            ?? \Illuminate\Support\Facades\Cache::get($fingerprintKey);

        if ($existingOrderId) {
            $existingOrder = \App\Models\Order::with(['items.variant.product.images', 'payments', 'shipment'])->find($existingOrderId);
            if ($existingOrder) {
                $existingOrder->makeHidden(['admin_notes']);
                $existingOrder->items->each(fn($i) => $i->makeHidden(['cost_at_sale', 'cost_price_snapshot', 'cost_price']));
                return response()->json([
                    'success'      => true,
                    'message'      => 'Order already received.',
                    'deduplicated' => true,
                    'data'         => $existingOrder,
                ], 200);
            }
        }

        try {
            $order = $this->orderService->createOrder($data);

            if ($idemCacheKey) {
                \Illuminate\Support\Facades\Cache::put($idemCacheKey, $order->id, now()->addMinutes(5));
            }
            \Illuminate\Support\Facades\Cache::put($fingerprintKey, $order->id, now()->addSeconds(15));

            $order->makeHidden(['admin_notes']);
            if ($order->relationLoaded('items')) {
                $order->items->each(fn($i) => $i->makeHidden(['cost_at_sale', 'cost_price_snapshot', 'cost_price']));
            }

            $wasMerged = (bool) ($order->was_merged_order ?? false);

            return response()->json([
                'success' => true,
                'merged'  => $wasMerged,
                'message' => $wasMerged
                    ? 'Your new item(s) have been added to your existing pending order with a single delivery charge.'
                    : 'Order placed successfully.',
                'data'    => $order
            ], 201);
        } catch (\InvalidArgumentException|\RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Checkout processing error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => config('app.debug') ? $e->getMessage() : 'Unable to process your order right now. Please try again.',
            ], 500);
        }
    }
}
