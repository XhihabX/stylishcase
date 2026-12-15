<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route is protected by permission middleware
    }

    public function rules(): array
    {
        $roleRules = ['required', 'string', Rule::exists('roles', 'name')->where('guard_name', 'web')];
        if (!$this->user()?->isSuperAdmin()) {
            $roleRules[] = Rule::notIn(['super_admin']);
        }

        return [
            'name'        => ['required', 'string', 'max:255'],
            'email'       => ['required', 'email', Rule::unique('users', 'email')->whereNull('deleted_at'), 'max:255'],
            'password'    => ['required', 'string', 'min:8'],
            'phone'       => ['nullable', 'string', 'max:30'],
            'role'        => $roleRules,
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ];
    }
}
