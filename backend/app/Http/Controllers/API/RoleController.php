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
        $roles = Role::withCount('users')
            ->with('permissions')
            ->orderBy('name')
            ->paginate($request->per_page ?? 50);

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

        activity('roles')
            ->causedBy(auth()->user())
            ->performedOn($role)
            ->withProperties(['permissions' => $request->permissions])
            ->log('Role created');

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

            activity('roles')
                ->causedBy(auth()->user())
                ->performedOn($role)
                ->withProperties([
                    'before' => $oldPermissions,
                    'after'  => $request->permissions,
                ])
                ->log('Role permissions updated');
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

        if ($role->users()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete a role that has users assigned to it.',
            ], 409);
        }

        activity('roles')
            ->causedBy(auth()->user())
            ->log("Role '{$role->name}' deleted");

        $role->delete();

        return response()->json([
            'success' => true,
            'message' => 'Role deleted.',
            'data'    => null,
        ]);
    }
}
