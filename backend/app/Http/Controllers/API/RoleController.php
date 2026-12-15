<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\CreateRoleRequest;
use App\Http\Requests\UpdateRoleRequest;
use App\Http\Resources\RoleResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    /**
     * GET /api/v1/roles
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = min(100, max(1, (int) ($request->per_page ?? 50)));
        $roles = Role::with('permissions')
            ->orderBy('name')
            ->paginate($perPage);

        // Count assigned users directly from pivot table (avoids Spatie guard/sanctum morphedByMany crash)
        $roleIds = $roles->getCollection()->pluck('id')->all();
        $userCounts = !empty($roleIds)
            ? \Illuminate\Support\Facades\DB::table('model_has_roles')
                ->whereIn('role_id', $roleIds)
                ->selectRaw('role_id, COUNT(*) as cnt')
                ->groupBy('role_id')
                ->pluck('cnt', 'role_id')
            : collect();

        $roles->getCollection()->each(function ($role) use ($userCounts) {
            $role->users_count = (int) ($userCounts[$role->id] ?? 0);
        });

        return response()->json([
            'success' => true,
            'data'    => RoleResource::collection($roles),
            'meta'    => [
                'current_page' => $roles->currentPage(),
                'last_page'    => $roles->lastPage(),
                'total'        => $roles->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/roles
     */
    public function store(CreateRoleRequest $request): JsonResponse
    {
        $roleName = trim($request->name);
        $role = Role::firstOrCreate(
            ['name' => $roleName, 'guard_name' => 'web'],
            ['guard_name' => 'web']
        );

        if ($request->permissions && is_array($request->permissions)) {
            $permissionsToSync = [];
            foreach ($request->permissions as $permName) {
                $perm = \Spatie\Permission\Models\Permission::firstOrCreate([
                    'name'       => trim($permName),
                    'guard_name' => 'web',
                ]);
                $permissionsToSync[] = $perm;
            }
            $role->syncPermissions($permissionsToSync);
        }

        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        try {
            activity('roles')
                ->causedBy(auth()->user())
                ->performedOn($role)
                ->withProperties(['permissions' => $request->permissions])
                ->log('Role created');
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Role activity log failed: ' . $e->getMessage());
        }

        $role->users_count = 0;

        return response()->json([
            'success' => true,
            'message' => 'Role created successfully.',
            'data'    => new RoleResource($role->load('permissions')),
        ], 201);
    }

    /**
     * GET /api/v1/roles/{role}
     */
    public function show(Role $role): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => new RoleResource($role->load('permissions')),
        ]);
    }

    /**
     * PUT /api/v1/roles/{role}
     */
    public function update(UpdateRoleRequest $request, Role $role): JsonResponse
    {
        if ($role->name === 'super_admin') {
            return response()->json([
                'success' => false,
                'message' => 'The super_admin role cannot be modified.',
            ], 403);
        }

        if ($request->name) {
            $role->update(['name' => trim($request->name)]);
        }

        if ($request->has('permissions') && is_array($request->permissions)) {
            $oldPermissions = $role->permissions->pluck('name')->toArray();

            $permissionsToSync = [];
            foreach ($request->permissions as $permName) {
                $perm = \Spatie\Permission\Models\Permission::firstOrCreate([
                    'name'       => trim($permName),
                    'guard_name' => 'web',
                ]);
                $permissionsToSync[] = $perm;
            }

            $role->syncPermissions($permissionsToSync);
            app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

            try {
                activity('roles')
                    ->causedBy(auth()->user())
                    ->performedOn($role)
                    ->withProperties([
                        'before' => $oldPermissions,
                        'after'  => $request->permissions,
                    ])
                    ->log('Role permissions updated');
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Role update activity log failed: ' . $e->getMessage());
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Role updated successfully.',
            'data'    => new RoleResource($role->fresh()->load('permissions')),
        ]);
    }

    /**
     * DELETE /api/v1/roles/{role}
     */
    public function destroy(Role $role): JsonResponse
    {
        if ($role->name === 'super_admin') {
            return response()->json([
                'success' => false,
                'message' => 'The super_admin role cannot be deleted.',
            ], 403);
        }

        $assignedUsers = \Illuminate\Support\Facades\DB::table('model_has_roles')
            ->where('role_id', $role->id)
            ->count();
        if ($assignedUsers > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete a role that has users assigned to it.',
            ], 409);
        }

        try {
            activity('roles')
                ->causedBy(auth()->user())
                ->log("Role '{$role->name}' deleted");
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Role delete activity log failed: ' . $e->getMessage());
        }

        $role->delete();

        return response()->json([
            'success' => true,
            'message' => 'Role deleted.',
            'data'    => null,
        ]);
    }
}
