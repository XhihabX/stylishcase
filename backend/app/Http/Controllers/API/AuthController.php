<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private AuthService $authService) {}

    /**
     * POST /api/v1/auth/admin/login
     */
    public function adminLogin(LoginRequest $request): JsonResponse
    {
        $result = $this->authService->adminLogin(
            email: $request->email,
            password: $request->password,
        );

        return response()->json([
            'success' => true,
            'message' => 'Login successful.',
            'data'    => [
                'token' => $result['token'],
                'user'  => new UserResource($result['user']),
            ],
        ]);
    }

    /**
     * POST /api/v1/auth/login  (Forwarded to CustomerAuthController for backward compatibility)
     */
    public function login(Request $request): JsonResponse
    {
        return app(CustomerAuthController::class)->login($request);
    }

    /**
     * POST /api/v1/auth/register  (Forwarded to CustomerAuthController for backward compatibility)
     */
    public function register(Request $request): JsonResponse
    {
        return app(CustomerAuthController::class)->register($request);
    }

    /**
     * POST /api/v1/auth/logout
     */
    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request->user());

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully.',
            'data'    => null,
        ]);
    }

    /**
     * GET /api/v1/auth/me
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('roles.permissions');

        return response()->json([
            'success' => true,
            'data'    => new UserResource($user),
        ]);
    }

    /**
     * POST /api/v1/admin/auth/change-password
     */
    public function changePassword(Request $request): JsonResponse
    {
        $request->validate([
            'current_password' => ['required', 'string'],
            'new_password'     => [
                'required',
                'string',
                \Illuminate\Validation\Rules\Password::min(8)->letters()->numbers(),
                'confirmed',
            ],
        ]);

        $user = $request->user();

        if (!\Illuminate\Support\Facades\Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'The current password provided is incorrect.',
                'errors'  => ['current_password' => ['The current password provided is incorrect.']]
            ], 422);
        }

        $user->update([
            'password' => \Illuminate\Support\Facades\Hash::make($request->new_password)
        ]);

        // Revoke all other active tokens so compromised sessions are immediately signed out
        $currentTokenId = $user->currentAccessToken()?->id;
        if ($currentTokenId) {
            $user->tokens()->where('id', '!=', $currentTokenId)->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Password changed successfully. Other active sessions have been signed out.'
        ]);
    }
}
