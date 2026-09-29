<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductVariantController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id'   => ['required', 'exists:products,id'],
            'sku'          => ['required', 'string', 'max:255', 'unique:product_variants,sku'],
            'barcode'      => ['nullable', 'string', 'max:255', 'unique:product_variants,barcode'],
            'size'           => ['nullable', 'string', 'max:50'],
            'color'          => ['nullable', 'string', 'max:50'],
            'price'          => ['nullable', 'numeric', 'min:0'],
            'discount_price' => ['nullable', 'numeric', 'min:0'],
            'cost_price'     => ['nullable', 'numeric', 'min:0'],
            'weight_grams'   => ['nullable', 'numeric', 'min:0'],
            'is_active'      => ['boolean'],
        ]);

        if (empty($data['price'])) {
            $product = \App\Models\Product::find($data['product_id']);
            if ($product && $product->base_price) {
                $data['price'] = $product->base_price;
            }
        }

        if (array_key_exists('barcode', $data)) {
            $data['barcode'] = (!empty($data['barcode']) && trim((string)$data['barcode']) !== '') 
                ? trim((string)$data['barcode']) 
                : null;
        }

        $variant = ProductVariant::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Variant created.',
            'data'    => $variant,
        ], 201);
    }

    public function update(Request $request, ProductVariant $productVariant): JsonResponse
    {
        $data = $request->validate([
            'sku'          => ['sometimes', 'required', 'string', 'max:255', 'unique:product_variants,sku,'.$productVariant->id],
            'barcode'      => ['nullable', 'string', 'max:255', 'unique:product_variants,barcode,'.$productVariant->id],
            'size'           => ['nullable', 'string', 'max:50'],
            'color'          => ['nullable', 'string', 'max:50'],
            'price'          => ['nullable', 'numeric', 'min:0'],
            'discount_price' => ['nullable', 'numeric', 'min:0'],
            'cost_price'     => ['nullable', 'numeric', 'min:0'],
            'weight_grams'   => ['nullable', 'numeric', 'min:0'],
            'is_active'      => ['boolean'],
        ]);

        if (array_key_exists('price', $data) && ($data['price'] === null || $data['price'] === '')) {
            $product = $productVariant->product;
            if ($product && $product->base_price) {
                $data['price'] = $product->base_price;
            }
        }

        if (array_key_exists('barcode', $data)) {
            $data['barcode'] = (!empty($data['barcode']) && trim((string)$data['barcode']) !== '') 
                ? trim((string)$data['barcode']) 
                : null;
        }

        $productVariant->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Variant updated.',
            'data'    => $productVariant,
        ]);
    }
}
