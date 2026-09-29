@extends('emails.layout')
@section('subject', 'Your Product Is Ready — ' . ($product->title ?? 'XSITE Order'))

@section('content')
<div class="email-card-header">
  <span class="email-card-header-icon">🎉</span>
  <h1>Your Product Is Ready!</h1>
  <p>Instant delivery — access it now.</p>
</div>

<div class="email-card-body">
  <p class="email-greeting">
    Hi {{ $customer->name ?? 'there' }},
  </p>
  <p class="email-text">
    Great news! Your digital product is ready and waiting
    for you in your account portal.
  </p>

  <div class="email-data-box">
    <div class="email-data-row">
      <span class="email-data-label">Product</span>
      <span class="email-data-value">
        {{ $product->title ?? 'Digital Product' }}
      </span>
    </div>
    @if(!empty($variant))
    <div class="email-data-row">
      <span class="email-data-label">Plan</span>
      <span class="email-data-value">{{ $variant->name }}</span>
    </div>
    @endif
    <div class="email-data-row">
      <span class="email-data-label">Delivery Type</span>
      <span class="email-data-value">
        @switch($deliveryType ?? '')
          @case('license_key') 🔑 License Key @break
          @case('account_credentials') 🔐 Account Access @break
          @case('download') 📁 File Download @break
          @case('access_link') 🔗 Access Link @break
          @case('manual') ✋ Manual Delivery @break
          @default Digital Delivery
        @endswitch
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">Order</span>
      <span class="email-data-value">
        #{{ $order->order_number ?? '' }}
      </span>
    </div>
  </div>

  <a href="{{ route('customer.portal.orders.detail', $order->order_number ?? '') }}"
     class="email-btn">
    Access My Product Now →
  </a>

  <div class="email-alert email-alert-warning">
    🔒 For security, download links expire after 72 hours.
    You can refresh them anytime from your account portal.
  </div>

  <hr class="email-divider">
  <p class="email-text" style="font-size:13px;color:#94A3B8;">
    Keep this email for your records. Your full order history
    is always available at
    <a href="{{ route('customer.portal.orders') }}"
       style="color:#4F46E5;">My Account</a>.
  </p>
</div>
@endsection
