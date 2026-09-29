<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreReviewRequest;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    /**
     * Admin: List all reviews (with pagination and filtering)
     */
    public function index(Request $request): JsonResponse
    {
        $query = Review::with(['product:id,name', 'customer:id,name,email']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        
        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        $reviews = $query->orderBy('created_at', 'desc')->paginate($request->per_page ?? 15);

        return response()->json([
            'success' => true,
            'data'    => $reviews->items(),
            'meta'    => [
                'current_page' => $reviews->currentPage(),
                'last_page'    => $reviews->lastPage(),
                'total'        => $reviews->total(),
            ]
        ]);
    }

    /**
     * Admin: Update review status (approve/reject)
     */
    public function updateStatus(Request $request, Review $review): JsonResponse
    {
        $request->validate([
            'status' => ['required', 'in:pending,approved,rejected']
        ]);

        $review->update([
            'status' => $request->status
        ]);

        return response()->json([
            'success' => true,
            'data'    => $review,
            'message' => 'Review status updated successfully.'
        ]);
    }

    /**
     * Storefront: Customer submits a review
     */
    public function store(StoreReviewRequest $request): JsonResponse
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.'], 401);
        }

        // Get the customer record associated with the user
        $customer = Customer::where('user_id', $user->id)->first();
        if (!$customer) {
            return response()->json(['success' => false, 'message' => 'Customer profile not found.'], 404);
        }

        // Ensure the customer actually purchased and received this product
        $hasDeliveredOrder = Order::where('customer_id', $customer->id)
            ->where('status', 'delivered')
            ->whereHas('items', function ($query) use ($request) {
                // order items link to variants, so check if any variant belongs to the product
                $query->whereHas('variant', function ($vQuery) use ($request) {
                    $vQuery->where('product_id', $request->product_id);
                });
            })
            ->exists();

        if (!$hasDeliveredOrder) {
            return response()->json([
                'success' => false, 
                'message' => 'You can only review products from delivered orders.'
            ], 403);
        }

        // Check if already reviewed
        $existingReview = Review::where('customer_id', $customer->id)
            ->where('product_id', $request->product_id)
            ->first();

        if ($existingReview) {
            return response()->json([
                'success' => false, 
                'message' => 'You have already reviewed this product.'
            ], 422);
        }

        $review = Review::create([
            'product_id'  => $request->product_id,
            'customer_id' => $customer->id,
            'rating'      => $request->rating,
            'comment'     => $request->comment,
            'status'      => 'pending', // Requires admin approval
        ]);

        return response()->json([
            'success' => true,
            'data'    => $review,
            'message' => 'Review submitted successfully and is pending approval.'
        ], 201);
    }
}
