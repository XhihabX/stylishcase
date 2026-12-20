<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerAuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', \Illuminate\Validation\Rules\Password::min(8)->mixedCase()->numbers()->symbols()],
            'phone'    => ['nullable', 'string', 'max:20'],
        ]);

        $user = \App\Models\User::create([
            'name'     => $data['name'],
            'email'    => strtolower(trim($data['email'])),
            'password' => \Illuminate\Support\Facades\Hash::make($data['password']),
            'phone'    => $data['phone'] ?? null,
            'status'   => 'active',
        ]);

        $customer = Customer::create([
            'user_id' => $user->id,
            'name'    => $user->name,
            'email'   => $user->email,
            'phone'   => $user->phone,
        ]);

        $token = $user->createToken('storefront', ['storefront'])->plainTextToken;

        return response()->json([
            'success' => true,
            'data'    => ['user' => $user, 'customer' => $customer],
            'token'   => $token,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email'    => 'required|string|email',
            'password' => 'required|string',
        ]);

        $email = strtolower(trim($request->email));
        $user = \App\Models\User::where('email', $email)->first();

        if ($user && $user->locked_until && now()->lessThan($user->locked_until)) {
            return response()->json([
                'success' => false,
                'message' => 'Account temporarily locked due to too many failed attempts. Please try again later.',
            ], 429);
        }

        if (!$user || !\Illuminate\Support\Facades\Hash::check($request->password, $user->password)) {
            if ($user) {
                $attempts = (int) ($user->failed_login_attempts ?? 0) + 1;
                $updates = ['failed_login_attempts' => $attempts];
                if ($attempts >= 5) {
                    $updates['locked_until'] = now()->addMinutes(15);
                    $updates['failed_login_attempts'] = 0;
                }
                $user->update($updates);
            }

            activity('auth')
                ->withProperties(['email' => $email, 'ip' => $request->ip()])
                ->log('Failed customer login attempt');

            return response()->json(['success' => false, 'message' => 'Invalid credentials.'], 401);
        }

        if (($user->failed_login_attempts ?? 0) > 0 || $user->locked_until) {
            $user->update(['failed_login_attempts' => 0, 'locked_until' => null]);
        }

        if (($user->status ?? 'active') !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'This account is inactive. Please contact support.',
            ], 403);
        }

        $customer = Customer::where('user_id', $user->id)->first();
        if ($customer && $customer->is_blocked) {
            return response()->json([
                'success' => false,
                'message' => 'Your customer account has been restricted. Please contact support.',
            ], 403);
        }

        if (!$customer) {
            $customer = Customer::create([
                'user_id' => $user->id,
                'name'    => $user->name,
                'email'   => $user->email,
                'phone'   => $user->phone,
            ]);
        }

        $token = $user->createToken('storefront', ['storefront'])->plainTextToken;

        return response()->json([
            'success' => true,
            'data'    => ['user' => $user, 'customer' => $customer],
            'token'   => $token,
        ]);
    }

    public function orders(Request $request): JsonResponse
    {
        $user = auth()->user();
        $customer = Customer::where('user_id', $user->id)->first();

        if (!$customer) {
            return response()->json([
                'success' => true,
                'data'    => [],
            ]);
        }

        $orders = \App\Models\Order::with([
                'items.variant:id,product_id,sku,size,color,attributes,image_url,price,discount_price',
                'items.variant.product:id,name,slug',
                'items.variant.product.images:id,product_id,url,is_primary',
                'statusHistory',
                'shipment:id,order_id,courier,tracking_number,status,delivered_at',
            ])
            ->where('customer_id', $customer->id)
            ->latest()
            ->get()
            ->map(function ($order) {
                $order->makeHidden(['admin_notes']);
                $order->items->each(function ($item) {
                    $item->makeHidden(['cost_at_sale', 'cost_price_snapshot', 'cost_price']);
                    if ($item->variant) {
                        $item->variant->makeHidden(['cost_price']);
                    }
                    if ($item->variant?->product) {
                        $item->variant->product->makeHidden(['cost_price']);
                    }
                });
                return $order;
            });

        return response()->json([
            'success' => true,
            'data'    => $orders,
        ]);
    }

    /**
     * PUT /api/v1/storefront/customer/profile
     * Allow logged-in customer to update their own name and phone number.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = auth()->user();
        $data = $request->validate([
            'name'  => ['required', 'string', 'min:2', 'max:255'],
            'phone' => ['nullable', 'string', 'max:25'],
        ]);

        $user->update([
            'name'  => trim($data['name']),
            'phone' => isset($data['phone']) && trim($data['phone']) !== '' ? trim($data['phone']) : null,
        ]);

        $customer = Customer::where('user_id', $user->id)->first();
        if ($customer) {
            $customer->update([
                'name'  => $user->name,
                'phone' => $user->phone,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully.',
            'data'    => [
                'user'     => $user->fresh(),
                'customer' => $customer ? $customer->fresh() : null,
            ],
        ]);
    }

    /**
     * POST /api/v1/storefront/forgot-password
     * Generate a secure 60-minute password reset token and email a reset link.
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
        ]);

        $email = strtolower(trim($data['email']));
        $user = \App\Models\User::where('email', $email)->first();

        // Always return generic success to prevent email enumeration
        if ($user && ($user->status ?? 'active') === 'active') {
            $plainToken = \Illuminate\Support\Str::random(64);
            \Illuminate\Support\Facades\DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $email],
                [
                    'token'      => \Illuminate\Support\Facades\Hash::make($plainToken),
                    'created_at' => now(),
                ]
            );

            $frontendBase = rtrim((string) config('app.frontend_url', config('app.url', 'https://stylishcasebd.com')), '/');
            $resetUrl = "{$frontendBase}/reset-password?token=" . urlencode($plainToken) . "&email=" . urlencode($email);

            try {
                \Illuminate\Support\Facades\Mail::raw(
                    "Hello {$user->name},\n\nWe received a request to reset your Stylish Case BD account password.\n\nReset your password here (valid for 60 minutes):\n{$resetUrl}\n\nIf you did not request this, you can safely ignore this email.",
                    function ($message) use ($email) {
                        $message->to($email)->subject('Reset Your Stylish Case BD Password');
                    }
                );
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Password reset email failed for {$email}: " . $e->getMessage());
            }

            activity('auth')
                ->withProperties(['email' => $email, 'ip' => $request->ip()])
                ->log('Customer password reset requested');
        }

        return response()->json([
            'success' => true,
            'message' => 'If an account matches that email address, we have sent a password reset link.',
        ]);
    }

    /**
     * POST /api/v1/storefront/reset-password
     * Verify reset token (60-minute TTL), update password, and revoke old tokens.
     */
    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'                 => ['required', 'string', 'email', 'max:255'],
            'token'                 => ['required', 'string', 'min:20'],
            'password'              => ['required', 'confirmed', \Illuminate\Validation\Rules\Password::min(8)->mixedCase()->numbers()->symbols()],
        ]);

        $email = strtolower(trim($data['email']));
        $record = \Illuminate\Support\Facades\DB::table('password_reset_tokens')->where('email', $email)->first();

        if (!$record || !\Illuminate\Support\Facades\Hash::check($data['token'], $record->token)) {
            return response()->json([
                'success' => false,
                'message' => 'This password reset link is invalid or has already been used.',
            ], 422);
        }

        $createdAt = \Carbon\Carbon::parse($record->created_at);
        if ($createdAt->addMinutes(60)->isPast()) {
            \Illuminate\Support\Facades\DB::table('password_reset_tokens')->where('email', $email)->delete();
            return response()->json([
                'success' => false,
                'message' => 'This password reset link has expired. Please request a new one.',
            ], 422);
        }

        $user = \App\Models\User::where('email', $email)->first();
        if (!$user || ($user->status ?? 'active') !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Unable to reset password for this account.',
            ], 403);
        }

        $user->update([
            'password'              => \Illuminate\Support\Facades\Hash::make($data['password']),
            'failed_login_attempts' => 0,
            'locked_until'          => null,
        ]);

        // Revoke all old tokens for safety and delete used reset token
        $user->tokens()->delete();
        \Illuminate\Support\Facades\DB::table('password_reset_tokens')->where('email', $email)->delete();

        activity('auth')
            ->causedBy($user)
            ->log('Customer password reset completed');

        return response()->json([
            'success' => true,
            'message' => 'Your password has been reset successfully. You can now sign in.',
        ]);
    }
}
