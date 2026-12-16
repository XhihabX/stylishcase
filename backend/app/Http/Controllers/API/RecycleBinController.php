<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Order;
use App\Models\Material;
use App\Models\MaterialCategory;
use App\Models\WorkOrder;
use App\Models\Worker;
use App\Models\Expense;
use App\Models\Supplier;
use App\Models\MaterialPurchaseOrder;

class RecycleBinController extends Controller
{
    private $models = [
        'product' => Product::class,
        'product_category' => ProductCategory::class,
        'order' => Order::class,
        'material' => Material::class,
        'material_category' => MaterialCategory::class,
        'work_order' => WorkOrder::class,
        'worker' => Worker::class,
        'expense' => Expense::class,
        'supplier' => Supplier::class,
        'material_purchase_order' => MaterialPurchaseOrder::class,
    ];

    public function index(Request $request): JsonResponse
    {
        $type = $request->query('type');
        if ($type && !array_key_exists($type, $this->models)) {
            return response()->json(['success' => false, 'message' => 'Invalid resource type'], 400);
        }

        $results = [];

        $typesToQuery = $type ? [$type => $this->models[$type]] : $this->models;

        foreach ($typesToQuery as $key => $modelClass) {
            // Need to handle model specific identifiers, e.g. names vs order numbers
            $items = $modelClass::onlyTrashed()->orderBy('deleted_at', 'desc')->get()->map(function($item) use ($key) {
                // Determine a display name for the item
                $name = $item->name ?? $item->order_number ?? $item->po_number ?? $item->reference_number ?? 'ID: ' . $item->id;
                
                return [
                    'id' => $item->id,
                    'type' => $key,
                    'name' => $name,
                    'deleted_at' => $item->deleted_at,
                ];
            });
            $results = array_merge($results, $items->toArray());
        }

        // Sort by deleted_at desc
        usort($results, function($a, $b) {
            return strtotime($b['deleted_at']) - strtotime($a['deleted_at']);
        });

        // Paginate manually if needed, or just return all for simplicity since it's an admin tool
        // Assuming moderate data, return all
        return response()->json([
            'success' => true,
            'data' => $results,
        ]);
    }

    public function restore(Request $request): JsonResponse
    {
        $request->validate([
            'type' => 'required|string',
            'id' => 'required|integer',
        ]);

        $type = $request->type;
        $id = $request->id;

        if (!array_key_exists($type, $this->models)) {
            return response()->json(['success' => false, 'message' => 'Invalid resource type'], 400);
        }

        $modelClass = $this->models[$type];
        $item = $modelClass::onlyTrashed()->find($id);

        if (!$item) {
            return response()->json(['success' => false, 'message' => 'Item not found in recycle bin'], 404);
        }

        DB::transaction(function () use ($item, $type) {
            if ($type === 'product') {
                $item->variants()->onlyTrashed()->restore();
            }
            $item->restore();
        });

        return response()->json([
            'success' => true,
            'message' => 'Item restored successfully',
        ]);
    }

    public function forceDelete(Request $request): JsonResponse
    {
        $request->validate([
            'type' => 'required|string',
            'id' => 'required|integer',
        ]);

        $type = $request->type;
        $id = $request->id;

        if (!array_key_exists($type, $this->models)) {
            return response()->json(['success' => false, 'message' => 'Invalid resource type'], 400);
        }

        $modelClass = $this->models[$type];
        $item = $modelClass::onlyTrashed()->find($id);

        if (!$item) {
            return response()->json(['success' => false, 'message' => 'Item not found in recycle bin'], 404);
        }

        DB::transaction(function () use ($item, $type) {
            if ($type === 'product') {
                foreach ($item->images()->get() as $img) {
                    $path = ltrim((string) preg_replace('/^.*\/storage\//', '', (string) $img->url), '/');
                    if ($path) {
                        \Illuminate\Support\Facades\Storage::disk('public')->delete($path);
                        foreach ([public_path('storage/' . $path), base_path('../public_html/storage/' . $path)] as $mFile) {
                            if (is_file($mFile)) @unlink($mFile);
                        }
                    }
                }
                $item->variants()->withTrashed()->forceDelete();
                $item->images()->delete();
            } elseif ($type === 'order') {
                $item->items()->delete();
            } elseif ($type === 'material_purchase_order') {
                $item->items()->delete();
            }
            $item->forceDelete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Item permanently deleted',
        ]);
    }
}
