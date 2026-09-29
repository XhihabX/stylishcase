@extends('layouts.main')
@section('title', 'Order Confirmed — #' . $order->order_number)

@section('content')
<div class="success-page-wrapper">
  <div class="success-container">

    {{-- Success Hero --}}
    <div class="success-hero">
      <div class="success-checkmark">
        <svg width="40" height="40" viewBox="0 0 24 24"
             fill="none" stroke="white" stroke-width="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
      <h1 class="success-title">Payment Successful!</h1>
      <p class="success-subtitle">
        Your order has been confirmed and your product
        is ready in your account.
      </p>
    </div>

    {{-- Order Reference --}}
    <div class="success-card">
      <div class="success-order-ref">
        <span class="success-order-label">Order Number</span>
        <span class="success-order-number">
          #{{ $order->order_number }}
        </span>
      </div>
      <div class="success-order-meta">
        <span>{{ $order->created_at->format('d M Y, h:i A') }}</span>
        <span class="success-meta-dot">·</span>
        <span>${{ number_format($order->total_amount, 2) }} USD</span>
        <span class="success-meta-dot">·</span>
        <span class="success-status-badge">
          ✓ {{ ucfirst($order->status) }}
        </span>
      </div>
    </div>

    {{-- Flash Notifications --}}
    @if(session('success'))
      <div class="alert alert-success rounded-3 mb-3 p-3 d-flex align-items-center gap-2" style="background:#ECFDF5; border:1px solid #A7F3D0; color:#065F46;">
        <i class="fas fa-check-circle fs-5"></i>
        <span>{{ session('success') }}</span>
      </div>
    @endif

    {{-- Purchased Items --}}
    <div class="success-card">
      <div class="success-card-title">What You Purchased</div>
      @foreach($order->orderItems as $item)
        @php
          $prodFields = $item->product ? (is_string($item->product->custom_checkout_fields) ? json_decode($item->product->custom_checkout_fields, true) : $item->product->custom_checkout_fields) : null;
          $checkoutData = is_string($item->checkout_data) ? json_decode($item->checkout_data, true) : $item->checkout_data;
          $hasRequirements = is_array($prodFields) && count($prodFields) > 0;
        @endphp
        <div class="success-item-block py-3 {{ !$loop->last ? 'border-bottom' : '' }}">
          <div class="success-item-row" style="border-bottom:none; padding:0;">
            {{-- Product Thumbnail --}}
            <div class="success-item-thumb">
              @if($item->product && $item->product->images->isNotEmpty())
                <img src="{{ asset('storage/' . $item->product->images->first()->path) }}"
                     alt="{{ $item->product->title }}">
              @else
                <div class="success-thumb-placeholder">📦</div>
              @endif
            </div>
            {{-- Product Info --}}
            <div class="success-item-info">
              <div class="success-item-name">
                {{ $item->product->title ?? 'Digital Product' }}
              </div>
              @if($item->variant)
                <div class="success-item-variant">
                  {{ $item->variant->name }}
                </div>
              @endif
              {{-- Delivery type indicator --}}
              @php
                $method = $item->variant->delivery_config['method']
                       ?? $item->product->delivery_method
                       ?? 'digital';
              @endphp
              <div class="success-delivery-type">
                @switch($method)
                  @case('license_key')
                    🔑 License Key — delivered to your portal
                    @break
                  @case('account_credentials')
                    🔐 Account Access — available now
                    @break
                  @case('download')
                    📁 File Download — ready to download
                    @break
                  @case('access_link')
                    🔗 Access Link — available now
                    @break
                  @case('manual')
                    ✋ Manual Delivery — vendor will fulfill shortly
                    @break
                  @default
                    ⚡ Digital Delivery
                @endswitch
              </div>
            </div>
            {{-- Price --}}
            <div class="success-item-price">
              ${{ number_format($item->price ?? $item->unit_price ?? 0, 2) }}
            </div>
          </div>

          {{-- Item Setup Requirements Workstation --}}
          @if($hasRequirements)
            <div class="mt-3 pt-2 border-top">
              @if(!empty($checkoutData) && is_array($checkoutData))
                <div class="p-2.5 rounded-3 d-flex align-items-center justify-content-between flex-wrap gap-2" style="background:#F0FDF4; border:1px solid #DCFCE7;">
                  <div class="d-flex align-items-center gap-2 flex-wrap" style="font-size:12px;">
                    <span class="text-success fw-bold"><i class="fas fa-check-circle me-1"></i> Setup Details Provided:</span>
                    @foreach($checkoutData as $k => $v)
                      <span class="badge bg-white text-dark border font-monospace" style="font-size:11px;">
                        {{ ucwords(str_replace('_', ' ', $k)) }}: {{ $v }}
                      </span>
                    @endforeach
                  </div>
                  <button class="btn btn-sm btn-link text-primary p-0 text-decoration-none fw-semibold" type="button" data-bs-toggle="collapse" data-bs-target="#editReq_{{ $item->id }}" style="font-size:12px;">
                    <i class="fas fa-pen me-1"></i>Edit
                  </button>
                </div>
              @else
                <div class="alert alert-warning mb-0 p-2.5 rounded-3 d-flex align-items-center justify-content-between flex-wrap gap-2" style="background:#FFFBEB; border:1px solid #FDE68A; color:#92400E; font-size:12px;">
                  <div>
                    <i class="fas fa-exclamation-triangle me-1 text-warning"></i>
                    <strong>Action Required:</strong> Provide setup details so the merchant can configure and deliver this item.
                  </div>
                  <button class="btn btn-sm btn-warning fw-bold px-3 py-1 text-dark" type="button" data-bs-toggle="collapse" data-bs-target="#editReq_{{ $item->id }}" style="font-size:11.5px; border-radius:6px;">
                    Submit Setup Details
                  </button>
                </div>
              @endif

              <div class="collapse mt-2" id="editReq_{{ $item->id }}">
                <form action="{{ route('customer.orders.requirements.save', ['orderNumber' => $order->order_number, 'itemId' => $item->id]) }}" method="POST" class="p-3 bg-light rounded-3 border">
                  @csrf
                  <div class="fw-bold mb-2 text-dark" style="font-size:12.5px;">Setup Details for {{ $item->product->title ?? 'Item' }}:</div>
                  <div class="row g-2">
                    @foreach($prodFields as $f)
                      @php $slug = Str::slug($f['label'], '_'); @endphp
                      <div class="col-12">
                        <label class="form-label mb-1 text-secondary" style="font-size:11.5px; font-weight:600;">
                          {{ $f['label'] }} {!! isset($f['required']) && $f['required'] ? '<span class="text-danger">*</span>' : '' !!}
                        </label>
                        <input type="{{ $f['type'] == 'number' ? 'number' : ($f['type'] == 'email' ? 'email' : 'text') }}"
                               name="requirements[{{ $slug }}]"
                               class="form-control form-control-sm"
                               value="{{ $checkoutData[$slug] ?? '' }}"
                               placeholder="{{ $f['label'] }}"
                               {{ isset($f['required']) && $f['required'] ? 'required' : '' }}
                               style="font-size:12.5px; border-radius:6px;">
                      </div>
                    @endforeach
                    <div class="col-12 mt-2">
                      <button type="submit" class="btn btn-sm btn-primary fw-bold px-3 py-1.5" style="font-size:12px; background:#4F46E5; border:none; border-radius:6px;">
                        Save &amp; Notify Merchant
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          @endif
        </div>
      @endforeach
    </div>

    {{-- Delivery Status --}}
    @php
      $hasManual = $order->orderItems->contains(function($item) {
        $method = $item->variant->delivery_config['method']
               ?? $item->product->delivery_method ?? '';
        return $method === 'manual';
      });
    @endphp

    @if($hasManual)
      <div class="success-alert success-alert-warning">
        <span>✋</span>
        <div>
          <strong>Manual Delivery Pending</strong>
          <p>
            One or more items require vendor fulfillment.
            The vendor has been notified and will deliver
            within the specified timeframe.
            You will receive an email when ready.
          </p>
        </div>
      </div>
    @else
      <div class="success-alert success-alert-success">
        <span>⚡</span>
        <div>
          <strong>Instant Delivery Complete</strong>
          <p>
            Your product is ready. Click below to access
            it in your account portal right now.
          </p>
        </div>
      </div>
    @endif

    {{-- Primary CTA --}}
    <a href="{{ route('customer.portal.orders.detail', $order->order_number) }}"
       class="success-cta-btn">
      Access My Purchase →
    </a>

    {{-- Secondary Actions --}}
    <div class="success-secondary-actions">
      <a href="{{ route('customer.portal.orders') }}"
         class="success-secondary-link">
        View All Orders
      </a>
      <span class="success-meta-dot">·</span>
      <a href="{{ route('home') }}"
         class="success-secondary-link">
        Continue Shopping
      </a>
    </div>

    {{-- Reassurance --}}
    <div class="success-reassurance">
      <div class="success-reassurance-item">
        <span>🔒</span>
        <span>Secure payment via Stripe</span>
      </div>
      <div class="success-reassurance-item">
        <span>📧</span>
        <span>Confirmation email sent</span>
      </div>
      <div class="success-reassurance-item">
        <span>🛡️</span>
        <span>Buyer protection guaranteed</span>
      </div>
    </div>

  </div>
</div>

<style>
.success-page-wrapper {
  background: #F8FAFC;
  min-height: calc(100vh - 120px);
  padding: 48px 16px 80px;
}
.success-container {
  max-width: 600px;
  margin: 0 auto;
}
.success-hero { text-align: center; margin-bottom: 32px; }
.success-checkmark {
  width: 80px; height: 80px;
  background: #10B981; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 0 0 8px rgba(16,185,129,0.12);
  animation: pop-in 0.4s cubic-bezier(0.34,1.56,0.64,1);
}
@keyframes pop-in {
  from { transform: scale(0); opacity: 0; }
  to   { transform: scale(1); opacity: 1; }
}
.success-title {
  font-size: 28px; font-weight: 800;
  color: #0F172A; margin-bottom: 10px;
}
.success-subtitle {
  font-size: 16px; color: #64748B; line-height: 1.6;
}
.success-card {
  background: white;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 16px;
}
.success-card-title {
  font-size: 13px; font-weight: 700;
  color: #64748B; text-transform: uppercase;
  letter-spacing: 0.6px; margin-bottom: 16px;
}
.success-order-ref {
  display: flex; justify-content: space-between;
  align-items: center; margin-bottom: 8px;
}
.success-order-label {
  font-size: 13px; color: #64748B; font-weight: 500;
}
.success-order-number {
  font-size: 16px; font-weight: 700; color: #0F172A;
}
.success-order-meta {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; color: #94A3B8; flex-wrap: wrap;
}
.success-meta-dot { color: #CBD5E1; }
.success-status-badge {
  background: #D1FAE5; color: #065F46;
  padding: 2px 10px; border-radius: 20px;
  font-size: 12px; font-weight: 700;
}
.success-item-row {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 0;
  border-bottom: 1px solid #F1F5F9;
}
.success-item-row:last-child { border-bottom: none; }
.success-item-thumb {
  width: 52px; height: 52px; flex-shrink: 0;
}
.success-item-thumb img {
  width: 52px; height: 52px;
  border-radius: 8px; object-fit: cover;
  border: 1px solid #E2E8F0;
}
.success-thumb-placeholder {
  width: 52px; height: 52px;
  background: #F1F5F9; border-radius: 8px;
  display: flex; align-items: center;
  justify-content: center; font-size: 22px;
}
.success-item-info { flex: 1; min-width: 0; }
.success-item-name {
  font-size: 14px; font-weight: 600;
  color: #0F172A; margin-bottom: 3px;
}
.success-item-variant {
  font-size: 12px; color: #64748B; margin-bottom: 4px;
}
.success-delivery-type {
  font-size: 12px; color: #4F46E5; font-weight: 500;
}
.success-item-price {
  font-size: 15px; font-weight: 700;
  color: #0F172A; flex-shrink: 0;
}
.success-alert {
  display: flex; gap: 14px; align-items: flex-start;
  padding: 16px 20px; border-radius: 10px;
  margin-bottom: 16px; font-size: 14px;
}
.success-alert span:first-child { font-size: 20px; flex-shrink: 0; }
.success-alert strong { display: block; margin-bottom: 4px; }
.success-alert p { margin: 0; line-height: 1.5; }
.success-alert-success {
  background: #F0FDF4; border: 1px solid #BBF7D0; color: #065F46;
}
.success-alert-warning {
  background: #FFFBEB; border: 1px solid #FDE68A; color: #78350F;
}
.success-cta-btn {
  display: block; text-align: center;
  background: #4F46E5; color: white;
  text-decoration: none; font-weight: 700;
  font-size: 16px; padding: 16px;
  border-radius: 10px; margin-bottom: 16px;
  transition: background 0.2s;
}
.success-cta-btn:hover { background: #3730A3; color: white; }
.success-secondary-actions {
  text-align: center; margin-bottom: 32px;
  font-size: 14px; color: #94A3B8;
  display: flex; justify-content: center;
  align-items: center; gap: 10px;
}
.success-secondary-link {
  color: #64748B; text-decoration: none;
  transition: color 0.2s;
}
.success-secondary-link:hover { color: #4F46E5; }
.success-reassurance {
  display: flex; justify-content: center;
  gap: 24px; flex-wrap: wrap;
}
.success-reassurance-item {
  display: flex; align-items: center; gap: 7px;
  font-size: 13px; color: #94A3B8;
}
</style>
@endsection
