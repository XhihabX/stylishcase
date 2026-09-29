<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $roleId = $this->route('role')?->id;

        return [
            'name'          => ['sometimes', 'required', 'string', 'max:100', "unique:roles,name,{$roleId}"],
            'permissions'   => ['sometimes', 'required', 'array', 'min:1'],
            'permissions.*' => ['string'],
        ];
    }
}
