<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CouponController extends Controller
{
    public function index(): JsonResponse
    {
        $coupons = Coupon::orderBy('created_at', 'desc')->get();
        return response()->json(['success' => true, 'data' => $coupons]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code'             => ['required', 'string', 'unique:coupons,code'],
            'type'             => ['required', Rule::in(['percentage', 'fixed'])],
            'value'            => ['required', 'numeric', 'min:0'],
            'min_order_amount' => ['nullable', 'numeric', 'min:0'],
            'usage_limit'      => ['nullable', 'integer', 'min:1'],
            'starts_at'        => ['nullable', 'date'],
            'expires_at'       => ['nullable', 'date', 'after:starts_at'],
            'is_active'        => ['nullable', 'boolean'],
        ]);

        $data['min_order_amount'] = $data['min_order_amount'] ?? 0;
        $data['is_active'] = $data['is_active'] ?? true;

        $coupon = Coupon::create($data);

        return response()->json(['success' => true, 'data' => $coupon], 201);
    }

    public function update(Request $request, Coupon $coupon): JsonResponse
    {
        $data = $request->validate([
            'code'             => ['required', 'string', Rule::unique('coupons')->ignore($coupon->id)],
            'type'             => ['required', Rule::in(['percentage', 'fixed'])],
            'value'            => ['required', 'numeric', 'min:0'],
            'min_order_amount' => ['nullable', 'numeric', 'min:0'],
            'usage_limit'      => ['nullable', 'integer', 'min:1'],
            'starts_at'        => ['nullable', 'date'],
            'expires_at'       => ['nullable', 'date'],
            'is_active'        => ['nullable', 'boolean'],
        ]);

        $data['min_order_amount'] = $data['min_order_amount'] ?? 0;
        if (!array_key_exists('is_active', $data) || $data['is_active'] === null) {
            unset($data['is_active']);
        }

        $coupon->update($data);

        return response()->json(['success' => true, 'data' => $coupon]);
    }

    public function destroy(Coupon $coupon): JsonResponse
    {
        $coupon->delete();
        return response()->json(['success' => true, 'message' => 'Coupon deleted']);
    }

    /**
     * Public endpoint to validate a coupon
     */
    public function validateCode(Request $request): JsonResponse
    {
        $request->validate([
            'code'         => 'required|string',
            'cart_total'   => 'required|numeric',
        ]);

        $coupon = Coupon::where('code', $request->code)->first();

        if (!$coupon) {
            return response()->json(['success' => false, 'message' => 'Invalid promo code.'], 404);
        }

        if (!$coupon->isValid()) {
            return response()->json(['success' => false, 'message' => 'Promo code is expired or usage limit reached.'], 400);
        }

        if ($coupon->min_order_amount > $request->cart_total) {
            return response()->json(['success' => false, 'message' => "Minimum order amount is {$coupon->min_order_amount}."], 400);
        }

        // Calculate discount
        $discount = 0;
        if ($coupon->type === 'percentage') {
            $discount = $request->cart_total * ($coupon->value / 100);
        } else {
            $discount = $coupon->value;
        }

        // Cap discount to cart total
        $discount = min($discount, $request->cart_total);

        return response()->json([
            'success' => true,
            'data'    => [
                'code'     => $coupon->code,
                'discount' => $discount,
            ]
        ]);
    }
}
