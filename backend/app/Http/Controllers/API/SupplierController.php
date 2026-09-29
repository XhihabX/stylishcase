<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\CreateSupplierRequest;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    /**
     * GET /api/v1/suppliers
     */
    public function index(Request $request): JsonResponse
    {
        $suppliers = Supplier::when($request->search, fn($q) =>
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%")
            )
            ->when($request->active_only == '1', fn($q) => $q->active())
            ->withCount('purchaseOrders')
            ->orderBy('name')
            ->paginate($request->per_page ?? 30);

        return response()->json([
            'success' => true,
            'data'    => $suppliers->items(),
            'meta'    => [
                'current_page' => $suppliers->currentPage(),
                'last_page'    => $suppliers->lastPage(),
                'total'        => $suppliers->total(),
            ],
        ]);
    }

    /**
     * GET /api/v1/suppliers-list  (minimal for dropdowns)
     */
    public function list(): JsonResponse
    {
        $suppliers = Supplier::active()
            ->orderBy('name')
            ->get(['id', 'name', 'payment_terms']);

        return response()->json(['success' => true, 'data' => $suppliers]);
    }

    /**
     * POST /api/v1/suppliers
     */
    public function store(CreateSupplierRequest $request): JsonResponse
    {
        $supplier = Supplier::create(
            array_merge($request->validated(), ['is_active' => true])
        );

        return response()->json([
            'success' => true,
            'message' => 'Supplier created.',
            'data'    => $supplier,
        ], 201);
    }

    /**
     * GET /api/v1/suppliers/{supplier}
     */
    public function show(Supplier $supplier): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $supplier->loadCount('purchaseOrders'),
        ]);
    }

    /**
     * PUT /api/v1/suppliers/{supplier}
     */
    public function update(Request $request, Supplier $supplier): JsonResponse
    {
        $data = $request->validate([
            'name'           => ['sometimes', 'required', 'string', 'max:255'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'phone'          => ['nullable', 'string', 'max:30'],
            'email'          => ['nullable', 'email', 'max:255'],
            'address'        => ['nullable', 'string'],
            'payment_terms'  => ['nullable', 'string', 'max:100'],
            'is_active'      => ['sometimes', 'boolean'],
        ]);

        $supplier->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Supplier updated.',
            'data'    => $supplier->fresh(),
        ]);
    }

    /**
     * DELETE /api/v1/suppliers/{supplier}
     */
    public function destroy(Supplier $supplier): JsonResponse
    {
        if ($supplier->purchaseOrders()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete a supplier that has purchase orders. Deactivate them instead.',
            ], 409);
        }

        $supplier->delete();

        return response()->json([
            'success' => true,
            'message' => 'Supplier deleted.',
            'data'    => null,
        ]);
    }
}
