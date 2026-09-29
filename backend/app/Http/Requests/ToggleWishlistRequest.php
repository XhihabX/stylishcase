<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ToggleWishlistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'product_id' => ['required_without:product_variant_id', 'nullable', 'integer', 'exists:products,id'],
            'product_variant_id' => ['required_without:product_id', 'nullable', 'integer', 'exists:product_variants,id'],
        ];
    }
}
