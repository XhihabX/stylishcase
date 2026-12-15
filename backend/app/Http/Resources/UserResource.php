<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // Ensure roles are always loaded so isSuperAdmin() works
        if (!$this->relationLoaded('roles')) {
            $this->resource->loadMissing('roles');
        }

        $isSuperAdmin = $this->isSuperAdmin();

        return [
            'id'             => $this->id,
            'name'           => $this->name,
            'email'          => $this->email,
            'phone'          => $this->phone,
            'avatar'         => $this->avatar,
            'status'         => $this->status,
            'last_login_at'  => $this->last_login_at?->toISOString(),
            'created_at'     => $this->created_at?->toISOString() ?? now()->toISOString(),
            'is_super_admin' => $isSuperAdmin,
            'roles'          => $this->roles->map(fn($role) => [
                'id'   => $role->id,
                'name' => $role->name,
            ]),
            // Super admin gets wildcard '*' so frontend hasPermission() always returns true
            'permissions'    => $isSuperAdmin
                ? ['*']
                : $this->getAllPermissions()->pluck('name')->values()->all(),
        ];
    }
}
