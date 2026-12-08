<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Customer::query();

        if ($request->has('search') && !empty($request->search)) {
            $s = $request->search;
            $query->where(function($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('email', 'like', "%{$s}%")
                  ->orWhere('phone', 'like', "%{$s}%")
                  ->orWhereHas('orders', function($oq) use ($s) {
                      $oq->where('order_number', 'like', "%{$s}%")
                         ->orWhere('id', $s);
                  });
            });
        }

        if ($request->has('source') && !empty($request->source) && $request->source !== 'all') {
            $source = strtolower($request->source);
            if ($source === 'pos') {
                $query->whereHas('orders', function($q) {
                    $q->where('channel', 'pos');
                });
            } elseif ($source === 'ecommerce' || $source === 'online') {
                $query->whereHas('orders', function($q) {
                    $q->where(function($sq) {
                        $sq->whereNull('channel')->orWhere('channel', '!=', 'pos');
                    });
                });
            }
        }

        if ($request->has('start_date') && !empty($request->start_date)) {
            $query->whereDate('created_at', '>=', $request->start_date);
        }
        if ($request->has('end_date') && !empty($request->end_date)) {
            $query->whereDate('created_at', '<=', $request->end_date);
        }

        $customers = $query->withCount('orders')
            ->withSum(['orders' => function($q) {
                $q->where('payment_status', 'paid');
            }], 'grand_total')
            ->orderBy('id', 'desc')
            ->paginate(15);

        return response()->json([
            'success' => true,
            'data'    => $customers->items(),
            'meta'    => [
                'current_page' => $customers->currentPage(),
                'last_page'    => $customers->lastPage(),
                'total'        => $customers->total(),
            ]
        ]);
    }

    public function show(Customer $customer): JsonResponse
    {
        $customer->load(['addresses', 'orders' => function($q) {
            $q->orderBy('created_at', 'desc');
        }]);

        $lifetimeValue = $customer->orders()->where('payment_status', 'paid')->sum('grand_total');

        return response()->json([
            'success' => true,
            'data'    => array_merge($customer->toArray(), ['lifetime_value' => $lifetimeValue])
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'  => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $customer = Customer::create($data);

        return response()->json(['success' => true, 'data' => $customer], 201);
    }

    public function update(Request $request, Customer $customer): JsonResponse
    {
        $data = $request->validate([
            'name'  => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $customer->update($data);

        return response()->json(['success' => true, 'data' => $customer]);
    }

    public function toggleBlock(Request $request, Customer $customer): JsonResponse
    {
        $validated = $request->validate([
            'is_blocked' => 'required|boolean',
            'notes'      => 'nullable|string',
        ]);

        $customer->update([
            'is_blocked' => $validated['is_blocked'],
            'notes'      => $validated['notes'] ?? $customer->notes,
        ]);

        return response()->json([
            'success' => true,
            'message' => $customer->is_blocked ? 'Customer has been blocked.' : 'Customer has been unblocked.',
            'data'    => $customer,
        ]);
    }

    public function destroy(Customer $customer): JsonResponse
    {
        $hasActiveOrders = $customer->orders()
            ->whereIn('status', ['pending', 'confirmed', 'processing', 'packed', 'shipped'])
            ->exists();

        if ($hasActiveOrders) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete a customer with active in-progress orders. Block the customer or complete/cancel orders first.',
            ], 422);
        }

        $customer->delete();

        activity('customers')
            ->causedBy(auth()->user())
            ->performedOn($customer)
            ->log("Customer #{$customer->id} ({$customer->name}) deleted");

        return response()->json([
            'success' => true,
            'message' => 'Customer deleted successfully.',
        ]);
    }
}
