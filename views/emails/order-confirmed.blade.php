@extends('emails.layout')
@section('subject', 'Order Confirmed — #' . $order->order_number)

@section('content')
<div class="email-card-header" style="background:#10B981;">
  <span class="email-card-header-icon">✅</span>
  <h1>Order Confirmed!</h1>
  <p>Your payment was received successfully.</p>
</div>

<div class="email-card-body">
  <p class="email-greeting">
    Hi {{ $order->customer->name ?? 'there' }},
  </p>
  <p class="email-text">
    Thank you for your purchase! Your order has been confirmed
    and your digital product is being prepared for delivery.
  </p>

  {{-- Order Details --}}
  <div class="email-data-box">
    <div class="email-data-row">
      <span class="email-data-label">Order Number</span>
      <span class="email-data-value">
        #{{ $order->order_number }}
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">Date</span>
      <span class="email-data-value">
        {{ $order->created_at->format('d M Y, h:i A') }}
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">Total Paid</span>
      <span class="email-data-value">
        ${{ number_format($order->total_amount, 2) }} USD
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">Payment Method</span>
      <span class="email-data-value">Stripe</span>
    </div>
  </div>

  {{-- Items --}}
  @foreach($order->orderItems as $item)
  <div class="email-data-box" style="margin-top:12px;">
    <div class="email-data-row">
      <span class="email-data-label">Product</span>
      <span class="email-data-value">
        {{ $item->product->title ?? 'Digital Product' }}
      </span>
    </div>
    @if($item->variant)
    <div class="email-data-row">
      <span class="email-data-label">Plan</span>
      <span class="email-data-value">
        {{ $item->variant->name }}
      </span>
    </div>
    @endif
    <div class="email-data-row">
      <span class="email-data-label">Amount</span>
      <span class="email-data-value">
        ${{ number_format($item->unit_price, 2) }}
      </span>
    </div>
  </div>
  @endforeach

  <div class="email-alert email-alert-info" style="margin-top:20px;">
    ⚡ Your product will be delivered instantly to your account portal.
    Click below to access your purchase.
  </div>

  <a href="{{ route('customer.portal.orders') }}"
     class="email-btn">
    View My Purchase →
  </a>

  <hr class="email-divider">

  <p class="email-text" style="font-size:13px;color:#94A3B8;">
    If you did not make this purchase or have questions,
    please contact us immediately at
    <a href="mailto:support@xhihab.com"
       style="color:#4F46E5;">support@xhihab.com</a>
  </p>
</div>
@endsection
