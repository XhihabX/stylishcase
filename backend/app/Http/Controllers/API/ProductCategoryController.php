<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ProductCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class ProductCategoryController extends Controller
{
    private function ensureImageColumn(): void
    {
        try {
            if (Schema::hasTable('product_categories') && !Schema::hasColumn('product_categories', 'image_url')) {
                Schema::table('product_categories', function ($table) {
                    $table->string('image_url', 500)->nullable()->after('parent_id');
                });
            }
        } catch (\Throwable $e) {
            Log::warning('Could not auto-add product_categories.image_url: ' . $e->getMessage());
        }
    }

    private function storeCategoryImage(UploadedFile $file): string
    {
        $ext = strtolower($file->extension() ?: $file->getClientOriginalExtension() ?: 'webp');
        if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'], true)) {
            $ext = 'webp';
        }
        $filename = Str::random(36) . '.' . $ext;
        $relativePath = 'categories/' . $filename;

        $destDir = storage_path('app/public/categories');
        if (!is_dir($destDir)) {
            @mkdir($destDir, 0755, true);
        }
        $fullDest = $destDir . DIRECTORY_SEPARATOR . $filename;
        $file->move($destDir, $filename);

        if (!file_exists($fullDest)) {
            throw new \RuntimeException('Failed to store category image.');
        }

        // Mirror to cPanel public_html/storage/categories so static webroot serves it directly
        $mirrorDirs = [
            public_path('storage/categories'),
            base_path('../public_html/storage/categories'),
        ];
        foreach ($mirrorDirs as $mirrorDir) {
            try {
                if (!is_dir($mirrorDir)) {
                    @mkdir($mirrorDir, 0755, true);
                }
                if (is_dir($mirrorDir) && is_writable($mirrorDir)) {
                    @copy($fullDest, $mirrorDir . DIRECTORY_SEPARATOR . $filename);
                }
            } catch (\Throwable $e) {
                Log::warning('Category image mirror skipped: ' . $e->getMessage());
            }
        }

        return '/storage/' . $relativePath;
    }

    public function index(): JsonResponse
    {
        $this->ensureImageColumn();
        $activeFilter = fn($q) => $q->where('status', 'active')->where('is_ecom_active', true);

        $categories = ProductCategory::with([
                'parent',
                'children' => fn($q) => $q
                    ->withCount(['products as active_products_count' => $activeFilter])
                    ->orderBy('name'),
            ])
            ->withCount(['products as active_products_count' => $activeFilter])
            ->orderBy('name')
            ->get();

        return response()->json(['success' => true, 'data' => $categories]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->ensureImageColumn();

        $data = $request->validate([
            'name'      => ['required', 'string', 'max:255', 'unique:product_categories,name'],
            'parent_id' => ['nullable', 'exists:product_categories,id'],
            'image'     => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,gif,avif', 'max:4096'],
            'image_url' => ['nullable', 'string', 'max:500'],
        ]);

        $payload = [
            'name'      => trim($data['name']),
            'parent_id' => $data['parent_id'] ?? null,
        ];

        if ($request->hasFile('image')) {
            $payload['image_url'] = $this->storeCategoryImage($request->file('image'));
        } elseif (!empty($data['image_url'])) {
            $payload['image_url'] = $data['image_url'];
        }

        $cat = ProductCategory::create($payload);
        Cache::forget('nav_categories');

        return response()->json([
            'success' => true,
            'message' => 'Category created.',
            'data'    => $cat->load('parent')
        ], 201);
    }

    public function update(Request $request, ProductCategory $productCategory): JsonResponse
    {
        $this->ensureImageColumn();

        $data = $request->validate([
            'name'         => ['required', 'string', 'max:255', 'unique:product_categories,name,' . $productCategory->id],
            'parent_id'    => ['nullable', 'exists:product_categories,id'],
            'image'        => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,gif,avif', 'max:4096'],
            'image_url'    => ['nullable', 'string', 'max:500'],
            'remove_image' => ['nullable', 'boolean'],
        ]);

        // Prevent a category from being set as its own parent
        if (!empty($data['parent_id']) && (int) $data['parent_id'] === (int) $productCategory->id) {
            return response()->json([
                'success' => false,
                'message' => 'A category cannot be its own parent.',
            ], 422);
        }

        $payload = [
            'name'      => trim($data['name']),
            'parent_id' => $data['parent_id'] ?? null,
        ];

        if ($request->hasFile('image')) {
            $payload['image_url'] = $this->storeCategoryImage($request->file('image'));
        } elseif ($request->boolean('remove_image')) {
            $payload['image_url'] = null;
        } elseif (array_key_exists('image_url', $data)) {
            $payload['image_url'] = $data['image_url'];
        }

        $productCategory->update($payload);
        Cache::forget('nav_categories');

        return response()->json([
            'success' => true,
            'message' => 'Category updated.',
            'data'    => $productCategory->load('parent')
        ]);
    }

    public function destroy(ProductCategory $productCategory): JsonResponse
    {
        if ($productCategory->children()->exists() || $productCategory->products()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete category with active children or products.',
            ], 422);
        }

        $productCategory->delete();
        Cache::forget('nav_categories');
        return response()->json(['success' => true, 'message' => 'Category deleted.']);
    }
}
