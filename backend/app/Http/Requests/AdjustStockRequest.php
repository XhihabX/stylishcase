<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AdjustStockRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'location_id' => ['required', 'exists:locations,id'],
            'adjustment'  => ['required', 'numeric', 'not_in:0'], // positive = add, negative = remove
            'reason'      => ['required', 'string', 'min:5', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'adjustment.not_in'  => 'Adjustment cannot be zero.',
            'reason.min'         => 'Please provide a meaningful reason (at least 5 characters).',
        ];
    }
}
