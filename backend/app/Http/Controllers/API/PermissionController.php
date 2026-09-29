<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\PermissionService;
use Illuminate\Http\JsonResponse;

class PermissionController extends Controller
{
    public function __construct(private PermissionService $permissionService) {}

    /**
     * GET /api/v1/permissions
     *
     * Returns all permissions grouped by module for the checklist UI.
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $this->permissionService->getGrouped(),
        ]);
    }
}
