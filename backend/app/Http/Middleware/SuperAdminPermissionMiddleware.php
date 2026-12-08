<?php

namespace App\Http\Middleware;

use Closure;
use Spatie\Permission\Exceptions\UnauthorizedException;

class SuperAdminPermissionMiddleware
{
    public function handle($request, Closure $next, $permission, $guard = null)
    {
        $authGuard = app('auth')->guard($guard);

        if ($authGuard->guest()) {
            throw UnauthorizedException::notLoggedIn();
        }

        $user = $authGuard->user();

        // Reject inactive or suspended accounts even if holding an existing token
        if (($user->status ?? 'active') !== 'active') {
            throw UnauthorizedException::forPermissions(['active_account']);
        }

        // Reject storefront-scoped customer tokens from accessing any Admin API route
        $currentToken = method_exists($user, 'currentAccessToken') ? $user->currentAccessToken() : null;
        if ($currentToken && !$user->tokenCan('admin')) {
            throw UnauthorizedException::forPermissions(['admin_token']);
        }

        // ROOT FIX: Active Super Admin bypasses ALL permission checks.
        // We check using a raw DB query to avoid any role/permission cache issues.
        $isSuperAdmin = \Illuminate\Support\Facades\DB::table('model_has_roles')
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('model_has_roles.model_id', $user->id)
            ->where('model_has_roles.model_type', get_class($user))
            ->where('roles.name', 'super_admin')
            ->exists();

        if ($isSuperAdmin) {
            return $next($request);
        }

        // For non-super-admin users: check their permissions normally
        $permissions = is_array($permission)
            ? $permission
            : explode('|', $permission);

        foreach ($permissions as $perm) {
            if ($user->can($perm)) {
                return $next($request);
            }
        }

        throw UnauthorizedException::forPermissions($permissions);
    }
}
