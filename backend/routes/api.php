<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\DashboardController;
use App\Http\Controllers\API\LocationController;
use App\Http\Controllers\API\MaterialCategoryController;
use App\Http\Controllers\API\MaterialController;
use App\Http\Controllers\API\MaterialPurchaseOrderController;
use App\Http\Controllers\API\MaterialWastageController;
use App\Http\Controllers\API\AdminOrderController;
use App\Http\Controllers\API\CheckoutController;
use App\Http\Controllers\API\CouponController;
use App\Http\Controllers\API\CustomerAuthController;
use App\Http\Controllers\API\CustomerController;
use App\Http\Controllers\API\FinanceController;
use App\Http\Controllers\API\PermissionController;
use App\Http\Controllers\API\ProductCategoryController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\RecycleBinController;
use App\Http\Controllers\API\ReportController;
use App\Http\Controllers\API\ProductStockController;
use App\Http\Controllers\API\ProductVariantController;
use App\Http\Controllers\API\RoleController;
use App\Http\Controllers\API\SettingsController;
use App\Http\Controllers\API\ShipmentController;
use App\Http\Controllers\API\StorefrontController;
use App\Http\Controllers\API\SupplierController;
use App\Http\Controllers\API\UserController;
use App\Http\Controllers\API\WorkerAttendanceController;
use App\Http\Controllers\API\WorkerController;
use App\Http\Controllers\API\WorkerDailyLogController;
use App\Http\Controllers\API\WorkerSalaryController;
use App\Http\Controllers\API\WorkOrderController;
use App\Http\Controllers\API\ReviewController;
use App\Http\Controllers\API\WishlistController;
use App\Http\Controllers\API\ActivityLogController;
use App\Http\Controllers\API\ReturnController;
use App\Http\Controllers\API\NotificationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes  —  Base URL: /api/v1  (set in bootstrap/app.php)
|--------------------------------------------------------------------------
*/

// Public Health Check Endpoint for Uptime Monitoring
Route::get('/health', function () {
    $checks = [];
    $status = 200;

    try {
        \Illuminate\Support\Facades\DB::select('SELECT 1');
        $checks['database'] = 'ok';
    } catch (\Throwable $e) {
        $checks['database'] = 'error';
        $status = 503;
    }

    try {
        \Illuminate\Support\Facades\Cache::put('health_check', true, 10);
        \Illuminate\Support\Facades\Cache::get('health_check');
        $checks['cache'] = 'ok';
    } catch (\Throwable $e) {
        $checks['cache'] = 'error';
    }

    try {
        \Illuminate\Support\Facades\Storage::disk('local')->put('health_check.txt', 'ok');
        \Illuminate\Support\Facades\Storage::disk('local')->delete('health_check.txt');
        $checks['storage'] = 'ok';
    } catch (\Throwable $e) {
        $checks['storage'] = 'error';
        $status = 503;
    }

    $checks['timestamp'] = now()->toISOString();

    return response()->json($checks, $status);
})->middleware('throttle:30,1');

// Web migration runner for cPanel environments (POST-only; guarded by active admin token or X-Migration-Key header)
Route::post('/system/migrate', function (\Illuminate\Http\Request $request) {
    try {
        $secretKey = config('services.system.migrate_key');
        $headerKey = $request->header('X-Migration-Key');

        $isKeyAuthorized = !empty($secretKey) && !empty($headerKey) && hash_equals((string)$secretKey, (string)$headerKey);
        $authUser = auth('sanctum')->user();
        $isAuthAuthorized = $authUser
            && ($authUser->status ?? 'active') === 'active'
            && $authUser->tokenCan('admin')
            && ($authUser->can('users.manage') || $authUser->hasRole('super_admin'));

        if (!$isKeyAuthorized && !$isAuthAuthorized) {
            return response()->json([
                'success' => false,
                'error'   => 'Unauthorized migration execution. Provide a valid Bearer token with users.manage permission or X-Migration-Key header.',
            ], 401);
        }

        $logs = [];

        // 1. Auto-patch users table
        if (!\Illuminate\Support\Facades\Schema::hasColumn('users', 'failed_login_attempts')) {
            \Illuminate\Support\Facades\Schema::table('users', function ($table) {
                $table->unsignedInteger('failed_login_attempts')->default(0)->nullable();
            });
            $logs[] = "Added failed_login_attempts to users table";
        }
        if (!\Illuminate\Support\Facades\Schema::hasColumn('users', 'locked_until')) {
            \Illuminate\Support\Facades\Schema::table('users', function ($table) {
                $table->timestamp('locked_until')->nullable();
            });
            $logs[] = "Added locked_until to users table";
        }
        if (!\Illuminate\Support\Facades\Schema::hasColumn('users', 'last_login_at')) {
            \Illuminate\Support\Facades\Schema::table('users', function ($table) {
                $table->timestamp('last_login_at')->nullable();
            });
            $logs[] = "Added last_login_at to users table";
        }

        // 2. Auto-patch products table & orders columns
        if (!\Illuminate\Support\Facades\Schema::hasColumn('products', 'size_guide')) {
            \Illuminate\Support\Facades\Schema::table('products', function ($table) {
                $table->text('size_guide')->nullable();
            });
            $logs[] = "Added size_guide (text) to products table";
        }
        if (!\Illuminate\Support\Facades\Schema::hasColumn('orders', 'admin_notes')) {
            \Illuminate\Support\Facades\Schema::table('orders', function ($table) {
                $table->text('admin_notes')->nullable();
            });
            $logs[] = "Added admin_notes (text) to orders table";
        }
        if (\Illuminate\Support\Facades\Schema::hasTable('product_variants') && !\Illuminate\Support\Facades\Schema::hasColumn('product_variants', 'attributes')) {
            \Illuminate\Support\Facades\Schema::table('product_variants', function ($table) {
                $table->json('attributes')->nullable()->after('color');
            });
            $logs[] = "Added attributes (json) to product_variants table";
        }
        try {
            \Illuminate\Support\Facades\DB::statement("ALTER TABLE orders MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'pending'");
            $logs[] = "Altered orders table status column to VARCHAR(50)";
        } catch (\Throwable $sErr) {
            // Ignore if non-mysql or already varchar
        }

        // 3. Run artisan migrate safely
        $artisanOutput = '';
        try {
            if ($request->query('fresh') === 'true' && !app()->environment('production')) {
                \Illuminate\Support\Facades\Artisan::call('migrate:fresh', ['--force' => true]);
                $artisanOutput = "Fresh Migration: " . \Illuminate\Support\Facades\Artisan::output();
            } else {
                \Illuminate\Support\Facades\Artisan::call('migrate', ['--force' => true]);
                $artisanOutput = "Migration: " . \Illuminate\Support\Facades\Artisan::output();
            }

            if ($request->query('seed') === 'true' && !app()->environment('production')) {
                \Illuminate\Support\Facades\Artisan::call('db:seed', ['--force' => true]);
                $artisanOutput .= "\nSeeding: " . \Illuminate\Support\Facades\Artisan::output();
            }
        } catch (\Throwable $mErr) {
            \Illuminate\Support\Facades\Log::error('System migration failed: ' . $mErr->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Migration failed. Check server logs for details.',
                'patches' => $logs,
                'error'   => config('app.debug') ? $mErr->getMessage() : 'Migration execution error.',
            ], 500);
        }

        // 4. Clear config, route, and application cache
        \Illuminate\Support\Facades\Artisan::call('config:clear');
        \Illuminate\Support\Facades\Artisan::call('route:clear');
        \Illuminate\Support\Facades\Artisan::call('cache:clear');
        \Illuminate\Support\Facades\Artisan::call('view:clear');

        return response()->json([
            'success' => true,
            'message' => 'All database migrations and schema patches applied successfully!',
            'patches' => $logs,
            'artisan_output' => trim($artisanOutput),
        ]);
    } catch (\Throwable $e) {
        return response()->json([
            'success' => false,
            'error'   => config('app.debug') ? $e->getMessage() : 'Migration execution failed. Check server logs.',
        ], 500);
    }
})->middleware('throttle:5,1');




// ═══════════════════════════════════════════════════════════════════════
// PUBLIC STOREFRONT (no auth required)
// ═══════════════════════════════════════════════════════════════════════
Route::prefix('storefront')->group(function () {
    Route::get('/config', [StorefrontController::class, 'config']);
    Route::get('/categories', [StorefrontController::class, 'categories']);
    Route::get('/products', [StorefrontController::class, 'products'])->middleware('throttle:120,1');
    Route::get('/products/{slug}', [StorefrontController::class, 'productDetails']);

    Route::post('/checkout', [CheckoutController::class, 'process'])->middleware('throttle:6,1');
    Route::post('/validate-coupon', [CouponController::class, 'validateCode'])->middleware('throttle:15,1');
    Route::post('/track-order', [StorefrontController::class, 'trackOrder'])->middleware('throttle:12,1');

    // Customer Auth
    Route::post('/register', [CustomerAuthController::class, 'register'])->middleware('throttle:6,1');
    Route::post('/login', [CustomerAuthController::class, 'login'])->middleware('throttle:6,1');
    Route::post('/forgot-password', [CustomerAuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
    Route::post('/reset-password', [CustomerAuthController::class, 'resetPassword'])->middleware('throttle:5,1');
});

// Public CMS Pages (Footer, Legal & Custom Info Pages)
Route::get('/pages', [\App\Http\Controllers\API\PageController::class, 'index']);
Route::get('/pages/{slug}', [\App\Http\Controllers\API\PageController::class, 'show']);

// ─── Public Auth Endpoints ───────────────────────────────────────────────────

Route::prefix('auth')->group(function () {
    Route::post('/admin/login', [AuthController::class, 'adminLogin'])->middleware('throttle:6,1');
    Route::post('/register',   [AuthController::class, 'register'])->middleware('throttle:6,1');
    Route::post('/login',      [AuthController::class, 'login'])->middleware('throttle:6,1');
});

// ─── Authenticated Routes (auth:sanctum + Spatie Roles & Permissions) ────────

Route::middleware('auth:sanctum')->group(function () {

    // Auth (No specific permission needed, just auth)
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/admin/auth/change-password', [AuthController::class, 'changePassword'])->middleware('throttle:6,1');
    Route::post('/auth/change-password', [AuthController::class, 'changePassword'])->middleware('throttle:6,1');
    Route::get('/auth/me',      [AuthController::class, 'me']);

    // ─── Storefront Authenticated (Customer specific)
    Route::get('/storefront/customer/orders', [CustomerAuthController::class, 'orders']);
    Route::put('/storefront/customer/profile', [CustomerAuthController::class, 'updateProfile']);
    Route::post('/storefront/reviews', [ReviewController::class, 'store'])->middleware('throttle:10,1');
    Route::get('/storefront/wishlist', [WishlistController::class, 'index']);
    Route::post('/storefront/wishlist', [WishlistController::class, 'toggle'])->middleware('throttle:30,1');

    // ─── Dashboard ──────────────────────────────────────────────────────────
    Route::middleware('permission:dashboard.view')->group(function () {
        Route::get('/dashboard/summary',       [DashboardController::class, 'summary']);
        Route::get('/dashboard/activity-feed', [DashboardController::class, 'activityFeed']);
    });

    // ─── Locations ──────────────────────────────────────────────────────────
    Route::middleware('permission:locations.manage')->group(function () {
        Route::apiResource('locations', LocationController::class);
        Route::get('/locations-list', [LocationController::class, 'list']);
    });

    // ─── Users ──────────────────────────────────────────────────────────────
    Route::middleware('permission:users.manage')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::put('/users/{user}/status', [UserController::class, 'updateStatus']);
    });

    // ─── Roles & Permissions ────────────────────────────────────────────────
    Route::middleware('permission:roles.manage')->group(function () {
        Route::apiResource('roles', RoleController::class);
        Route::get('/permissions', [PermissionController::class, 'index']);
    });
    
    // System Audit Activity Logs & Notifications
    Route::middleware('permission:activity_log.view')->group(function () {
        Route::get('/activity-log', [UserController::class, 'activityLog']);
        Route::get('/activity-logs', [ActivityLogController::class, 'index']);
    });
    Route::middleware('permission:dashboard.view')->group(function () {
        Route::get('/notifications', [NotificationController::class, 'index']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // SUPPLIERS (Legacy garment-factory materials/workers/production routes unmounted;
    // underlying DB tables remain intact for migration safety)
    // ═══════════════════════════════════════════════════════════════════════
    Route::middleware('permission:materials.view|finance.expenses.manage|products.view')->group(function () {
        Route::get('/suppliers',              [SupplierController::class, 'index']);
        Route::get('/suppliers/{supplier}',   [SupplierController::class, 'show']);
        Route::get('/suppliers-list',         [SupplierController::class, 'list']);
    });
    Route::middleware('permission:materials.create|finance.expenses.manage|products.manage')->group(function () {
        Route::post('/suppliers',             [SupplierController::class, 'store']);
    });
    Route::middleware('permission:materials.edit|finance.expenses.manage|products.manage')->group(function () {
        Route::put('/suppliers/{supplier}',   [SupplierController::class, 'update']);
    });
    Route::middleware('permission:materials.delete|finance.expenses.manage|products.manage')->group(function () {
        Route::delete('/suppliers/{supplier}',[SupplierController::class, 'destroy']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 3 — PRODUCT CATALOG & INVENTORY
    // ═══════════════════════════════════════════════════════════════════════

    // Product Categories
    Route::middleware('permission:products.view')->group(function () {
        Route::get('/product-categories',                       [ProductCategoryController::class, 'index']);
    });
    Route::middleware('permission:products.manage')->group(function () {
        Route::post('/product-categories',                      [ProductCategoryController::class, 'store']);
        Route::put('/product-categories/{productCategory}',     [ProductCategoryController::class, 'update']);
        Route::delete('/product-categories/{productCategory}',  [ProductCategoryController::class, 'destroy']);
    });

    // Products
    Route::middleware('permission:products.view')->group(function () {
        Route::get('/products/export',        [ProductController::class, 'export']);
        Route::get('/products',               [ProductController::class, 'index']);
        Route::get('/products/{product}',     [ProductController::class, 'show']);
    });
    Route::middleware('permission:products.manage')->group(function () {
        Route::post('/products/import',       [ProductController::class, 'import']);
        Route::post('/products/bulk-status',  [ProductController::class, 'bulkUpdateStatus']);
        Route::post('/products',              [ProductController::class, 'store']);
        Route::put('/products/{product}',     [ProductController::class, 'update']);
        Route::delete('/products/{product}',  [ProductController::class, 'destroy']);
        Route::post('/products/{product}/duplicate', [ProductController::class, 'duplicate']);
        Route::patch('/products/{product}/status', [ProductController::class, 'toggleStatus']);
        Route::post('/products/{product}/stock-adjustment', [ProductController::class, 'adjustStock']);
        
        
        // Recycle Bin
        Route::get('/recycle-bin', [RecycleBinController::class, 'index']);
        Route::post('/recycle-bin/restore', [RecycleBinController::class, 'restore']);
        Route::delete('/recycle-bin/force-delete', [RecycleBinController::class, 'forceDelete']);

        // Product Images
        Route::post('/products/{product}/images',                       [\App\Http\Controllers\API\ProductImageController::class, 'store']);
        Route::put('/products/{product}/images/reorder',                [\App\Http\Controllers\API\ProductImageController::class, 'reorder']);
        Route::put('/products/{product}/images/{image}/primary',        [\App\Http\Controllers\API\ProductImageController::class, 'setPrimary']);
        Route::delete('/products/{product}/images/{image}',             [\App\Http\Controllers\API\ProductImageController::class, 'destroy']);
        
        // Product Variants
        Route::post('/product-variants',                    [ProductVariantController::class, 'store']);
        Route::put('/product-variants/{productVariant}',    [ProductVariantController::class, 'update']);
    });

    // Product Stock & Inventory
    Route::middleware('permission:products.view')->group(function () {
        Route::get('/product-stock',            [ProductStockController::class, 'index']);
        Route::get('/product-stock/movements',  [ProductStockController::class, 'movements']);
    });
    Route::middleware('permission:products.stock.adjust')->group(function () {
        Route::post('/product-stock/adjust',      [ProductStockController::class, 'adjust']);
        Route::post('/product-stock/bulk-adjust', [ProductStockController::class, 'bulkAdjust']);
    });
    Route::middleware('permission:products.stock.transfer')->group(function () {
        Route::post('/product-stock/transfer',  [ProductStockController::class, 'transfer']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 4 — ORDER MANAGEMENT & SHIPMENTS (Guarded by Spatie Permissions)
    // ═══════════════════════════════════════════════════════════════════════
    Route::middleware('permission:orders.view')->group(function () {
        Route::get('/orders', [AdminOrderController::class, 'index']);
        Route::match(['get', 'post'], '/orders/courier-check', [AdminOrderController::class, 'checkCourierHistory']);
        Route::get('/orders/{order}', [AdminOrderController::class, 'show']);
    });

    Route::middleware('permission:orders.manage')->group(function () {
        Route::match(['post', 'put', 'patch'], '/orders/{order}/update',      [AdminOrderController::class, 'update']);
        Route::match(['post', 'put', 'patch'], '/orders/{order}/status',      [AdminOrderController::class, 'updateStatus']);
        Route::match(['post', 'put', 'patch'], '/orders/{order}/pay',         [AdminOrderController::class, 'markPaid']);
        Route::match(['post', 'put', 'patch'], '/orders/{order}/admin-notes', [AdminOrderController::class, 'updateAdminNotes']);
        Route::get('/orders/{order}/courier-label',                           [\App\Http\Controllers\API\ShipmentAdminController::class, 'getCourierLabel']);
        Route::delete('/orders/{order}',                                      [AdminOrderController::class, 'destroy']);
        Route::post('/orders/{order}/shipment',                               [ShipmentController::class, 'store']);
    });

    // Shipments Dashboard & Bulk Operations
    Route::middleware('permission:shipments.view')->group(function () {
        Route::get('/shipments',                                              [\App\Http\Controllers\API\ShipmentAdminController::class, 'index']);
        Route::get('/shipments/failed-bookings',                              [\App\Http\Controllers\API\FailedBookingController::class, 'index']);
        Route::get('/shipments/finance/balance',                              [\App\Http\Controllers\API\CourierFinanceController::class, 'balance']);
        Route::get('/shipments/finance/remittances',                           [\App\Http\Controllers\API\CourierFinanceController::class, 'remittances']);
    });

    Route::middleware('permission:shipments.manage')->group(function () {
        Route::post('/shipments/bulk-book-steadfast',                         [\App\Http\Controllers\API\ShipmentAdminController::class, 'bulkBookSteadfast']);
        Route::post('/shipments/bulk-refresh-status',                         [\App\Http\Controllers\API\ShipmentAdminController::class, 'bulkRefreshStatus']);
        Route::post('/shipments/{shipment}/refresh',                          [\App\Http\Controllers\API\ShipmentAdminController::class, 'refreshSingleStatus']);
        Route::post('/shipments/failed-bookings/{failedBooking}/retry',       [\App\Http\Controllers\API\FailedBookingController::class, 'retry']);
        Route::post('/shipments/failed-bookings/{failedBooking}/resolve',     [\App\Http\Controllers\API\FailedBookingController::class, 'resolve']);
        Route::post('/shipments/finance/sync-remittances',                    [\App\Http\Controllers\API\CourierFinanceController::class, 'syncRemittances']);
    });

    // ─── Order Returns ──────────────────────────────────────────────────────────
    Route::post('/storefront/returns/request', [ReturnController::class, 'store'])->middleware('throttle:10,1');
    Route::middleware('permission:orders.view')->group(function () {
        Route::get('/returns',                  [ReturnController::class, 'index']);
        Route::get('/returns/{return}',         [ReturnController::class, 'show']);
    });
    Route::middleware('permission:returns.approve|orders.refund|orders.manage')->group(function () {
        Route::post('/returns',                  [ReturnController::class, 'store']);
        Route::post('/returns/{return}/approve', [ReturnController::class, 'approve']);
        Route::post('/returns/{return}/reject',  [ReturnController::class, 'reject']);
        Route::post('/returns/{return}/receive', [ReturnController::class, 'receive']);
    });
    Route::middleware('permission:returns.refund|orders.refund|orders.manage')->group(function () {
        Route::post('/returns/{return}/refund',  [ReturnController::class, 'refund']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 9 — Hardening & Polish
    // ═══════════════════════════════════════════════════════════════════════
    Route::middleware('permission:ecommerce.reviews.moderate')->group(function () {
        Route::get('/reviews',                   [ReviewController::class, 'index']);
        Route::put('/reviews/{review}/status',   [ReviewController::class, 'updateStatus']);
    });

    Route::middleware('permission:customers.view')->group(function () {
        Route::get('/customers', [CustomerController::class, 'index']);
        Route::get('/customers/{customer}', [CustomerController::class, 'show']);
    });
    Route::middleware('permission:customers.manage')->group(function () {
        Route::post('/customers', [CustomerController::class, 'store']);
        Route::put('/customers/{customer}', [CustomerController::class, 'update']);
        Route::patch('/customers/{customer}/toggle-block', [CustomerController::class, 'toggleBlock']);
        Route::delete('/customers/{customer}', [CustomerController::class, 'destroy']);
    });

    Route::middleware('permission:finance.expenses.manage')->group(function () {
        Route::get('/finance/summary',                      [FinanceController::class, 'getSummary']);
        Route::get('/finance/daily-ledger',                 [FinanceController::class, 'getDailyLedger']);
        Route::get('/finance/expense-categories',           [FinanceController::class, 'getExpenseCategories']);
        Route::post('/finance/expense-categories',          [FinanceController::class, 'createExpenseCategory']);
        Route::delete('/finance/expense-categories/{category}', [FinanceController::class, 'deleteExpenseCategory']);
        Route::get('/finance/expenses',                     [FinanceController::class, 'getExpenses']);
        Route::get('/finance/expenses/monthly-ledger',      [FinanceController::class, 'getMonthlyExpenseLedger']);
        Route::post('/finance/expenses',                    [FinanceController::class, 'storeExpense']);
        Route::put('/finance/expenses/{expense}',           [FinanceController::class, 'updateExpense']);
        Route::delete('/finance/expenses/{expense}',        [FinanceController::class, 'destroyExpense']);
    });
    Route::middleware('permission:finance.supplier_payments.manage')->group(function () {
        Route::get('/finance/supplier-payments',   [FinanceController::class, 'getSupplierPayments']);
        Route::post('/finance/supplier-payments',  [FinanceController::class, 'storeSupplierPayment']);
    });

    Route::middleware('permission:reports.view')->group(function () {
        Route::get('/reports/sales',                 [ReportController::class, 'sales']);
        Route::get('/reports/expenses',              [ReportController::class, 'expenses']);
        Route::get('/reports/inventory-valuation',   [ReportController::class, 'inventoryValuation']);
        Route::get('/reports/production-cost',       [ReportController::class, 'productionCost']);
        Route::get('/reports/wastage',               [ReportController::class, 'wastage']);
        Route::get('/reports/payroll',               [ReportController::class, 'payroll']);
        Route::get('/reports/profitability',         [ReportController::class, 'profitability']);
        Route::get('/reports/trial-balance',         [ReportController::class, 'trialBalance']);
        Route::get('/reports/income-statement',      [ReportController::class, 'incomeStatement']);
        Route::get('/reports/balance-sheet',         [ReportController::class, 'balanceSheet']);
        Route::get('/reports/cash-flow',             [ReportController::class, 'cashFlow']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 5 — MARKETING, SEO & SETTINGS
    // ═══════════════════════════════════════════════════════════════════════
    Route::middleware('permission:settings.general.manage|settings.manage')->group(function () {
        Route::get('/settings',              [SettingsController::class, 'index']);
        Route::post('/settings/upload-logo', [SettingsController::class, 'uploadLogo']);
        Route::post('/settings/upload-image', [SettingsController::class, 'uploadImage']);
        Route::post('/settings/test-meta-capi', [SettingsController::class, 'testMetaCapi']);
        Route::post('/settings/{group}',     [SettingsController::class, 'updateGroup']);

        // Admin CMS Pages
        Route::get('/admin/pages',           [\App\Http\Controllers\API\PageController::class, 'adminIndex']);
        Route::post('/admin/pages',          [\App\Http\Controllers\API\PageController::class, 'store']);
        Route::put('/admin/pages/{id}',      [\App\Http\Controllers\API\PageController::class, 'update']);
        Route::delete('/admin/pages/{id}',   [\App\Http\Controllers\API\PageController::class, 'destroy']);
    });

    Route::middleware('permission:ecommerce.coupons.manage|coupons.manage|ecommerce.manage')->group(function () {
        Route::get('/coupons',              [CouponController::class, 'index']);
        Route::post('/coupons',             [CouponController::class, 'store']);
        Route::put('/coupons/{coupon}',     [CouponController::class, 'update']);
        Route::delete('/coupons/{coupon}',  [CouponController::class, 'destroy']);
    });
});

// ═══════════════════════════════════════════════════════════════════════
// PHASE 6 — PUBLIC WEBHOOKS
// ═══════════════════════════════════════════════════════════════════════
Route::post('/webhooks/courier/{provider}', [ShipmentController::class, 'webhook'])->middleware('throttle:120,1');
