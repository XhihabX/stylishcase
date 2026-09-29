@extends('customer.portal.layout')

@section('title', 'Subscriptions — XSITE Customer Portal')

@section('portal-content')

<div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
  <div>
    <h2 class="m-0 fw-bold" style="font-size:20px; color:var(--portal-text-primary);">Subscriptions</h2>
    <div style="font-size:13px; color:var(--portal-text-secondary); margin-top:2px;">Manage your active software & account membership passes.</div>
  </div>
</div>

<div id="subscriptionsContainer">
  @forelse($subscriptions as $sub)
    @php
      $product   = $sub->product;
      $vendor    = $product?->vendor;
      $vendorName = $vendor?->vendorProfile?->brand_name ?? ($vendor?->name ?? 'Vendor');
      $imgObj    = $product?->images?->where('is_primary', true)->first() ?? $product?->images?->first();
      $imgPath   = $imgObj ? xsite_asset($imgObj->path) : null;

      $now = \Carbon\Carbon::now();
      $expiresAt = \Carbon\Carbon::parse($sub->expires_at);
      $startedAt = \Carbon\Carbon::parse($sub->created_at);
      
      $isExpired = $now->greaterThan($expiresAt) || $sub->status === 'expired';
      $totalDays = max(1, $startedAt->diffInDays($expiresAt));
      $remainingDays = $isExpired ? 0 : max(0, $now->diffInDays($expiresAt));
      $percent = $isExpired ? 0 : min(100, max(2, round(($remainingDays / $totalDays) * 100)));

      $progressColorClass = match(true) {
        $isExpired => 'red',
        $remainingDays < 7 => 'red',
        $remainingDays <= 30 => 'amber',
        default => 'green'
      };

      $statusBadgeClass = match(strtolower($sub->status)) {
        'active' => 'badge-delivered',
        'expired' => 'badge-expired',
        'cancelled' => 'badge-cancelled',
        'suspended' => 'badge-failed',
        default => 'badge-pending'
      };
    @endphp

    <div class="portal-card portal-card-hover p-4 mb-3">
      
      {{-- Card Top Row --}}
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
        <div class="d-flex align-items-center gap-3" style="min-width:0;">
          @if($imgPath)
            <img src="{{ $imgPath }}" alt="{{ $product->title ?? 'Subscription' }}" style="width:56px; height:56px; object-fit:cover; border-radius:var(--radius-sm); border:1px solid var(--portal-border); flex-shrink:0;">
          @else
            <div style="width:56px; height:56px; background:var(--portal-surface-2); border-radius:var(--radius-sm); border:1px solid var(--portal-border); display:flex; align-items:center; justify-content:center; font-size:24px; flex-shrink:0;">
              ⚡
            </div>
          @endif
          
          <div style="min-width:0;">
            <h3 class="m-0 fw-bold" style="font-size:15px; color:var(--portal-text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              {{ $product->title ?? 'Digital Subscription' }}
            </h3>
            <div style="font-size:12px; color:var(--portal-text-muted); margin-top:2px;">
              by {{ $vendorName }}
            </div>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2">
          <span class="order-status-badge {{ $statusBadgeClass }}">
            {{ ucfirst($sub->status) }}
          </span>
        </div>
      </div>

      {{-- Progress Bar Container --}}
      <div class="my-3">
        <div class="d-flex align-items-center justify-content-between mb-1" style="font-size:12.5px;">
          <span class="fw-semibold" style="color:{{ $isExpired ? 'var(--portal-error)' : ($remainingDays < 7 ? 'var(--portal-error)' : ($remainingDays <= 30 ? 'var(--portal-warning)' : 'var(--portal-success)')) }};">
            @if($isExpired)
              Expired on {{ $expiresAt->format('d M Y') }}
            @else
              {{ $remainingDays }} {{ \Illuminate\Support\Str::plural('day', $remainingDays) }} remaining
            @endif
          </span>
          <span style="color:var(--portal-text-muted);">{{ $percent }}%</span>
        </div>

        <div class="sub-progress-track">
          <div class="sub-progress-fill {{ $progressColorClass }}" style="width: {{ $percent }}%;"></div>
        </div>
      </div>

      {{-- Card Footer Row --}}
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 pt-2 border-top" style="font-size:12px; color:var(--portal-text-muted);">
        <div>
          Started: <span class="fw-semibold text-dark">{{ $startedAt->format('d M Y') }}</span>
          &bull;
          Expires: <span class="fw-semibold text-dark">{{ $expiresAt->format('d M Y') }}</span>
        </div>

        <div class="d-flex align-items-center gap-2">
          {{-- Chat Vendor Button --}}
          <button type="button"
                  class="btn-order-chat"
                  data-vendor-id="{{ $sub->vendor_id ?? $product?->user_id }}"
                  data-vendor-name="{{ $vendorName }}"
                  data-product-title="{{ $product->title ?? 'Subscription' }}"
                  data-order-id="{{ $sub->order_id }}"
                  onclick="openVendorChatModal(this.dataset.vendorId, this.dataset.vendorName, this.dataset.productTitle, this.dataset.orderId)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            Chat Vendor
          </button>

          @if($isExpired && $product)
            <a href="{{ route('product.show', $product->slug) }}" class="btn-portal-primary" style="font-size:12px; padding:5px 12px;">
              Renew Subscription <i class="fas fa-arrow-right ms-1"></i>
            </a>
          @endif
        </div>
      </div>

    </div>
  @empty
    <div class="portal-empty-state">
      <div class="empty-circle">
        <i class="fas fa-sync-alt"></i>
      </div>
      <h3 class="empty-title">No active subscriptions</h3>
      <p class="empty-subtitle">When you subscribe to digital access passes or software plans, they will be listed here with renewal timers.</p>
      <a href="{{ route('home') }}" class="btn-portal-primary">
        Explore Subscriptions <i class="fas fa-arrow-right ms-1"></i>
      </a>
    </div>
  @endforelse
</div>

<div class="mt-4">{{ $subscriptions->links() }}</div>

@include('partials.instant-vendor-chat-modal')

@endsection

@push('scripts')
<script>
  function openVendorChatModal(vendorId, vendorName, productTitle, orderId = null) {
    if (typeof openInstantVendorChat === 'function') {
      openInstantVendorChat(null, vendorName, productTitle, vendorId, orderId);
    }
  }
</script>
@endpush
