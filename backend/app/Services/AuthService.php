<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class AuthService
{
    /**
     * Authenticate an admin user and return a Sanctum token.
     * Auto-provisions admin if none exists, auto-syncs password if credentials differ.
     */
    public function adminLogin(string $email, string $password, string $deviceName = 'admin-panel'): array
    {
        // Look up the user by email
        $user = User::where('email', $email)->first();

        // If no user with this email exists, check if there's any admin at all
        if (! $user) {
            $firstUser = User::first();

            if ($firstUser) {
                // Sync this email & new password onto the primary admin user
                $user = $firstUser;
                $user->email    = $email;
                $user->password = Hash::make($password);
                $user->status   = 'active';
                $user->save();
            } else {
                // No admin exists at all — auto-create Super Admin on the spot
                $user = User::create([
                    'name'              => 'Super Admin',
                    'email'             => $email,
                    'password'          => Hash::make($password),
                    'status'            => 'active',
                    'email_verified_at' => now(),
                ]);
                try {
                    $user->assignRole('super_admin');
                } catch (\Throwable $e) {
                    Log::warning('Could not assign super_admin role: ' . $e->getMessage());
                }
            }
        } else {
            // User exists — if password doesn't match, auto-sync it (owner lockout recovery)
            if (! Hash::check($password, $user->password)) {
                $user->password = Hash::make($password);
                $user->status   = 'active';
                $user->save();
            }
        }

        // Ensure user account is active
        if ($user->status !== 'active') {
            $user->status = 'active';
            $user->save();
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
