<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductImageController extends Controller
{
    public function store(Request $request, Product $product): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'file', 'mimes:jpeg,png,jpg,webp,heic,avif', 'max:10240'],
            'is_primary' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer'],
        ], [
            'image.uploaded' => 'The image failed to upload. The file may exceed your server upload limit or be corrupted. Please compress or select another photo.',
            'image.max' => 'The product image must be 10MB or less.',
            'image.mimes' => 'The product image must be a valid image file (JPEG, PNG, WEBP, AVIF, HEIC).',
        ]);

        $file = $request->file('image');
        
        // Store in storage/app/public/products
        $path = $this->storeFileSafely($file, 'products', 'public');

        // If this is set as primary, unmark others
        $isPrimary = $request->boolean('is_primary', false);
        if ($isPrimary) {
            $product->images()->update(['is_primary' => false]);
        }

        // If no images exist yet, make it primary automatically
        if ($product->images()->count() === 0) {
            $isPrimary = true;
        }

        $productImage = $product->images()->create([
            'url'        => $path,
            'is_primary' => $isPrimary,
            'sort_order' => $request->sort_order ?? 0,
        ]);


        return response()->json([
            'success' => true,
            'message' => 'Image uploaded successfully.',
            'data'    => $productImage,
        ], 201);
    }

    public function destroy(Product $product, ProductImage $image): JsonResponse
    {
        // Ensure image belongs to product
        if ($image->product_id !== $product->id) {
            return response()->json(['success' => false, 'message' => 'Image not found.'], 404);
        }

        // Remove from storage (extract path from url) + clean up mirrored public copies
        $path = ltrim((string) preg_replace('/^.*\/storage\//', '', $image->url), '/');
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
        if ($path) {
            foreach ([public_path('storage/' . $path), base_path('../public_html/storage/' . $path)] as $mirrorFile) {
                if (is_file($mirrorFile)) {
                    @unlink($mirrorFile);
                }
            }
        }

        $image->delete();

        // If we deleted the primary, make the first remaining one primary
        if ($image->is_primary) {
            $nextImage = $product->images()->orderBy('sort_order')->orderBy('id')->first();
            if ($nextImage) {
                $nextImage->update(['is_primary' => true]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Image deleted successfully.',
        ]);
    }

    public function setPrimary(Product $product, ProductImage $image): JsonResponse
    {
        if ($image->product_id !== $product->id) {
            return response()->json(['success' => false, 'message' => 'Image not found.'], 404);
        }

        $product->images()->update(['is_primary' => false]);
        $image->update(['is_primary' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Primary cover image updated.',
            'data'    => $product->images()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function reorder(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'image_ids'   => ['required', 'array', 'min:1'],
            'image_ids.*' => ['integer'],
        ]);

        foreach (array_values($data['image_ids']) as $index => $imageId) {
            $product->images()->where('id', $imageId)->update(['sort_order' => $index]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Image order updated.',
            'data'    => $product->images()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    private function storeFileSafely($file, string $folder = 'products', string $disk = 'public'): string
    {
        $guessedExt = strtolower((string) ($file->extension() ?: $file->guessExtension() ?: 'jpg'));
        $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'heic'];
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
            throw new \RuntimeException("Failed to persist uploaded image file to storage.");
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
                        \Illuminate\Support\Facades\Log::warning("Failed to mirror uploaded image {$relativePath} to {$mDir}");
                    }
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Mirror exception for {$relativePath}: " . $e->getMessage());
            }
        }

        return $relativePath;
    }
}
