<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ProductCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class ProductCategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = ProductCategory::with('parent', 'children')->orderBy('name')->get();
        return response()->json(['success' => true, 'data' => $categories]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'      => ['required', 'string', 'max:255', 'unique:product_categories,name'],
            'parent_id' => ['nullable', 'exists:product_categories,id'],
        ]);

        $cat = ProductCategory::create($data);
        Cache::forget('nav_categories');

        return response()->json([
            'success' => true,
            'message' => 'Category created.',
            'data'    => $cat->load('parent')
        ], 201);
    }

    public function update(Request $request, ProductCategory $productCategory): JsonResponse
    {
        $data = $request->validate([
            'name'      => ['required', 'string', 'max:255', 'unique:product_categories,name,'.$productCategory->id],
            'parent_id' => ['nullable', 'exists:product_categories,id'],
        ]);

        $productCategory->update($data);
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
