<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateWastageRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'material_id' => ['required', 'exists:materials,id'],
            'location_id' => ['required', 'exists:locations,id'],
            'quantity'    => ['required', 'numeric', 'min:0.001'],
            'reason'      => ['required', 'string', 'min:5', 'max:500'],
            'occurred_at' => ['nullable', 'date', 'before_or_equal:now'],
        ];
    }
}
