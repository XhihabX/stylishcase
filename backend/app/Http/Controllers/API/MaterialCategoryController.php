<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\MaterialCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MaterialCategoryController extends Controller
{
    /**
     * GET /api/v1/material-categories
     * Returns a flat list with parent info for the tree UI.
     */
    public function index(): JsonResponse
    {
        $categories = MaterialCategory::with('parent', 'children')
            ->orderBy('name')
            ->get()
            ->map(fn($c) => [
                'id'         => $c->id,
                'name'       => $c->name,
                'parent_id'  => $c->parent_id,
                'parent'     => $c->parent ? ['id' => $c->parent->id, 'name' => $c->parent->name] : null,
                'children_count' => $c->children->count(),
            ]);

        return response()->json(['success' => true, 'data' => $categories]);
    }

    /**
     * POST /api/v1/material-categories
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'      => ['required', 'string', 'max:255', 'unique:material_categories,name'],
            'parent_id' => ['nullable', 'exists:material_categories,id'],
        ]);

        $category = MaterialCategory::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Category created.',
            'data'    => $category,
        ], 201);
    }

    /**
     * PUT /api/v1/material-categories/{category}
     */
    public function update(Request $request, MaterialCategory $category): JsonResponse
    {
        $data = $request->validate([
            'name'      => ['sometimes', 'required', 'string', 'max:255', "unique:material_categories,name,{$category->id}"],
            'parent_id' => ['nullable', 'exists:material_categories,id'],
        ]);

        // Prevent self-referential loops
        if (isset($data['parent_id']) && $data['parent_id'] === $category->id) {
            return response()->json([
                'success' => false,
                'message' => 'A category cannot be its own parent.',
            ], 422);
        }

        $category->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Category updated.',
            'data'    => $category->fresh()->load('parent'),
        ]);
    }

    /**
     * DELETE /api/v1/material-categories/{category}
     */
    public function destroy(MaterialCategory $category): JsonResponse
    {
        if ($category->materials()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete a category that has materials. Reassign the materials first.',
            ], 409);
        }

        // Move children to parent
        $category->children()->update(['parent_id' => $category->parent_id]);
        $category->delete();

        return response()->json([
            'success' => true,
            'message' => 'Category deleted.',
            'data'    => null,
        ]);
    }
}
