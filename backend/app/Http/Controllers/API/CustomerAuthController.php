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
            'email'    => $data['email'],
            'password' => \Illuminate\Support\Facades\Hash::make($data['password']),
            'phone'    => $data['phone'] ?? null,
        ]);

        $customer = Customer::create([
            'user_id' => $user->id,
            'name'    => $user->name,
            'email'   => $user->email,
            'phone'   => $user->phone,
        ]);

        $token = $user->createToken('storefront')->plainTextToken;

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

        $user = \App\Models\User::where('email', $request->email)->first();

        if (!$user || !\Illuminate\Support\Facades\Hash::check($request->password, $user->password)) {
            activity('auth')
                ->withProperties(['email' => $request->email, 'ip' => $request->ip()])
                ->log('Failed customer login attempt');

            return response()->json(['success' => false, 'message' => 'Invalid credentials.'], 401);
        }

        $customer = Customer::where('user_id', $user->id)->first();
        if (!$customer) {
            $customer = Customer::create([
                'user_id' => $user->id,
                'name'    => $user->name,
                'email'   => $user->email,
            ]);
        }

        $token = $user->createToken('storefront')->plainTextToken;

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
        $customerId = $customer?->id;

        $orders = \App\Models\Order::with(['items.variant.product', 'statusHistory', 'shipment'])
            ->where(function($q) use ($customerId, $user) {
                if ($customerId) {
                    $q->where('customer_id', $customerId);
                }
                $q->orWhere('guest_email', $user->email);
            })
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data'    => $orders,
        ]);
    }
}
