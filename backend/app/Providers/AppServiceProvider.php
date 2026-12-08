<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Schema;
use App\Models\ProductCategory;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Force HTTPS in production (required for cPanel SSL)
        if (config('app.env') === 'production') {
            URL::forceScheme('https');
        }

        // APP_DEBUG Production Guard
        if (app()->environment('production') && config('app.debug')) {
            config(['app.debug' => false]);
            \Illuminate\Support\Facades\Log::critical('SECURITY: APP_DEBUG was true in production — forced to false.');
        }

        // Sentry User Context Scope
        if (app()->bound('sentry')) {
            try {
                if (auth()->check()) {
                    \Sentry\configureScope(function (\Sentry\State\Scope $scope): void {
                        $user = auth()->user();
                        $scope->setUser([
                            'id'    => $user->id,
                            'email' => $user->email ?? null,
                            'name'  => $user->name ?? null,
                        ]);
                    });
                }
            } catch (\Throwable $e) {
                // Safe fallback if auth not resolved yet
            }
        }

        // Only active Super Admin role bypasses granular Spatie permissions.
        // Staff follow assigned permissions; storefront customers receive zero admin permissions.
        \Illuminate\Support\Facades\Gate::before(function ($user, $ability) {
            if ($user && $user->status === 'active' && method_exists($user, 'hasRole') && $user->hasRole('super_admin')) {
                return true;
            }
            return null;
        });
    }
}
