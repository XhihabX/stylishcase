<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateMaterialRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'sku'             => ['nullable', 'string', 'max:100', 'unique:materials,sku'],
            'name'            => ['required', 'string', 'max:255'],
            'category_id'     => ['nullable', 'exists:material_categories,id'],
            'unit_of_measure' => ['required', 'string', 'max:50'],
            'reorder_level'   => ['nullable', 'numeric', 'min:0'],
            'standard_cost'   => ['nullable', 'numeric', 'min:0'],
            'notes'           => ['nullable', 'string'],
        ];
    }
}
