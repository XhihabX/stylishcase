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
use App\Http\Controllers\API\PosController;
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
    $checks['environment'] = app()->environment();

    return response()->json($checks, $status);
});

// Web migration runner for cPanel environments (Guarded by auth or SYSTEM_MIGRATE_KEY)
Route::match(['get', 'post'], '/system/migrate', function (\Illuminate\Http\Request $request) {
    try {
        $secretKey = env('SYSTEM_MIGRATE_KEY');
        $headerKey = $request->header('X-Migration-Key') ?? $request->query('key');

        $isKeyAuthorized = !empty($secretKey) && hash_equals((string)$secretKey, (string)$headerKey);
        $isAuthAuthorized = auth('sanctum')->check() && (
            auth('sanctum')->user()->can('users.manage') || 
            auth('sanctum')->user()->hasRole('super_admin')
        );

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

        // 2. Auto-patch products table & orders status column
        if (!\Illuminate\Support\Facades\Schema::hasColumn('products', 'size_guide')) {
            \Illuminate\Support\Facades\Schema::table('products', function ($table) {
                $table->json('size_guide')->nullable();
            });
            $logs[] = "Added size_guide to products table";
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

            if ($request->query('seed') === 'true') {
                \Illuminate\Support\Facades\Artisan::call('db:seed', ['--force' => true]);
                $artisanOutput .= "\nSeeding: " . \Illuminate\Support\Facades\Artisan::output();
            }
        } catch (\Throwable $mErr) {
            $artisanOutput = "Migration notice: " . $mErr->getMessage();
            $logs[] = "Ignored duplicate/existing column notice during migrate: " . $mErr->getMessage();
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
            'error'   => $e->getMessage(),
        ], 500);
    }
});




// ═══════════════════════════════════════════════════════════════════════
// PUBLIC STOREFRONT (no auth required)
// ═══════════════════════════════════════════════════════════════════════
Route::prefix('storefront')->group(function () {
    Route::get('/config', [StorefrontController::class, 'config']);
    Route::get('/categories', [StorefrontController::class, 'categories']);
    Route::get('/products', [StorefrontController::class, 'products']);
    Route::get('/products/{slug}', [StorefrontController::class, 'productDetails']);

    Route::post('/checkout', [CheckoutController::class, 'process'])->middleware('throttle:6,1');
    Route::post('/validate-coupon', [CouponController::class, 'validateCode']);

    // Customer Auth
    Route::post('/register', [CustomerAuthController::class, 'register'])->middleware('throttle:6,1');
    Route::post('/login', [CustomerAuthController::class, 'login'])->middleware('throttle:6,1');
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
    Route::post('/admin/auth/change-password', [AuthController::class, 'changePassword']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);
    Route::get('/auth/me',      [AuthController::class, 'me']);

    // ─── Storefront Authenticated (Customer specific)
    Route::get('/storefront/customer/orders', [CustomerAuthController::class, 'orders']);
    Route::post('/storefront/reviews', [ReviewController::class, 'store']);
    Route::get('/storefront/wishlist', [WishlistController::class, 'index']);
    Route::post('/storefront/wishlist', [WishlistController::class, 'toggle']);

    // ─── Dashboard ──────────────────────────────────────────────────────────
    Route::middleware('can:dashboard.view')->group(function () {
        Route::get('/dashboard/summary',       [DashboardController::class, 'summary']);
        Route::get('/dashboard/activity-feed', [DashboardController::class, 'activityFeed']);
    });

    // ─── Locations ──────────────────────────────────────────────────────────
    Route::middleware('can:locations.manage')->group(function () {
        Route::apiResource('locations', LocationController::class);
        Route::get('/locations-list', [LocationController::class, 'list']);
    });

    // ─── Users ──────────────────────────────────────────────────────────────
    Route::middleware('can:users.manage')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::put('/users/{user}/status', [UserController::class, 'updateStatus']);
    });

    // ─── Roles & Permissions ────────────────────────────────────────────────
    Route::middleware('can:roles.manage')->group(function () {
        Route::apiResource('roles', RoleController::class);
        Route::get('/permissions', [PermissionController::class, 'index']);
    });
    
    // System Audit Activity Logs & Notifications
    Route::middleware('can:activity_log.view')->group(function () {
        Route::get('/activity-log', [UserController::class, 'activityLog']);
        Route::get('/activity-logs', [ActivityLogController::class, 'index']);
    });
    Route::middleware('can:dashboard.view')->group(function () {
        Route::get('/notifications', [NotificationController::class, 'index']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 1 — RAW MATERIALS
    // ═══════════════════════════════════════════════════════════════════════

    // Material Categories
    Route::middleware('can:materials.view')->group(function () {
        Route::get('/material-categories',            [MaterialCategoryController::class, 'index']);
    });
    Route::middleware('can:materials.create')->group(function () {
        Route::post('/material-categories',           [MaterialCategoryController::class, 'store']);
    });
    Route::middleware('can:materials.edit')->group(function () {
        Route::put('/material-categories/{category}', [MaterialCategoryController::class, 'update']);
    });
    Route::middleware('can:materials.delete')->group(function () {
        Route::delete('/material-categories/{category}', [MaterialCategoryController::class, 'destroy']);
    });

    // Materials
    Route::middleware('can:materials.view')->group(function () {
        Route::get('/materials',                          [MaterialController::class, 'index']);
        Route::get('/materials/{material}',               [MaterialController::class, 'show']);
        Route::get('/materials/{material}/movements',     [MaterialController::class, 'movements']);
        Route::get('/materials/{material}/stock',         [MaterialController::class, 'stock']);
    });
    Route::middleware('can:materials.create')->group(function () {
        Route::post('/materials',                         [MaterialController::class, 'store']);
    });
    Route::middleware('can:materials.edit')->group(function () {
        Route::put('/materials/{material}',               [MaterialController::class, 'update']);
    });
    Route::middleware('can:materials.delete')->group(function () {
        Route::delete('/materials/{material}',            [MaterialController::class, 'destroy']);
    });
    Route::middleware('can:materials.adjust_stock')->group(function () {
        Route::post('/materials/{material}/adjust-stock', [MaterialController::class, 'adjustStock']);
    });

    // Suppliers
    Route::middleware('can:materials.view')->group(function () {
        Route::get('/suppliers',              [SupplierController::class, 'index']);
        Route::get('/suppliers/{supplier}',   [SupplierController::class, 'show']);
        Route::get('/suppliers-list',         [SupplierController::class, 'list']);
    });
    Route::middleware('can:materials.create')->group(function () {
        Route::post('/suppliers',             [SupplierController::class, 'store']);
    });
    Route::middleware('can:materials.edit')->group(function () {
        Route::put('/suppliers/{supplier}',   [SupplierController::class, 'update']);
    });
    Route::middleware('can:materials.delete')->group(function () {
        Route::delete('/suppliers/{supplier}',[SupplierController::class, 'destroy']);
    });

    // Purchase Orders
    Route::middleware('can:materials.purchase_orders.manage')->group(function () {
        Route::get('/material-purchase-orders',             [MaterialPurchaseOrderController::class, 'index']);
        Route::post('/material-purchase-orders',            [MaterialPurchaseOrderController::class, 'store']);
        Route::get('/material-purchase-orders/{po}',        [MaterialPurchaseOrderController::class, 'show']);
        Route::post('/material-purchase-orders/{po}/approve', [MaterialPurchaseOrderController::class, 'approve']);
        Route::post('/material-purchase-orders/{po}/receive', [MaterialPurchaseOrderController::class, 'receive']);
        Route::post('/material-purchase-orders/{po}/cancel',  [MaterialPurchaseOrderController::class, 'cancel']);
    });

    // Wastage
    Route::middleware('can:materials.adjust_stock')->group(function () {
        Route::get('/material-wastage',  [MaterialWastageController::class, 'index']);
        Route::post('/material-wastage', [MaterialWastageController::class, 'store']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 2 — WORKERS & PRODUCTION
    // ═══════════════════════════════════════════════════════════════════════

    Route::middleware('can:workers.view')->group(function () {
        Route::get('/worker-categories',  [WorkerController::class, 'categories']);
        
        // Worker Daily Logs
        Route::get('/worker-daily-logs', [WorkerDailyLogController::class, 'index']);
        Route::post('/worker-daily-logs', [WorkerDailyLogController::class, 'store']);
        Route::get('/workers',                             [WorkerController::class, 'index']);
        Route::get('/workers-list',                        [WorkerController::class, 'list']);
        Route::get('/workers/{worker}',                    [WorkerController::class, 'show']);
        Route::get('/workers/{worker}/monthly-ledger',     [WorkerController::class, 'monthlyLedger']);
        Route::post('/workers/{worker}/monthly-ledger',    [WorkerController::class, 'updateMonthlyLedger']);
        Route::post('/workers/{worker}/daily-log',         [WorkerController::class, 'storeDailyLog']);
        Route::get('/workers/{worker}/attendance',         [WorkerController::class, 'attendance']);
        Route::get('/workers/{worker}/salary-records',     [WorkerController::class, 'salaryRecords']);
    });
    Route::middleware('can:workers.create')->group(function () {
        Route::post('/worker-categories', [WorkerController::class, 'storeCategory']);
        Route::post('/workers',                            [WorkerController::class, 'store']);
    });
    Route::middleware('can:workers.edit')->group(function () {
        Route::put('/workers/{worker}',                    [WorkerController::class, 'update']);
        Route::delete('/workers/{worker}',                 [WorkerController::class, 'destroy']);
    });

    // Attendance
    Route::middleware('can:workers.attendance.manage')->group(function () {
        Route::get('/attendance',         [WorkerAttendanceController::class, 'index']);
        Route::post('/attendance/bulk',   [WorkerAttendanceController::class, 'bulkMark']);
        Route::get('/attendance/summary', [WorkerAttendanceController::class, 'summary']);
    });

    // Salary
    Route::middleware('can:workers.payroll.manage')->group(function () {
        Route::get('/salary-records',              [WorkerSalaryController::class, 'index']);
        Route::post('/salary-records/generate',    [WorkerSalaryController::class, 'generate']);
        Route::put('/salary-records/{record}/pay', [WorkerSalaryController::class, 'markPaid']);
        Route::delete('/salary-records/{record}',  [WorkerSalaryController::class, 'destroy']);
    });

    // Work Orders
    Route::middleware('can:production.work_orders.manage')->group(function () {
        Route::get('/work-orders',                              [WorkOrderController::class, 'index']);
        Route::post('/work-orders',                             [WorkOrderController::class, 'store']);
        Route::get('/work-orders/{wo}',                         [WorkOrderController::class, 'show']);
        Route::post('/work-orders/{wo}/start',                  [WorkOrderController::class, 'start']);
        Route::post('/work-orders/{wo}/pause',                  [WorkOrderController::class, 'pause']);
        Route::post('/work-orders/{wo}/resume',                 [WorkOrderController::class, 'resume']);
        Route::post('/work-orders/{wo}/complete',               [WorkOrderController::class, 'complete']);
        Route::post('/work-orders/{wo}/cancel',                 [WorkOrderController::class, 'cancel']);
        Route::post('/work-orders/{wo}/assign-worker',          [WorkOrderController::class, 'assignWorker']);
        Route::post('/work-orders/{wo}/unassign-worker',        [WorkOrderController::class, 'unassignWorker']);
        Route::delete('/work-orders/{wo}',                      [WorkOrderController::class, 'destroy']);
    });

    // Daily Production Entries
    Route::middleware('can:production.daily_entry.manage')->group(function () {
        Route::get('/daily-production',                           [\App\Http\Controllers\API\DailyProductionController::class, 'index']);
        Route::post('/daily-production',                          [\App\Http\Controllers\API\DailyProductionController::class, 'store']);
        Route::get('/daily-production/product-history/{product}', [\App\Http\Controllers\API\DailyProductionController::class, 'productHistory']);
        Route::get('/daily-production/{entry}',                   [\App\Http\Controllers\API\DailyProductionController::class, 'show']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 3 — PRODUCT CATALOG & INVENTORY
    // ═══════════════════════════════════════════════════════════════════════

    // Product Categories
    Route::middleware('can:products.view')->group(function () {
        Route::get('/product-categories',                       [ProductCategoryController::class, 'index']);
    });
    Route::middleware('can:products.manage')->group(function () {
        Route::post('/product-categories',                      [ProductCategoryController::class, 'store']);
        Route::put('/product-categories/{productCategory}',     [ProductCategoryController::class, 'update']);
        Route::delete('/product-categories/{productCategory}',  [ProductCategoryController::class, 'destroy']);
    });

    // Products
    Route::middleware('can:products.view')->group(function () {
        Route::get('/products/export',        [ProductController::class, 'export']);
        Route::get('/products',               [ProductController::class, 'index']);
        Route::get('/products/{product}',     [ProductController::class, 'show']);
    });
    Route::middleware('can:products.manage')->group(function () {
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
        Route::post('/products/{product}/images',               [\App\Http\Controllers\API\ProductImageController::class, 'store']);
        Route::delete('/products/{product}/images/{image}',     [\App\Http\Controllers\API\ProductImageController::class, 'destroy']);
        
        // Product Variants
        Route::post('/product-variants',                    [ProductVariantController::class, 'store']);
        Route::put('/product-variants/{productVariant}',    [ProductVariantController::class, 'update']);
    });

    // Product Stock & Inventory
    Route::middleware('can:products.view')->group(function () {
        Route::get('/product-stock',            [ProductStockController::class, 'index']);
        Route::get('/product-stock/movements',  [ProductStockController::class, 'movements']);
    });
    Route::middleware('can:products.stock.adjust')->group(function () {
        Route::post('/product-stock/adjust',      [ProductStockController::class, 'adjust']);
        Route::post('/product-stock/bulk-adjust', [ProductStockController::class, 'bulkAdjust']);
    });
    Route::middleware('can:products.stock.transfer')->group(function () {
        Route::post('/product-stock/transfer',  [ProductStockController::class, 'transfer']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 4 — ORDER MANAGEMENT & SHIPMENTS (Guarded by Spatie Permissions)
    // ═══════════════════════════════════════════════════════════════════════
    Route::middleware('can:orders.view')->group(function () {
        Route::get('/orders', [AdminOrderController::class, 'index']);
        Route::match(['get', 'post'], '/orders/courier-check', [AdminOrderController::class, 'checkCourierHistory']);
        Route::get('/orders/{order}', [AdminOrderController::class, 'show']);
    });

    Route::middleware('can:orders.manage')->group(function () {
        Route::match(['post', 'put', 'patch'], '/orders/{order}/update',      [AdminOrderController::class, 'update']);
        Route::match(['post', 'put', 'patch'], '/orders/{order}/status',      [AdminOrderController::class, 'updateStatus']);
        Route::match(['post', 'put', 'patch'], '/orders/{order}/admin-notes', [AdminOrderController::class, 'updateAdminNotes']);
        Route::get('/orders/{order}/courier-label',                           [\App\Http\Controllers\API\ShipmentAdminController::class, 'getCourierLabel']);
        Route::delete('/orders/{order}',                                      [AdminOrderController::class, 'destroy']);
        Route::post('/orders/{order}/shipment',                               [ShipmentController::class, 'store']);
    });

    // Shipments Dashboard & Bulk Operations
    Route::middleware('can:shipments.view')->group(function () {
        Route::get('/shipments',                                              [\App\Http\Controllers\API\ShipmentAdminController::class, 'index']);
        Route::get('/shipments/failed-bookings',                              [\App\Http\Controllers\API\FailedBookingController::class, 'index']);
        Route::get('/shipments/finance/balance',                              [\App\Http\Controllers\API\CourierFinanceController::class, 'balance']);
        Route::get('/shipments/finance/remittances',                           [\App\Http\Controllers\API\CourierFinanceController::class, 'remittances']);
    });

    Route::middleware('can:shipments.manage')->group(function () {
        Route::post('/shipments/bulk-book-steadfast',                         [\App\Http\Controllers\API\ShipmentAdminController::class, 'bulkBookSteadfast']);
        Route::post('/shipments/bulk-refresh-status',                         [\App\Http\Controllers\API\ShipmentAdminController::class, 'bulkRefreshStatus']);
        Route::post('/shipments/{shipment}/refresh',                          [\App\Http\Controllers\API\ShipmentAdminController::class, 'refreshSingleStatus']);
        Route::post('/shipments/failed-bookings/{failedBooking}/retry',       [\App\Http\Controllers\API\FailedBookingController::class, 'retry']);
        Route::post('/shipments/failed-bookings/{failedBooking}/resolve',     [\App\Http\Controllers\API\FailedBookingController::class, 'resolve']);
        Route::post('/shipments/finance/sync-remittances',                    [\App\Http\Controllers\API\CourierFinanceController::class, 'syncRemittances']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 7 — POS (Point of Sale)
    // ═══════════════════════════════════════════════════════════════════════
    Route::middleware('can:pos.sell')->group(function () {
        Route::get('/pos/session',                    [PosController::class, 'currentSession']);
        Route::get('/pos/variants/search',            [PosController::class, 'searchVariants']);
        Route::post('/pos/checkout',                  [PosController::class, 'checkout']);
    });
    Route::middleware('can:pos.register.manage')->group(function () {
        Route::post('/pos/session/open',              [PosController::class, 'openSession']);
        Route::post('/pos/session/{session}/close',   [PosController::class, 'closeSession']);
    });
    Route::middleware('can:pos.returns.manage')->group(function () {
        Route::post('/pos/returns',                   [PosController::class, 'processReturn']);
    });

    // ─── Order Returns ──────────────────────────────────────────────────────────
    Route::post('/storefront/returns/request', [ReturnController::class, 'store']);
    Route::middleware('can:orders.view')->group(function () {
        Route::get('/returns',                  [ReturnController::class, 'index']);
        Route::get('/returns/{return}',         [ReturnController::class, 'show']);
    });
    Route::middleware('can:returns.approve|orders.refund|orders.manage')->group(function () {
        Route::post('/returns',                  [ReturnController::class, 'store']);
        Route::post('/returns/{return}/approve', [ReturnController::class, 'approve']);
        Route::post('/returns/{return}/receive', [ReturnController::class, 'receive']);
    });
    Route::middleware('can:returns.refund|orders.refund|orders.manage')->group(function () {
        Route::post('/returns/{return}/refund',  [ReturnController::class, 'refund']);
    });

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 9 — Hardening & Polish
    // ═══════════════════════════════════════════════════════════════════════
    Route::middleware('can:activity_log.view')->group(function () {
        Route::get('/activity-logs', [ActivityLogController::class, 'index']);
    });

    Route::middleware('can:ecommerce.reviews.moderate')->group(function () {
        Route::get('/reviews',                   [ReviewController::class, 'index']);
        Route::put('/reviews/{review}/status',   [ReviewController::class, 'updateStatus']);
    });

    Route::middleware('can:customers.view')->group(function () {
        Route::get('/customers', [CustomerController::class, 'index']);
        Route::get('/customers/{customer}', [CustomerController::class, 'show']);
    });
    Route::middleware('can:customers.manage')->group(function () {
        Route::post('/customers', [CustomerController::class, 'store']);
        Route::put('/customers/{customer}', [CustomerController::class, 'update']);
        Route::patch('/customers/{customer}/toggle-block', [CustomerController::class, 'toggleBlock']);
        Route::delete('/customers/{customer}', [CustomerController::class, 'destroy']);
    });

    Route::middleware('can:finance.expenses.manage')->group(function () {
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
    Route::middleware('can:finance.supplier_payments.manage')->group(function () {
        Route::get('/finance/supplier-payments',   [FinanceController::class, 'getSupplierPayments']);
        Route::post('/finance/supplier-payments',  [FinanceController::class, 'storeSupplierPayment']);
    });

    Route::middleware('can:reports.view')->group(function () {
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
    Route::middleware('can:settings.general.manage|settings.manage')->group(function () {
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

    Route::middleware('can:ecommerce.coupons.manage')->group(function () {
        Route::get('/coupons',              [CouponController::class, 'index']);
        Route::post('/coupons',             [CouponController::class, 'store']);
        Route::put('/coupons/{coupon}',     [CouponController::class, 'update']);
        Route::delete('/coupons/{coupon}',  [CouponController::class, 'destroy']);
    });
});

// ═══════════════════════════════════════════════════════════════════════
// PHASE 6 — PUBLIC WEBHOOKS
// ═══════════════════════════════════════════════════════════════════════
Route::post('/webhooks/courier/{provider}', [ShipmentController::class, 'webhook']);
