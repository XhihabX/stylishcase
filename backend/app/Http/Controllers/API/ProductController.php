<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $products = Product::with(['category', 'images', 'variants.stocks'])
            ->when($request->search, fn($q) => $q->where('name', 'like', "%{$request->search}%"))
            ->when($request->category_id, fn($q) => $q->where('category_id', $request->category_id))
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->has('is_pos_active'), fn($q) => $q->where('is_pos_active', filter_var($request->is_pos_active, FILTER_VALIDATE_BOOLEAN)))
            ->when($request->has('is_ecom_active'), fn($q) => $q->where('is_ecom_active', filter_var($request->is_ecom_active, FILTER_VALIDATE_BOOLEAN)))
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data'    => $products->items(),
            'meta'    => [
                'current_page' => $products->currentPage(),
                'last_page'    => $products->lastPage(),
                'total'        => $products->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        // Pre-sanitize request parameters before running Laravel validation
        if ($request->has('category_id') && (empty($request->category_id) || $request->category_id === 'undefined' || $request->category_id === 'null' || $request->category_id === '')) {
            $request->merge(['category_id' => null]);
        }
        if ($request->has('discount_price') && ($request->discount_price === '' || $request->discount_price === 'undefined' || $request->discount_price === 'null')) {
            $request->merge(['discount_price' => null]);
        }
        if ($request->has('cost_price') && ($request->cost_price === '' || $request->cost_price === 'undefined' || $request->cost_price === 'null')) {
            $request->merge(['cost_price' => null]);
        }
        if (!$request->filled('status')) {
            $request->merge(['status' => 'active']);
        }

        $data = $request->validate([
            'name'             => ['required', 'string', 'max:255'],
            'category_id'      => ['nullable', 'exists:product_categories,id'],
            'brand'            => ['nullable', 'string', 'max:255'],
            'sku_prefix'       => ['nullable', 'string', 'max:50'],
            'base_price'       => ['required', 'numeric', 'min:0'],
            'discount_price'   => ['nullable', 'numeric', 'min:0'],
            'cost_price'       => ['nullable', 'numeric', 'min:0'],
            'tax_class'        => ['nullable', 'string', 'max:50'],
            'status'           => ['required', 'in:draft,active,inactive,archived'],
            'is_pos_active'    => ['boolean'],
            'is_ecom_active'   => ['boolean'],
            'description'      => ['nullable', 'string'],
            'size_guide'       => ['nullable', 'string'],
            'meta_title'       => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string'],
            'variants'         => ['nullable'], // Array or JSON string from FormData
            'images.*'         => ['nullable', 'file', 'mimes:jpeg,png,jpg,webp,heic,avif', 'max:10240'], // Max 10MB per image
        ], [
            'images.*.uploaded' => 'Product image #:position failed to upload. The file may exceed your server upload limit or be corrupted.',
            'images.*.max'      => 'Product image #:position must be 10MB or less.',
            'images.*.mimes'    => 'Product image #:position must be a valid image file (JPEG, PNG, WEBP, AVIF, HEIC).',
        ]);

        $this->ensureColumnsExist();

        $product = DB::transaction(function () use ($data, $request) {
            $data['slug'] = Str::slug($data['name']) . '-' . uniqid();

            $productData = [
                'name' => $data['name'],
                'category_id' => $data['category_id'] ?? null,
                'brand' => $data['brand'] ?? null,
                'sku_prefix' => $data['sku_prefix'] ?? null,
                'base_price' => $data['base_price'],
                'cost_price' => $data['cost_price'] ?? null,
                'tax_class' => $data['tax_class'] ?? null,
                'status' => $data['status'],
                'is_pos_active' => $data['is_pos_active'] ?? true,
                'is_ecom_active' => $data['is_ecom_active'] ?? true,
                'description' => $data['description'] ?? null,
                'size_guide' => $data['size_guide'] ?? null,
                'meta_title' => $data['meta_title'] ?? null,
                'meta_description' => $data['meta_description'] ?? null,
                'slug' => $data['slug'],
            ];

            if (\Illuminate\Support\Facades\Schema::hasColumn('products', 'discount_price')) {
                $productData['discount_price'] = $data['discount_price'] ?? null;
            }

            if (\Illuminate\Support\Facades\Schema::hasColumn('products', 'product_type')) {
                $productData['product_type'] = $request->input('product_type', 'variant');
            }

            $product = Product::create($productData);

            // Default location for stock
            $defaultLocation = \App\Models\Location::first();

            // Helper for generating bulletproof unique SKU
            $skuPrefix = !empty($data['sku_prefix']) ? Str::slug($data['sku_prefix']) : 'PRD';

            // Handle Images first so variant image_index can be mapped to uploaded storage paths
            $storedImagePaths = [];
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $file) {
                    $path = $this->storeFileSafely($file, 'products', 'public');
                    $storedImagePaths[$index] = $path;
                    $product->images()->create([
                        'url'        => $path,
                        'is_primary' => $index === 0,
                        'sort_order' => $index,
                    ]);
                }
            }

            // Handle Variants
            if ($request->filled('variants')) {
                $variants = is_array($request->variants) 
                    ? $request->variants 
                    : json_decode($request->variants, true);

                if (is_array($variants) && count($variants) > 0) {
                    foreach ($variants as $variantData) {
                        $variantSku = !empty($variantData['sku']) 
                            ? $variantData['sku'] 
                            : strtoupper($skuPrefix . '-' . ($variantData['size'] ?? '') . ($variantData['color'] ?? '') . '-' . Str::random(5));

                        $variantImageUrl = $variantData['image_url'] ?? null;
                        if (str_starts_with($variantImageUrl ?? '', 'blob:')) {
                            $variantImageUrl = null;
                        }

                        if (isset($variantData['image_index']) && isset($storedImagePaths[$variantData['image_index']])) {
                            $variantImageUrl = $storedImagePaths[$variantData['image_index']];
                        }

                        $variantPrice = (!isset($variantData['price']) || $variantData['price'] === '' || $variantData['price'] === null) 
                            ? $data['base_price'] 
                            : $variantData['price'];
                        $variantDiscountPrice = (!isset($variantData['discount_price']) || $variantData['discount_price'] === '' || $variantData['discount_price'] === null)
                            ? ($data['discount_price'] ?? null)
                            : $variantData['discount_price'];
                        $variantCostPrice = (!isset($variantData['cost_price']) || $variantData['cost_price'] === '' || $variantData['cost_price'] === null)
                            ? ($data['cost_price'] ?? null)
                            : $variantData['cost_price'];

                        $variantBarcode = (!empty($variantData['barcode']) && trim((string)$variantData['barcode']) !== '') 
                            ? trim((string)$variantData['barcode']) 
                            : null;

                        $createPayload = [
                            'sku'            => $variantSku,
                            'barcode'        => $variantBarcode,
                            'size'           => $variantData['size'] ?? null,
                            'color'          => $variantData['color'] ?? null,
                            'image_url'      => $variantImageUrl,
                            'price'          => $variantPrice,
                            'discount_price' => $variantDiscountPrice,
                            'cost_price'     => $variantCostPrice,
                            'weight_grams'   => $variantData['weight_grams'] ?? null,
                            'is_active'      => $variantData['is_active'] ?? true,
                        ];
                        if (\Illuminate\Support\Facades\Schema::hasColumn('product_variants', 'attributes') && isset($variantData['attributes']) && is_array($variantData['attributes'])) {
                            $createPayload['attributes'] = $variantData['attributes'];
                        }

                        $variant = $product->variants()->create($createPayload);

                        $stockQty = intval($variantData['stock'] ?? $variantData['quantity'] ?? $variantData['initial_stock'] ?? 0);

                        if ($defaultLocation) {
                            $variant->stocks()->create([
                                'location_id' => $defaultLocation->id,
                                'quantity'    => $stockQty,
                            ]);
                        }
                    }
                }
            }

            // Fallback: If no variants were created, create a default master variant
            if ($product->variants()->count() === 0) {
                $defaultVariant = $product->variants()->create([
                    'sku'            => strtoupper($skuPrefix . '-MAIN-' . Str::random(5)),
                    'price'          => $data['base_price'],
                    'discount_price' => $data['discount_price'] ?? null,
                    'cost_price'     => $data['cost_price'] ?? null,
                    'is_active'      => true,
                ]);

                $masterStockQty = intval($request->input('initial_stock') ?? $request->input('stock') ?? 0);

                if ($defaultLocation) {
                    $defaultVariant->stocks()->create([
                        'location_id' => $defaultLocation->id,
                        'quantity'    => $masterStockQty,
                    ]);
                }
            }

            return $product;
        });

        \Illuminate\Support\Facades\Cache::forget('nav_categories');

        return response()->json([
            'success' => true,
            'message' => 'Product created.',
            'data'    => $product->load(['category', 'variants.stocks', 'images']),
        ], 201);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $product->load(['category', 'variants.stocks.location', 'images'])
        ]);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        if ($request->has('category_id') && (empty($request->category_id) || $request->category_id === 'undefined' || $request->category_id === 'null' || $request->category_id === '')) {
            $request->merge(['category_id' => null]);
        }
        if ($request->has('discount_price') && ($request->discount_price === '' || $request->discount_price === 'undefined' || $request->discount_price === 'null')) {
            $request->merge(['discount_price' => null]);
        }
        if ($request->has('cost_price') && ($request->cost_price === '' || $request->cost_price === 'undefined' || $request->cost_price === 'null')) {
            $request->merge(['cost_price' => null]);
        }

        $data = $request->validate([
            'name'             => ['sometimes', 'required', 'string', 'max:255'],
            'category_id'      => ['nullable', 'exists:product_categories,id'],
            'brand'            => ['nullable', 'string', 'max:255'],
            'sku_prefix'       => ['nullable', 'string', 'max:50'],
            'base_price'       => ['sometimes', 'required', 'numeric', 'min:0'],
            'discount_price'   => ['nullable', 'numeric', 'min:0'],
            'cost_price'       => ['nullable', 'numeric', 'min:0'],
            'tax_class'        => ['nullable', 'string', 'max:50'],
            'status'           => ['sometimes', 'required', 'in:draft,active,inactive,archived'],
            'is_pos_active'    => ['sometimes', 'boolean'],
            'is_ecom_active'   => ['sometimes', 'boolean'],
            'description'      => ['nullable', 'string'],
            'size_guide'       => ['nullable', 'string'],
            'meta_title'       => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string'],
            'variants'         => ['nullable'], // Array or JSON string
        ]);

        $this->ensureColumnsExist();

        DB::transaction(function () use ($data, $request, $product) {
            $product->update($data);

            $skuPrefix = !empty($product->sku_prefix) ? Str::slug($product->sku_prefix) : 'PRD';

            $effectiveBasePrice = $data['base_price'] ?? $product->base_price;
            $effectiveDiscountPrice = array_key_exists('discount_price', $data) ? $data['discount_price'] : ($product->discount_price ?? null);
            $effectiveCostPrice = array_key_exists('cost_price', $data) ? $data['cost_price'] : ($product->cost_price ?? null);

            if ($request->filled('variants')) {
                $variants = is_array($request->variants) 
                    ? $request->variants 
                    : json_decode($request->variants, true);

                if (is_array($variants)) {
                    $existingVariantIds = $product->variants()->pluck('id')->toArray();
                    $updatedVariantIds = [];
                    $defaultLocation = \App\Models\Location::first();

                    foreach ($variants as $variantData) {
                        $variantSku = !empty($variantData['sku']) 
                            ? $variantData['sku'] 
                            : strtoupper($skuPrefix . '-' . ($variantData['size'] ?? '') . ($variantData['color'] ?? '') . '-' . Str::random(5));

                        $stockQty = intval($variantData['stock'] ?? $variantData['quantity'] ?? $variantData['initial_stock'] ?? 0);

                        $variantImageUrl = $variantData['image_url'] ?? null;
                        if (str_starts_with($variantImageUrl ?? '', 'blob:')) {
                            $variantImageUrl = null;
                        }

                        $isSimple = ($request->input('product_type', $product->product_type) === 'simple') || (count($variants) === 1 && empty($variantData['size']) && empty($variantData['color']));

                        $vPrice = $isSimple || (!isset($variantData['price']) || $variantData['price'] === '' || $variantData['price'] === null)
                            ? $effectiveBasePrice
                            : $variantData['price'];
                        $vDiscountPrice = $isSimple || (!isset($variantData['discount_price']) || $variantData['discount_price'] === '' || $variantData['discount_price'] === null)
                            ? $effectiveDiscountPrice
                            : $variantData['discount_price'];
                        $vCostPrice = $isSimple || (!isset($variantData['cost_price']) || $variantData['cost_price'] === '' || $variantData['cost_price'] === null)
                            ? $effectiveCostPrice
                            : $variantData['cost_price'];

                        $variantBarcode = (!empty($variantData['barcode']) && trim((string)$variantData['barcode']) !== '') 
                            ? trim((string)$variantData['barcode']) 
                            : null;

                        $hasAttrCol = \Illuminate\Support\Facades\Schema::hasColumn('product_variants', 'attributes');
                        $variantPayload = [
                            'sku'            => $variantSku,
                            'barcode'        => $variantBarcode,
                            'size'           => $variantData['size'] ?? null,
                            'color'          => $variantData['color'] ?? null,
                            'image_url'      => $variantImageUrl,
                            'price'          => $vPrice,
                            'discount_price' => $vDiscountPrice,
                            'cost_price'     => $vCostPrice,
                            'is_active'      => $variantData['is_active'] ?? true,
                        ];
                        if ($hasAttrCol && array_key_exists('attributes', $variantData)) {
                            $variantPayload['attributes'] = is_array($variantData['attributes']) ? $variantData['attributes'] : null;
                        }

                        if (isset($variantData['id']) && in_array($variantData['id'], $existingVariantIds)) {
                            // Update existing
                            $product->variants()->where('id', $variantData['id'])->update($variantPayload);
                            $updatedVariantIds[] = $variantData['id'];

                            if ($defaultLocation && isset($variantData['stock'])) {
                                $existingVar = \App\Models\ProductVariant::find($variantData['id']);
                                if ($existingVar) {
                                    $existingVar->stocks()->updateOrCreate(
                                        ['location_id' => $defaultLocation->id],
                                        ['quantity' => $stockQty]
                                    );
                                }
                            }
                        } else {
                            // Create new variant
                            $newVariant = $product->variants()->create($variantPayload);
                            $updatedVariantIds[] = $newVariant->id;

                            if ($defaultLocation) {
                                $newVariant->stocks()->create([
                                    'location_id' => $defaultLocation->id,
                                    'quantity'    => $stockQty,
                                ]);

                                if ($stockQty > 0) {
                                    \App\Models\ProductStockMovement::create([
                                        'product_variant_id' => $newVariant->id,
                                        'location_id'        => $defaultLocation->id,
                                        'type'               => 'in',
                                        'quantity'           => $stockQty,
                                        'notes'              => 'Initial stock intake on variant creation',
                                        'created_by'         => auth()->user()?->name ?? 'Admin',
                                    ]);
                                }
                            }
                        }
                    }

                    $variantsToDelete = array_diff($existingVariantIds, $updatedVariantIds);
                    if (!empty($variantsToDelete)) {
                        foreach ($variantsToDelete as $delVarId) {
                            $isOrdered = \App\Models\OrderItem::where('product_variant_id', $delVarId)->exists();
                            if ($isOrdered) {
                                // Soft deactivate to preserve order history
                                $product->variants()->where('id', $delVarId)->update(['is_active' => false]);
                            } else {
                                // Safe to delete stock records and variant
                                \App\Models\ProductStockMovement::where('product_variant_id', $delVarId)->delete();
                                \App\Models\ProductStock::where('product_variant_id', $delVarId)->delete();
                                $product->variants()->where('id', $delVarId)->delete();
                            }
                        }
                    }
                }
            }
        });

        \Illuminate\Support\Facades\Cache::forget('nav_categories');

        return response()->json([
            'success' => true,
            'message' => 'Product updated.',
            'data'    => $product->load(['category', 'variants']),
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        try {
            DB::transaction(function () use ($product) {
                $product->variants()->delete();
                $product->delete();
            });

            \Illuminate\Support\Facades\Cache::forget('nav_categories');

            return response()->json([
                'success' => true,
                'message' => 'Product moved to recycle bin successfully.'
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete product: ' . $e->getMessage()
            ], 500);
        }
    }

    public function duplicate(Product $product): JsonResponse
    {
        try {
            $newProduct = DB::transaction(function () use ($product) {
                $newProduct = $product->replicate();
                $newProduct->name = '[Copy] ' . $product->name;
                $newProduct->slug = Str::slug($newProduct->name) . '-' . uniqid();
                $newProduct->status = 'inactive';
                $newProduct->save();

                foreach ($product->variants as $variant) {
                    $newVariant = $variant->replicate();
                    $newVariant->product_id = $newProduct->id;
                    $newVariant->sku = $variant->sku . '-COPY-' . Str::random(3);
                    $newVariant->barcode = null; // Clear to prevent unique constraint errors
                    $newVariant->save();

                    if ($defaultLocation = \App\Models\Location::first()) {
                        $newVariant->stocks()->create([
                            'location_id' => $defaultLocation->id,
                            'quantity' => 0
                        ]);
                    }
                }

                foreach ($product->images as $image) {
                    $newImage = $image->replicate();
                    $newImage->product_id = $newProduct->id;
                    $newImage->save();
                }

                return $newProduct;
            });

            return response()->json([
                'success' => true,
                'message' => 'Product duplicated successfully.',
                'data' => $newProduct->load(['category', 'variants.stocks', 'images'])
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to duplicate product: ' . $e->getMessage()
            ], 500);
        }
    }

    public function toggleStatus(Illuminate\Http\Request $request, Product $product): JsonResponse
    {
        $channel = $request->input('channel');
        
        if ($channel === 'pos') {
            $product->is_pos_active = !$product->is_pos_active;
        } elseif ($channel === 'ecom') {
            $product->is_ecom_active = !$product->is_ecom_active;
        } else {
            $product->status = $product->status === 'active' ? 'inactive' : 'active';
        }
        
        $product->save();
        
        return response()->json([
            'success' => true,
            'message' => 'Product status updated.',
            'data' => $product
        ]);
    }

    public function adjustStock(Request $request, Product $product): JsonResponse
    {
        $request->validate([
            'adjustments' => ['required', 'array'],
            'adjustments.*.variant_id' => ['required', 'exists:product_variants,id'],
            'adjustments.*.new_stock' => ['required', 'integer', 'min:0'],
            'adjustments.*.reason' => ['required', 'string'],
            'adjustments.*.note' => ['nullable', 'string'],
        ]);

        try {
            DB::transaction(function () use ($request, $product) {
                $defaultLocation = \App\Models\Location::first();
                
                foreach ($request->adjustments as $adj) {
                    $variant = $product->variants()->where('id', $adj['variant_id'])->first();
                    if (!$variant) continue;
                    
                    $stock = $variant->stocks()->firstOrCreate(
                        ['location_id' => $defaultLocation->id],
                        ['quantity' => 0]
                    );
                    
                    $oldQty = $stock->quantity;
                    $newQty = $adj['new_stock'];
                    $diff = $newQty - $oldQty;
                    
                    if ($diff != 0) {
                        $stock->quantity = $newQty;
                        $stock->save();
                        
                        \App\Models\ProductStockMovement::create([
                            'product_id' => $product->id,
                            'product_variant_id' => $variant->id,
                            'location_id' => $defaultLocation->id,
                            'user_id' => auth()->id(),
                            'quantity' => $diff,
                            'type' => $diff > 0 ? 'in' : 'out',
                            'reference_type' => 'manual_adjustment',
                            'reference_id' => null,
                            'notes' => $adj['reason'] . ($adj['note'] ? ' - ' . $adj['note'] : '')
                        ]);
                    }
                }
            });

            return response()->json([
                'success' => true,
                'message' => 'Stock adjusted successfully.'
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to adjust stock: ' . $e->getMessage()
            ], 500);
        }
    }

    public function export(Request $request)
    {
        $products = Product::with('category')->get();
        
        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=products.csv",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];
        
        $callback = function() use($products) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['ID', 'Name', 'SKU Prefix', 'Category', 'Brand', 'Base Price', 'Cost Price', 'Status']);
            
            $csvSafe = function ($v) {
                $s = (string) ($v ?? '');
                return (isset($s[0]) && in_array($s[0], ['=', '+', '-', '@', "\t", "\r"], true)) ? "'" . $s : $s;
            };

            foreach ($products as $product) {
                fputcsv($file, [
                    $product->id,
                    $csvSafe($product->name),
                    $csvSafe($product->sku_prefix),
                    $csvSafe($product->category?->name),
                    $csvSafe($product->brand),
                    $product->base_price,
                    $product->cost_price,
                    $product->status,
                ]);
            }
            
            fclose($file);
        };
        
        return response()->stream($callback, 200, $headers);
    }

    public function import(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|mimes:csv,txt|max:2048',
        ]);
        
        $file = $request->file('file');
        $path = $file->getRealPath();
        
        $data = array_map('str_getcsv', file($path));
        $header = array_shift($data);
        
        $importedCount = 0;
        
        foreach ($data as $row) {
            if (count($header) !== count($row)) continue;
            
            $row = array_combine($header, $row);
            
            if (empty($row['Name']) || empty($row['Base Price'])) continue;
            
            $category = null;
            if (!empty($row['Category'])) {
                $category = \App\Models\ProductCategory::firstOrCreate(['name' => $row['Category']]);
            }
            
            $existing = Product::where('name', $row['Name'])->first();
            $basePrice = (float) $row['Base Price'];
            $costPrice = !empty($row['Cost Price']) ? (float) $row['Cost Price'] : null;

            if ($existing) {
                $existing->update([
                    'sku_prefix'  => $row['SKU Prefix'] ?? $existing->sku_prefix,
                    'category_id' => $category?->id ?? $existing->category_id,
                    'brand'       => $row['Brand'] ?? $existing->brand,
                    'base_price'  => $basePrice,
                    'cost_price'  => $costPrice ?? $existing->cost_price,
                    'status'      => $row['Status'] ?? $existing->status,
                ]);
                $product = $existing;
            } else {
                $product = Product::create([
                    'name'           => $row['Name'],
                    'sku_prefix'     => $row['SKU Prefix'] ?? null,
                    'category_id'    => $category?->id,
                    'brand'          => $row['Brand'] ?? null,
                    'base_price'     => $basePrice,
                    'cost_price'     => $costPrice,
                    'status'         => $row['Status'] ?? 'active',
                    'is_ecom_active' => true,
                    'slug'           => Str::slug($row['Name']) . '-' . uniqid(),
                ]);
            }

            // Guarantee at least 1 active variant + stock row so imported products are immediately purchasable
            if ($product->variants()->count() === 0) {
                $prefix = !empty($product->sku_prefix) ? Str::slug($product->sku_prefix) : 'PRD';
                $defaultVariant = $product->variants()->create([
                    'sku'        => strtoupper($prefix . '-MAIN-' . Str::random(5)),
                    'price'      => $basePrice,
                    'cost_price' => $costPrice,
                    'is_active'  => true,
                ]);
                $defaultLocation = \App\Models\Location::first();
                if ($defaultLocation) {
                    $defaultVariant->stocks()->create([
                        'location_id' => $defaultLocation->id,
                        'quantity'    => max(0, (int) ($row['Stock'] ?? 0)),
                    ]);
                }
            }
            
            $importedCount++;
        }
        
        return response()->json([
            'success' => true,
            'message' => "Successfully imported {$importedCount} products.",
        ]);
    }

    public function bulkUpdateStatus(Request $request): JsonResponse
    {
        $request->validate([
            'product_ids'   => ['required', 'array', 'min:1'],
            'product_ids.*' => ['exists:products,id'],
            'status'        => ['required', 'in:active,inactive,draft,archived'],
        ]);

        Product::whereIn('id', $request->product_ids)
            ->update(['status' => $request->status]);

        return response()->json([
            'success' => true,
            'message' => "Product statuses updated to '{$request->status}' for " . count($request->product_ids) . " products.",
        ]);
    }

    private function ensureColumnsExist(): void
    {
        try {
            if (!\Illuminate\Support\Facades\Schema::hasColumn('products', 'discount_price')) {
                \Illuminate\Support\Facades\Schema::table('products', function ($table) {
                    $table->decimal('discount_price', 12, 2)->nullable()->after('base_price');
                });
            }
            if (!\Illuminate\Support\Facades\Schema::hasColumn('product_variants', 'discount_price')) {
                \Illuminate\Support\Facades\Schema::table('product_variants', function ($table) {
                    $table->decimal('discount_price', 12, 2)->nullable()->after('price');
                });
            }
            if (!\Illuminate\Support\Facades\Schema::hasColumn('product_variants', 'attributes')) {
                \Illuminate\Support\Facades\Schema::table('product_variants', function ($table) {
                    $table->json('attributes')->nullable()->after('color');
                });
            }
            if (!\Illuminate\Support\Facades\Schema::hasColumn('products', 'size_guide')) {
                \Illuminate\Support\Facades\Schema::table('products', function ($table) {
                    $table->text('size_guide')->nullable()->after('description');
                });
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::info("Schema auto-patch check: " . $e->getMessage());
        }
    }

    /**
     * Fail-safe file storage helper that operates cleanly without Flysystem / finfo dependency.
     */
    private function storeFileSafely($file, string $folder = 'products', string $disk = 'public'): string
    {
        $guessedExt = strtolower((string) ($file->extension() ?: $file->guessExtension() ?: 'jpg'));
        $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'];
        $extension = in_array($guessedExt, $allowedExts, true) ? $guessedExt : 'jpg';
        $filename = \Illuminate\Support\Str::random(40) . '.' . $extension;
        $relativePath = $folder . '/' . $filename;

        $targetDir = storage_path('app/public/' . $folder);
        if (!file_exists($targetDir)) {
            @mkdir($targetDir, 0755, true);
        }

        // 1. Primary: Use Laravel's native UploadedFile move method
        try {
            $file->move($targetDir, $filename);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("File move fallback triggered for {$relativePath}: " . $e->getMessage());
            $srcPath = $file->getRealPath();
            if ($srcPath && file_exists($srcPath)) {
                @file_put_contents($targetDir . '/' . $filename, file_get_contents($srcPath));
            }
        }

        $fullPath = $targetDir . '/' . $filename;
        if (!file_exists($fullPath) || filesize($fullPath) === 0) {
            throw new \RuntimeException("Failed to persist uploaded product image file to storage.");
        }

        // 2. Mirror file to public_html/storage and public/storage if directories exist
        $mirrorDirs = [
            public_path('storage/' . $folder),
            base_path('../public_html/storage/' . $folder),
        ];

        foreach ($mirrorDirs as $mDir) {
            try {
                if (file_exists(dirname($mDir)) || str_contains($mDir, 'public_html')) {
                    if (!file_exists($mDir)) {
                        @mkdir($mDir, 0755, true);
                    }
                    if (!@copy($fullPath, $mDir . '/' . $filename)) {
                        \Illuminate\Support\Facades\Log::warning("Failed to mirror uploaded product image {$relativePath} to {$mDir}");
                    }
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Mirror exception for {$relativePath}: " . $e->getMessage());
            }
        }

        return $relativePath;
    }
}
