<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\ToggleWishlistRequest;
use App\Models\Customer;
use App\Models\Wishlist;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    /**
     * Get the authenticated customer's wishlist.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.'], 401);
        }

        $customer = Customer::where('user_id', $user->id)->first();
        if (!$customer) {
            return response()->json(['success' => true, 'data' => []]);
        }

        $items = Wishlist::with(['variant.product.images', 'variant.product.variants', 'variant.product.category'])
            ->where('customer_id', $customer->id)
            ->get();

        $products = $items->map(function ($item) {
            $product = $item->variant?->product;
            if (!$product) {
                return null;
            }
            $arr = $product->toArray();
            $arr['wishlist_variant_id'] = $item->product_variant_id;
            return $arr;
        })->filter()->unique('id')->values();

        return response()->json([
            'success' => true,
            'data'    => $products
        ]);
    }

    /**
     * Toggle a product or variant in the customer's wishlist.
     */
    public function toggle(ToggleWishlistRequest $request): JsonResponse
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.'], 401);
        }

        $customer = Customer::firstOrCreate(
            ['user_id' => $user->id],
            ['name' => $user->name, 'email' => $user->email, 'phone' => $user->phone]
        );

        $variantId = $request->product_variant_id;
        $productId = $request->product_id;

        if (!$variantId && $productId) {
            $variantId = \App\Models\ProductVariant::where('product_id', $productId)->first()?->id;
        }

        if (!$variantId) {
            return response()->json([
                'success' => false,
                'message' => 'Product variant not found for wishlist.',
            ], 422);
        }

        $existing = Wishlist::where('customer_id', $customer->id)
            ->where('product_variant_id', $variantId)
            ->first();

        if ($existing) {
            $existing->delete();
            return response()->json([
                'success' => true,
                'message' => 'Removed from wishlist.',
                'action'  => 'removed'
            ]);
        }

        $wishlist = Wishlist::create([
            'customer_id'        => $customer->id,
            'product_variant_id' => $variantId,
        ]);

        return response()->json([
            'success' => true,
            'data'    => $wishlist,
            'message' => 'Added to wishlist.',
            'action'  => 'added'
        ]);
    }
}
