<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class AuthService
{
    /**
     * Authenticate an admin/staff user and return a Sanctum token.
     */
    public function adminLogin(string $email, string $password, string $deviceName = 'admin-panel'): array
    {
        $user = User::where('email', $email)->first();

        if (! $user) {
            abort(401, 'Invalid login credentials.');
        }

        // Enforce temporary account lockout if configured
        if ($user->locked_until && now()->lessThan($user->locked_until)) {
            abort(429, 'Account temporarily locked due to too many failed attempts. Please try again later.');
        }

        // Verify password BEFORE revealing account status or role privileges (prevents email/role enumeration)
        if (! Hash::check($password, $user->password)) {
            try {
                $attempts = ((int) ($user->failed_login_attempts ?? 0)) + 1;
                $update = ['failed_login_attempts' => $attempts];
                if ($attempts >= 5) {
                    $update['locked_until'] = now()->addMinutes(15);
                }
                $user->update($update);
            } catch (\Throwable $e) {
                Log::warning('Failed to update login attempts: ' . $e->getMessage());
            }

            activity('auth')
                ->withProperties(['email' => $email, 'ip' => request()->ip()])
                ->log('Failed admin login attempt');

            abort(401, 'Invalid login credentials.');
        }

        // Reject inactive / disabled staff accounts
        if ($user->status !== 'active') {
            abort(403, 'This staff account is inactive. Please contact Super Admin.');
        }

        // Reject storefront customers (admin login requires at least one assigned staff role)
        if (! $user->roles()->exists()) {
            abort(403, 'Access denied. Admin portal privileges are required.');
        }

        // Reset lockout counter on successful authentication
        try {
            $user->update([
                'last_login_at'         => now(),
                'failed_login_attempts' => 0,
                'locked_until'          => null,
            ]);
        } catch (\Throwable $e) {
            Log::warning('Failed to update last_login_at: ' . $e->getMessage());
        }

        activity('auth')
            ->causedBy($user)
            ->log('Admin login');

        $token = $user->createToken($deviceName)->plainTextToken;

        return [
            'user'  => $user->load('roles.permissions'),
            'token' => $token,
        ];
    }

    /**
     * Revoke the current token (logout).
     */
    public function logout(User $user): void
    {
        if ($user->currentAccessToken()) {
            $user->currentAccessToken()->delete();
        }

        activity('auth')
            ->causedBy($user)
            ->log('Admin logout');
    }

    /**
     * Auto-patch users table if lockout/login columns are missing.
     */
    private function ensureLockoutColumnsExist(): void
    {
        try {
            if (! Schema::hasColumn('users', 'failed_login_attempts')) {
                Schema::table('users', function ($table) {
                    $table->unsignedInteger('failed_login_attempts')->default(0)->nullable();
                });
            }
            if (! Schema::hasColumn('users', 'locked_until')) {
                Schema::table('users', function ($table) {
                    $table->timestamp('locked_until')->nullable();
                });
            }
            if (! Schema::hasColumn('users', 'last_login_at')) {
                Schema::table('users', function ($table) {
                    $table->timestamp('last_login_at')->nullable();
                });
            }
        } catch (\Throwable $e) {
            Log::info('User table auto-patch check: ' . $e->getMessage());
        }
    }
}
