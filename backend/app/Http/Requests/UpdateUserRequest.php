<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $userId = $this->route('user')?->id;
        $roleRules = ['sometimes', 'required', 'string', Rule::exists('roles', 'name')->where('guard_name', 'web')];
        if (!$this->user()?->isSuperAdmin()) {
            $roleRules[] = Rule::notIn(['super_admin']);
        }

        return [
            'name'        => ['sometimes', 'required', 'string', 'max:255'],
            'email'       => ['sometimes', 'required', 'email', "unique:users,email,{$userId}", 'max:255'],
            'password'    => ['nullable', Password::min(8)->mixedCase()->numbers()->symbols()],
            'phone'       => ['nullable', 'string', 'max:30'],
            'role'        => $roleRules,
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ];
    }
}
