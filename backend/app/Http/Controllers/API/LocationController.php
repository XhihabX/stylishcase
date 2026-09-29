<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Location;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    /**
     * GET /api/v1/locations  (requires locations.manage)
     */
    public function index(Request $request): JsonResponse
    {
        $locations = Location::when($request->active_only, fn($q) => $q->active())
            ->orderBy('name')
            ->paginate($request->per_page ?? 50);

        return response()->json([
            'success' => true,
            'data'    => $locations->items(),
            'meta'    => [
                'current_page' => $locations->currentPage(),
                'last_page'    => $locations->lastPage(),
                'total'        => $locations->total(),
            ],
        ]);
    }

    /**
     * GET /api/v1/locations-list  (all authenticated users — for dropdowns)
     */
    public function list(): JsonResponse
    {
        $locations = Location::active()->orderBy('name')->get(['id', 'name', 'type', 'is_default']);

        return response()->json([
            'success' => true,
            'data'    => $locations,
        ]);
    }

    /**
     * POST /api/v1/locations
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'    => ['required', 'string', 'max:255'],
            'type'    => ['required', 'in:warehouse,shop,both'],
            'address' => ['nullable', 'string'],
            'phone'   => ['nullable', 'string', 'max:30'],
        ]);

        $location = Location::create(array_merge($data, ['is_active' => true]));

        return response()->json([
            'success' => true,
            'message' => 'Location created.',
            'data'    => $location,
        ], 201);
    }

    /**
     * GET /api/v1/locations/{location}
     */
    public function show(Location $location): JsonResponse
    {
        return response()->json(['success' => true, 'data' => $location]);
    }

    /**
     * PUT /api/v1/locations/{location}
     */
    public function update(Request $request, Location $location): JsonResponse
    {
        $data = $request->validate([
            'name'      => ['sometimes', 'required', 'string', 'max:255'],
            'type'      => ['sometimes', 'required', 'in:warehouse,shop,both'],
            'address'   => ['nullable', 'string'],
            'phone'     => ['nullable', 'string', 'max:30'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $location->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Location updated.',
            'data'    => $location->fresh(),
        ]);
    }

    /**
     * DELETE /api/v1/locations/{location}
     */
    public function destroy(Location $location): JsonResponse
    {
        if ($location->is_default) {
            return response()->json([
                'success' => false,
                'message' => 'The default location cannot be deleted.',
            ], 422);
        }

        $location->delete();

        return response()->json([
            'success' => true,
            'message' => 'Location deleted.',
            'data'    => null,
        ]);
    }
}
