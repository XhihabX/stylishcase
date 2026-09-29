@extends('layouts.main')

@section('title', 'Your Cart | XSITE')

@section('content')
<style>
    body { background-color: #F8FAFC !important; font-family: 'Inter', sans-serif; }
    
    .cart-header { padding-bottom: 2rem; border-bottom: 1px solid #E2E8F0; margin-bottom: 2rem; }
    .cart-title { font-size: 32px; font-weight: 800; color: #0F1B4C; letter-spacing: -1px; margin: 0; }
    .cart-count-badge { background: #EEF2FF; color: #4F46E5; font-size: 14px; font-weight: 700; padding: 6px 14px; border-radius: 50rem; margin-left: 16px; }

    /* Premium Notification */
    .premium-alert { background: #fff; border-left: 4px solid #4F46E5; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); padding: 16px 24px; display: flex; align-items: center; gap: 16px; margin-bottom: 2rem; animation: slideDown 0.4s ease-out; }
    .premium-alert.success { border-left-color: #10B981; }
    .premium-alert.error { border-left-color: #EF4444; }
    @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }

    /* Cart Item */
    .cart-item { background: #fff; border-radius: 16px; padding: 24px; margin-bottom: 16px; border: 1px solid #E2E8F0; box-shadow: 0 4px 12px rgba(0,0,0,0.02); display: flex; gap: 24px; align-items: center; transition: 0.2s; }
    .cart-item:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.04); border-color: #cbd5e1; }
    
    @media (max-width: 768px) {
        .cart-item { flex-direction: column; align-items: flex-start; gap: 16px; }
        .item-actions { width: 100%; justify-content: space-between; }
    }
    
    .item-image { width: 100px; height: 100px; border-radius: 12px; background: #F8FAFC; display: flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 12px; border: 1px solid #f1f5f9; }
    .item-image img { max-width: 100%; max-height: 100%; object-fit: contain; }
    
    .item-details { flex-grow: 1; }
    .item-title { font-size: 18px; font-weight: 700; color: #0F1B4C; margin-bottom: 6px; text-decoration: none; display: block; }
    .item-title:hover { color: #4F46E5; }
    .item-vendor { font-size: 13px; color: #64748B; font-weight: 500; display: flex; align-items: center; gap: 6px; }
    
    .item-price { font-size: 20px; font-weight: 800; color: #0F1B4C; }
    .item-price-each { font-size: 12px; color: #94A3B8; font-weight: 500; }

    /* Qty Control */
    .qty-wrapper { display: flex; align-items: center; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 4px; }
    .qty-btn { width: 32px; height: 32px; border: none; background: #fff; border-radius: 6px; font-weight: bold; color: #0F1B4C; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.02); display: flex; align-items: center; justify-content: center; }
    .qty-btn:hover { background: #EEF2FF; color: #4F46E5; }
    .qty-input { width: 40px; border: none; background: transparent; text-align: center; font-weight: 700; color: #0F1B4C; font-size: 15px; }
    .qty-input:focus { outline: none; }
    
    /* Remove */
    .btn-remove { background: transparent; border: none; color: #94A3B8; width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; transition: 0.2s; flex-shrink: 0; }
    .btn-remove:hover { background: #FEF2F2; color: #EF4444; }

    /* Order Summary */
    .summary-card { background: #fff; border-radius: 16px; padding: 32px; border: 1px solid #E2E8F0; position: sticky; top: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
    .summary-title { font-size: 20px; font-weight: 800; color: #0F1B4C; margin-bottom: 24px; }
    
    .summary-row { display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 15px; }
    .summary-label { color: #64748B; font-weight: 500; }
    .summary-value { color: #0F1B4C; font-weight: 700; }
    
    .summary-total { display: flex; justify-content: space-between; align-items: center; margin-top: 24px; padding-top: 24px; border-top: 1px dashed #E2E8F0; }
    .total-label { font-size: 18px; font-weight: 800; color: #0F1B4C; }
    .total-value { font-size: 28px; font-weight: 800; color: #4F46E5; letter-spacing: -1px; }

    .btn-checkout { background: #0F1B4C; color: #fff; border: none; border-radius: 12px; padding: 18px; font-size: 16px; font-weight: 700; width: 100%; margin-top: 24px; transition: 0.3s; display: flex; justify-content: center; align-items: center; gap: 8px; text-decoration: none; }
    .btn-checkout:hover { background: #4F46E5; transform: translateY(-2px); box-shadow: 0 8px 20px rgba(79, 70, 229, 0.2); color: #fff; }

    /* Coupon */
    .coupon-box { display: flex; gap: 8px; margin-bottom: 24px; height: 50px; overflow: hidden; }
    .coupon-input { flex-grow: 1; min-width: 0; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 0 16px; font-size: 14px; font-weight: 600; text-transform: uppercase; color: #0F1B4C; height: 100%; }
    .coupon-input:focus { outline: none; border-color: #4F46E5; background: #fff; box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1); }
    .coupon-btn { flex-shrink: 0; background: #F1F5F9; border: 1px solid #E2E8F0; color: #0F1B4C; font-weight: 700; border-radius: 10px; padding: 0 20px; transition: 0.2s; height: 100%; display: flex; align-items: center; justify-content: center; white-space: nowrap; }
    .coupon-btn:hover:not(:disabled) { background: #0F1B4C; color: #fff; border-color: #0F1B4C; }
    
    .empty-cart-state { text-align: center; padding: 60px 20px; background: #fff; border-radius: 16px; border: 1px solid #E2E8F0; }
    .empty-cart-icon { width: 80px; height: 80px; background: #F1F5F9; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; color: #94A3B8; font-size: 32px; }
    
    /* Responsive Mobile Polish */
    @media (max-width: 767px) {
        .cart-header { padding-bottom: 1rem; margin-bottom: 1.5rem; }
        .cart-title { font-size: 26px; }
        
        .cart-item { padding: 16px; flex-direction: column; gap: 16px; }
        .cart-item-top { display: flex; gap: 16px; width: 100%; }
        .item-image { width: 80px; height: 80px; padding: 8px; }
        .item-title { font-size: 16px; line-height: 1.3; margin-bottom: 4px; }
        
        .item-actions { width: 100%; justify-content: space-between; padding-top: 12px; border-top: 1px solid #F1F5F9; gap: 12px !important; }
        .item-price { font-size: 18px; }
        
        .summary-card { padding: 24px 20px; }
        .coupon-box { height: 46px; }
        .coupon-input { font-size: 13px; }
        .coupon-btn { font-size: 14px; padding: 0 16px; }
    }
</style>

<div class="container py-5">
    
    <!-- Header -->
    <div class="cart-header d-flex align-items-center">
        <h1 class="cart-title">Your Cart</h1>
        <span class="cart-count-badge">{{ count($cart) }} Items</span>
    </div>
    
    <!-- Premium Notifications -->
    @if(request()->get('payment_cancelled'))
        <div class="premium-alert error" style="border-left-color: #F59E0B; background: #FEF3C7;">
            <div class="rounded-circle bg-warning bg-opacity-20 text-warning d-flex align-items-center justify-content-center" style="width: 40px; height: 40px; flex-shrink: 0;">
                <i class="fas fa-exclamation-triangle fs-5 text-warning"></i>
            </div>
            <div>
                <div class="fw-bold" style="color: #92400E; font-size: 15px;">Payment Cancelled</div>
                <div class="text-muted small" style="color: #78350F !important;">Your cart items are saved. You can complete your purchase whenever you are ready.</div>
            </div>
        </div>
    @endif
    @if(session('success'))
        <div class="premium-alert success">
            <div class="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center" style="width: 40px; height: 40px; flex-shrink: 0;">
                <i class="fas fa-check fs-5"></i>
            </div>
            <div class="fw-bold" style="color: #064E3B; font-size: 15px;">{{ session('success') }}</div>
        </div>
    @endif
    @if(session('error'))
        <div class="premium-alert error">
            <div class="rounded-circle bg-danger bg-opacity-10 text-danger d-flex align-items-center justify-content-center" style="width: 40px; height: 40px; flex-shrink: 0;">
                <i class="fas fa-exclamation fs-5"></i>
            </div>
            <div class="fw-bold" style="color: #7F1D1D; font-size: 15px;">{{ session('error') }}</div>
        </div>
    @endif

    <div class="row g-5">
        <!-- Left Side: Cart Items -->
        <div class="col-lg-7 col-xl-8">
            @forelse($cart as $key => $item)
                @php
                    $isDigital = ($item['delivery_type'] ?? '') === 'download';
                @endphp
                <div class="cart-item">
                    <!-- Top section (Image & Details) -->
                    <div class="cart-item-top">
                        <!-- Image -->
                        <div class="item-image">
                            @if(isset($item['image']) && $item['image'])
                                <img src="{{ xsite_asset($item['image']) }}" alt="{{ $item['title'] }}">
                            @else
                                <i class="fas fa-box fs-3 text-muted opacity-25"></i>
                            @endif
                        </div>
                        
                        <!-- Details -->
                        <div class="item-details">
                            <div class="d-flex align-items-center gap-2 mb-2">
                                @if($isDigital)
                                    <span class="badge bg-info bg-opacity-10 text-info fw-bold rounded-pill px-2 py-1" style="font-size: 10px; letter-spacing: 0.5px; text-transform: uppercase;"><i class="fas fa-cloud-download-alt me-1"></i> Digital</span>
                                @else
                                    <span class="badge bg-warning bg-opacity-10 text-warning fw-bold rounded-pill px-2 py-1" style="font-size: 10px; letter-spacing: 0.5px; text-transform: uppercase;"><i class="fas fa-key me-1"></i> Virtual</span>
                                @endif
                            </div>
                            <a href="{{ route('product.show', $item['product_id']) }}" class="item-title">{{ $item['title'] }}</a>
                            @if(isset($item['variant_name']) && $item['variant_name'] !== 'Default' && $item['variant_name'] !== '')
                                <div class="mt-1 mb-2">
                                    <span class="badge bg-indigo-subtle text-primary border border-indigo-subtle px-2 py-1 fw-bold" style="font-size: 11px; background: #EEF2FF; color: #4F46E5; border-radius: 6px;">
                                        <i class="fas fa-layer-group me-1"></i> Plan: {{ $item['variant_name'] }}
                                    </span>
                                </div>
                            @endif
                            <div class="item-vendor">
                                <i class="fas fa-store opacity-50"></i> {{ $item['brand_name'] }}
                            </div>
                        </div>
                    </div>
                    
                    <!-- Actions (Qty & Remove) -->
                    <div class="item-actions d-flex align-items-center gap-4">
                        <form action="{{ route('cart.update') }}" method="POST" class="m-0" id="update-form-{{ $key }}">
                            @csrf
                            <input type="hidden" name="cart_key" value="{{ $key }}">
                            <div class="qty-wrapper">
                                <button type="button" class="qty-btn" onclick="updateQty('{{ $key }}', -1)"><i class="fas fa-minus" style="font-size: 12px;"></i></button>
                                <input type="number" name="quantity" id="qty-input-{{ $key }}" value="{{ $item['quantity'] }}" min="1" class="qty-input" readonly>
                                <button type="button" class="qty-btn" onclick="updateQty('{{ $key }}', 1)"><i class="fas fa-plus" style="font-size: 12px;"></i></button>
                            </div>
                        </form>
                        
                        <div class="text-end" style="min-width: 80px;">
                            <div class="item-price">${{ number_format($item['price'] * $item['quantity'], 2) }}</div>
                            @if($item['quantity'] > 1)
                                <div class="item-price-each">${{ number_format($item['price'], 2) }} each</div>
                            @endif
                        </div>
                        
                        <form action="{{ route('cart.remove') }}" method="POST" class="m-0" onsubmit="return confirm('Remove this item from your cart?')">
                            @csrf
                            <input type="hidden" name="cart_key" value="{{ $key }}">
                            <button type="submit" class="btn-remove" title="Remove Item">
                                <i class="fas fa-trash-alt fs-5"></i>
                            </button>
                        </form>
                    </div>
                </div>
            @empty
                <div class="empty-cart-state">
                    <div class="empty-cart-icon"><i class="fas fa-shopping-bag"></i></div>
                    <h3 class="fw-bold mb-3" style="color: #0F1B4C;">Your cart is empty</h3>
                    <p class="text-muted mb-4 fs-5">Looks like you haven't added any products to your cart yet.</p>
                    <a href="/" class="btn-checkout d-inline-flex mx-auto shadow-none" style="width: auto; padding: 14px 40px;">Browse Products</a>
                </div>
            @endforelse
        </div>

        <!-- Right Side: Order Summary -->
        <div class="col-lg-5 col-xl-4">
            <div class="summary-card">
                <h2 class="summary-title">Order Summary</h2>
                
                @if(!empty($cart))
                    <!-- Coupon Box -->
                    <form action="{{ route('cart.apply-coupon') }}" method="POST" class="m-0">
                        @csrf
                        <div class="coupon-box">
                            <input type="text" name="coupon_code" class="coupon-input" placeholder="Promo code" value="{{ session('applied_coupon_code') }}" {{ session()->has('applied_coupon_code') ? 'disabled' : '' }}>
                            @if(session()->has('applied_coupon_code'))
                                <button type="button" class="coupon-btn text-danger bg-danger bg-opacity-10 border-danger border-opacity-25" onclick="document.getElementById('remove-coupon-form').submit()">Remove</button>
                            @else
                                <button type="submit" class="coupon-btn">Apply</button>
                            @endif
                        </div>
                    </form>
                    @if(session()->has('applied_coupon_code'))
                        <form id="remove-coupon-form" action="{{ route('cart.remove-coupon') }}" method="POST" class="d-none">
                            @csrf
                        </form>
                        @if(isset($appliedCoupon))
                            <div class="text-success fw-bold mb-4" style="font-size: 13px;"><i class="fas fa-check-circle me-1"></i> Promo code <strong>{{ $appliedCoupon->code }}</strong> applied</div>
                        @else
                            <div class="text-warning fw-bold mb-4" style="font-size: 13px;"><i class="fas fa-exclamation-triangle me-1"></i> Code no longer valid for this cart.</div>
                        @endif
                    @endif
                @endif

                <div class="summary-row">
                    <span class="summary-label">Subtotal ({{ count($cart) }} items)</span>
                    <span class="summary-value">${{ number_format($total, 2) }}</span>
                </div>
                
                @if(isset($discount) && $discount > 0)
                <div class="summary-row">
                    <span class="summary-label text-success">Discount</span>
                    <span class="summary-value text-success">-${{ number_format($discount, 2) }}</span>
                </div>
                @endif

                <div class="summary-row">
                    <span class="summary-label">Platform Fee</span>
                    <span class="summary-value text-success">Free</span>
                </div>
                
                <div class="summary-total">
                    <span class="total-label">Total</span>
                    <span class="total-value">${{ number_format($finalTotal ?? $total, 2) }}</span>
                </div>

                @if(!empty($cart))
                    <a href="{{ route('checkout.show') }}" class="btn-checkout">
                        Proceed to Checkout <i class="fas fa-arrow-right ms-2 fs-6"></i>
                    </a>
                    @guest
                        <div class="text-center mt-2" style="font-size: 12px; color: #64748B;">
                            <i class="fas fa-info-circle me-1 text-primary"></i> You will be asked to sign in or create an account to complete checkout.
                        </div>
                    @endguest
                @endif
                
                <div class="text-center mt-4 pt-4">
                    <div class="d-inline-flex align-items-center gap-2 text-muted" style="font-size: 12px; font-weight: 600;">
                        <i class="fas fa-lock text-success"></i> Secure 256-bit SSL Checkout
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
    function updateQty(key, delta) {
        const input = document.getElementById('qty-input-' + key);
        const newVal = parseInt(input.value) + delta;
        if(newVal >= 1) {
            input.value = newVal;
            document.getElementById('update-form-' + key).submit();
        }
    }
</script>
@endsection
