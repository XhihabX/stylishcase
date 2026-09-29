<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMaterialRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('material')?->id;

        return [
            'sku'             => ['sometimes', 'nullable', 'string', 'max:100', "unique:materials,sku,{$id}"],
            'name'            => ['sometimes', 'required', 'string', 'max:255'],
            'category_id'     => ['nullable', 'exists:material_categories,id'],
            'unit_of_measure' => ['sometimes', 'required', 'string', 'max:50'],
            'reorder_level'   => ['nullable', 'numeric', 'min:0'],
            'standard_cost'   => ['nullable', 'numeric', 'min:0'],
            'notes'           => ['nullable', 'string'],
            'is_active'       => ['sometimes', 'boolean'],
        ];
    }
}
