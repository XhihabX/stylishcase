<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\CreateUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    /**
     * GET /api/v1/users
     */
    public function index(Request $request): JsonResponse
    {
        $allowedSorts = ['id', 'name', 'email', 'status', 'created_at', 'last_login_at'];
        $sortCol = in_array($request->sort, $allowedSorts, true) ? $request->sort : 'created_at';
        $sortDir = strtolower((string) $request->direction) === 'asc' ? 'asc' : 'desc';

        $users = User::with('roles')
            ->when($request->search, fn($q) =>
                $q->where(function ($sq) use ($request) {
                    $sq->where('name', 'like', "%{$request->search}%")
                       ->orWhere('email', 'like', "%{$request->search}%");
                })
            )
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->orderBy($sortCol, $sortDir)
            ->paginate(min((int) ($request->per_page ?? 20), 100));

        return response()->json([
            'success' => true,
            'data'    => UserResource::collection($users),
            'meta'    => [
                'current_page' => $users->currentPage(),
                'last_page'    => $users->lastPage(),
                'per_page'     => $users->perPage(),
                'total'        => $users->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/users
     */
    public function store(CreateUserRequest $request): JsonResponse
    {
        if (strtolower((string) $request->role) === 'super_admin' && !auth()->user()?->isSuperAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Only a Super Admin can assign the super_admin role.',
            ], 403);
        }

        $user = DB::transaction(function () use ($request) {
            $normalizedEmail = trim(strtolower($request->email));
            $trashed = User::onlyTrashed()->where('email', $normalizedEmail)->first();

            if ($trashed) {
                $trashed->restore();
                $trashed->update([
                    'name'                  => trim($request->name),
                    'password'              => Hash::make($request->password),
                    'phone'                 => $request->phone ? trim($request->phone) : null,
                    'status'                => 'active',
                    'failed_login_attempts' => 0,
                    'locked_until'          => null,
                ]);
                $user = $trashed;
            } else {
                $user = User::create([
                    'name'     => trim($request->name),
                    'email'    => $normalizedEmail,
                    'password' => Hash::make($request->password),
                    'phone'    => $request->phone ? trim($request->phone) : null,
                    'status'   => 'active',
                ]);
            }

            // Explicitly resolve role on 'web' guard
            $role = Role::findByName(trim((string) $request->role), 'web');
            $user->syncRoles([$role]);

            if ($request->permissions && is_array($request->permissions)) {
                $user->syncPermissions($request->permissions);
            }

            app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

            try {
                activity('users')
                    ->causedBy(auth()->user())
                    ->performedOn($user)
                    ->withProperties(['role' => $role->name])
                    ->log('Sub-admin created');
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('User create activity log failed: ' . $e->getMessage());
            }

            return $user;
        });

        return response()->json([
            'success' => true,
            'message' => 'User created successfully.',
            'data'    => new UserResource($user->load('roles')),
        ], 201);
    }

    /**
     * GET /api/v1/users/{user}
     */
    public function show(User $user): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => new UserResource($user->load('roles', 'permissions')),
        ]);
    }

    /**
     * PUT /api/v1/users/{user}
     */
    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        // Prevent editing Super Admin via this endpoint
        if ($user->isSuperAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'The Super Admin account cannot be modified via this endpoint.',
            ], 403);
        }

        // Prevent privilege escalation to super_admin by non-super-admins
        if ($request->role && strtolower((string) $request->role) === 'super_admin' && !auth()->user()?->isSuperAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Only a Super Admin can assign the super_admin role.',
            ], 403);
        }

        $data = array_filter([
            'name'  => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
        ]);

        if ($request->password) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        if ($request->role || $request->has('permissions')) {
            if ($request->role) {
                $role = Role::findByName(trim((string) $request->role), 'web');
                $user->syncRoles([$role]);
            }
            if ($request->has('permissions')) {
                $user->syncPermissions($request->permissions ?? []);
            }
            app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();
            // Revoke active sessions/tokens when role or permissions change
            $user->tokens()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully.',
            'data'    => new UserResource($user->fresh()->load('roles')),
        ]);
    }

    /**
     * DELETE /api/v1/users/{user}  (soft delete)
     */
    public function destroy(User $user): JsonResponse
    {
        if ($user->isSuperAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'The Super Admin account cannot be deleted.',
            ], 403);
        }

        // Revoke all tokens before soft delete
        $user->tokens()->delete();
        $user->delete();

        try {
            activity('users')
                ->causedBy(auth()->user())
                ->log("User {$user->email} deleted (soft)");
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('User delete activity log failed: ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => 'User deactivated successfully.',
            'data'    => null,
        ]);
    }

    /**
     * PUT /api/v1/users/{user}/status
     */
    public function updateStatus(Request $request, User $user): JsonResponse
    {
        $request->validate(['status' => ['required', 'in:active,inactive']]);

        if ($user->isSuperAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'The Super Admin account cannot be deactivated.',
            ], 403);
        }

        $oldStatus = $user->status;
        $user->update(['status' => $request->status]);

        // Revoke tokens if deactivating
        if ($request->status === 'inactive') {
            $user->tokens()->delete();
        }

        try {
            activity('users')
                ->causedBy(auth()->user())
                ->performedOn($user)
                ->withProperties(['from' => $oldStatus, 'to' => $request->status])
                ->log('User status changed');
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('User status activity log failed: ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => "User {$request->status}.",
            'data'    => new UserResource($user->load('roles')),
        ]);
    }

    /**
     * GET /api/v1/activity-log
     */
    public function activityLog(Request $request): JsonResponse
    {
        $log = Activity::with('causer')
            ->when($request->causer_id, fn($q) => $q->where('causer_id', $request->causer_id))
            ->when($request->from, fn($q) => $q->whereDate('created_at', '>=', $request->from))
            ->when($request->to, fn($q) => $q->whereDate('created_at', '<=', $request->to))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data'    => $log->items(),
            'meta'    => [
                'current_page' => $log->currentPage(),
                'last_page'    => $log->lastPage(),
                'total'        => $log->total(),
            ],
        ]);
    }
}
