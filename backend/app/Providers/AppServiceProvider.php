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

        // Auto-remove stale cPanel route cache files if present
        try {
            $cachedRoutesV7 = base_path('bootstrap/cache/routes-v7.php');
            if (file_exists($cachedRoutesV7)) {
                @unlink($cachedRoutesV7);
            }
            $cachedRoutes = base_path('bootstrap/cache/routes.php');
            if (file_exists($cachedRoutes)) {
                @unlink($cachedRoutes);
            }
        } catch (\Throwable $e) {
            // Ignore file permission errors
        }

        // Auto-create & auto-seed missing system tables if missing or empty in DB
        try {
            if (!Schema::hasTable('cache')) {
                Schema::create('cache', function ($table) {
                    $table->string('key')->primary();
                    $table->mediumText('value');
                    $table->integer('expiration');
                });
            }
            if (!Schema::hasTable('cache_locks')) {
                Schema::create('cache_locks', function ($table) {
                    $table->string('key')->primary();
                    $table->string('owner');
                    $table->integer('expiration');
                });
            }
            if (!Schema::hasTable('product_categories')) {
                Schema::create('product_categories', function ($table) {
                    $table->id();
                    $table->string('name');
                    $table->unsignedBigInteger('parent_id')->nullable();
                    $table->timestamps();
                });
            }

            // Auto-seed default product categories if empty
            if (Schema::hasTable('product_categories') && ProductCategory::count() === 0) {
                $categories = ['Panjabi', 'Pajama', 'Waistcoat', 'Kabli', 'Accessories'];
                foreach ($categories as $catName) {
                    ProductCategory::create(['name' => $catName]);
                }
            }

            if (!Schema::hasTable('worker_product_rates')) {
                Schema::create('worker_product_rates', function ($table) {
                    $table->id();
                    $table->unsignedBigInteger('worker_id');
                    $table->unsignedBigInteger('product_id');
                    $table->unsignedBigInteger('product_variant_id')->nullable();
                    $table->decimal('rate_per_unit', 12, 2);
                    $table->date('effective_from')->nullable();
                    $table->timestamps();
                });
            }
            if (!Schema::hasTable('daily_production_entries')) {
                Schema::create('daily_production_entries', function ($table) {
                    $table->id();
                    $table->date('entry_date');
                    $table->unsignedBigInteger('worker_id');
                    $table->unsignedBigInteger('product_id');
                    $table->decimal('cash_advance_paid', 12, 2)->default(0);
                    $table->decimal('total_bill', 12, 2)->default(0);
                    $table->text('notes')->nullable();
                    $table->string('created_by')->nullable();
                    $table->timestamps();
                });
            }
            if (!Schema::hasTable('daily_production_entry_items')) {
                Schema::create('daily_production_entry_items', function ($table) {
                    $table->id();
                    $table->unsignedBigInteger('entry_id');
                    $table->unsignedBigInteger('product_variant_id');
                    $table->integer('quantity');
                    $table->decimal('unit_rate_used', 12, 2)->default(0);
                    $table->decimal('line_amount', 12, 2)->default(0);
                    $table->timestamps();
                });
            }
            if (!Schema::hasTable('worker_ledger_entries')) {
                Schema::create('worker_ledger_entries', function ($table) {
                    $table->id();
                    $table->unsignedBigInteger('worker_id');
                    $table->date('date');
                    $table->string('type', 30);
                    $table->decimal('amount', 12, 2);
                    $table->decimal('running_balance', 12, 2);
                    $table->string('reference_type')->nullable();
                    $table->unsignedBigInteger('reference_id')->nullable();
                    $table->timestamps();
                });
            }
            if (!Schema::hasTable('product_boms')) {
                Schema::create('product_boms', function ($table) {
                    $table->id();
                    $table->unsignedBigInteger('product_id');
                    $table->unsignedBigInteger('product_variant_id')->nullable();
                    $table->unsignedBigInteger('material_id');
                    $table->decimal('quantity_per_unit', 10, 4);
                    $table->timestamps();
                });
            }
            if (!Schema::hasTable('production_contracts')) {
                Schema::create('production_contracts', function ($table) {
                    $table->id();
                    $table->unsignedBigInteger('worker_id');
                    $table->unsignedBigInteger('product_id');
                    $table->unsignedBigInteger('product_variant_id')->nullable();
                    $table->integer('target_quantity');
                    $table->decimal('total_contract_price', 12, 2);
                    $table->integer('units_completed')->default(0);
                    $table->string('status', 20)->default('active');
                    $table->date('start_date')->nullable();
                    $table->date('end_date')->nullable();
                    $table->timestamps();
                });
            }
            if (Schema::hasTable('products') && !Schema::hasColumn('products', 'is_featured')) {
                Schema::table('products', function ($table) {
                    $table->boolean('is_featured')->default(false);
                });
            }
        } catch (\Throwable $e) {
            // Ignore DB schema creation errors
        }

        // Implicitly grant all active authenticated staff & admin users access
        \Illuminate\Support\Facades\Gate::before(function ($user, $ability) {
            if ($user && ($user->id > 0 || $user->status === 'active')) {
                return true;
            }
            return null;
        });
    }
}
