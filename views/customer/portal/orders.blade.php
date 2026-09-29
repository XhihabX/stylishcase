@extends('customer.portal.layout')

@section('title', 'My Orders — XSITE Customer Portal')

@section('portal-content')

<div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
  <div>
    <h2 class="m-0 fw-bold" style="font-size:20px; color:var(--portal-text-primary);">My Orders</h2>
  </div>
  <div class="d-flex align-items-center gap-2 flex-wrap">
    {{-- Search Input --}}
    <div style="position:relative;">
      <i class="fas fa-search" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--portal-text-muted); font-size:13px;"></i>
      <input type="text" id="orderSearchInput" class="form-control" placeholder="Search orders..." style="width:220px; height:38px; padding-left:34px; font-size:13px; border-radius:var(--radius-sm); border-color:var(--portal-border);">
    </div>
    {{-- Status Filter --}}
    <select id="orderStatusFilter" class="form-select" style="width:160px; height:38px; font-size:13px; border-radius:var(--radius-sm); border-color:var(--portal-border);">
      <option value="">All Orders</option>
      <option value="paid">Paid</option>
      <option value="delivered">Delivered</option>
      <option value="pending">Pending</option>
      <option value="refunded">Refunded</option>
    </select>
  </div>
</div>

<div id="ordersContainer">
  @forelse($orders as $order)
    @php
      $statusClass = match(strtolower($order->status)) {
        'paid' => 'badge-paid',
        'delivered', 'completed' => 'badge-delivered',
        'pending' => 'badge-pending',
        'refunded' => 'badge-refunded',
        'failed' => 'badge-failed',
        'cancelled' => 'badge-cancelled',
        default => 'badge-pending'
      };
    @endphp

    <div class="portal-card portal-card-hover order-card-item" data-order-number="{{ $order->order_number }}" data-order-status="{{ strtolower($order->status) }}">
      
      {{-- Order Header Row --}}
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 px-4 py-3 border-bottom" style="background:#F8FAFC;">
        <div class="d-flex align-items-center gap-3">
          <span style="font-size:13px; font-weight:700; color:var(--portal-text-primary);">Order #{{ $order->order_number }}</span>
          <span style="font-size:12px; color:var(--portal-text-muted);">{{ $order->created_at->format('d M Y, h:i A') }}</span>
        </div>
        <div class="d-flex align-items-center gap-3">
          <span class="order-status-badge {{ $statusClass }}">
            {{ ucfirst($order->status) }}
          </span>
          <span style="font-size:14px; font-weight:700; color:var(--portal-text-primary);">${{ number_format($order->total_amount, 2) }}</span>
          <a href="{{ route('customer.portal.orders.detail', $order->order_number) }}" style="font-size:13px; font-weight:600; color:var(--portal-accent); text-decoration:none;">
            View Details &rarr;
          </a>
        </div>
      </div>

      {{-- Items Container --}}
      <div class="px-4 py-2">
        @foreach($order->orderItems as $item)
          @php
            $product = $item->product;
            $vendor  = $product?->vendor;
            $vendorName = $vendor?->vendorProfile?->brand_name ?? ($vendor?->name ?? 'Vendor');
            $imgObj  = $product?->images?->where('is_primary', true)->first() ?? $product?->images?->first();
            $imgPath = $imgObj ? xsite_asset($imgObj->path) : null;
          @endphp

          <div class="d-flex align-items-center justify-content-between py-3 {{ !$loop->last ? 'border-bottom' : '' }}" style="gap:16px;">
            
            {{-- Thumb & Meta --}}
            <div class="d-flex align-items-center gap-3" style="min-width:0;">
              @if($imgPath)
                <img src="{{ $imgPath }}" alt="{{ $product->title ?? 'Product' }}" style="width:52px; height:52px; object-fit:cover; border-radius:var(--radius-sm); border:1px solid var(--portal-border); flex-shrink:0;">
              @else
                <div style="width:52px; height:52px; background:var(--portal-surface-2); border-radius:var(--radius-sm); border:1px solid var(--portal-border); display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">
                  📦
                </div>
              @endif
              
              <div style="min-width:0;">
                <div style="font-size:14px; font-weight:600; color:var(--portal-text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  {{ $product->title ?? 'Digital Asset' }}
                </div>
                @if($item->variant_name)
                  <div style="font-size:12px; color:var(--portal-text-secondary); margin-top:2px;">
                    Variant: {{ $item->variant_name }}
                  </div>
                @endif
                <div style="font-size:12px; color:var(--portal-text-muted); margin-top:2px;">
                  Vendor: {{ $vendorName }}
                </div>
              </div>
            </div>

            {{-- Price & Actions --}}
            <div class="d-flex flex-column align-items-end gap-1 flex-shrink-0">
              <div style="font-size:13px; font-weight:700; color:var(--portal-accent); mb-1;">
                ${{ number_format($item->price, 2) }}
              </div>

              {{-- Delivery Engine Action Buttons --}}
              @if(in_array(strtolower($order->status), ['paid', 'delivered', 'completed']))
                @if($product && $product->delivery_method === 'download' && $product->file_path)
                  <a href="{{ route('customer.portal.orders.detail', $order->order_number) }}" class="btn-delivery-action">
                    <i class="fas fa-download"></i> Download
                  </a>
                @elseif($product && in_array($product->delivery_method, ['license_key', 'account_credentials']) && $item->license_key)
                  <button type="button" class="btn-delivery-action" style="background:var(--portal-surface-2); color:var(--portal-text-primary); border:1px solid var(--portal-border);" onclick="copyToClipboard(this, '{{ addslashes($item->license_key) }}')">
                    <i class="fas fa-key"></i> Copy Key
                  </button>
                @endif

                {{-- Chat Vendor Button --}}
                <button type="button"
                        class="btn-order-chat mt-1"
                        data-vendor-id="{{ $item->vendor_id }}"
                        data-vendor-name="{{ $vendorName }}"
                        data-product-title="{{ $product->title ?? 'Digital Product' }}"
                        data-order-item-id="{{ $item->id }}"
                        data-order-id="{{ $order->id }}"
                        onclick="openVendorChatModal(this.dataset.vendorId, this.dataset.vendorName, this.dataset.productTitle, this.dataset.orderItemId, this.dataset.orderId)">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                  Chat with Vendor
                </button>
              @endif
            </div>

          </div>
        @endforeach
      </div>

    </div>
  @empty
    <div class="empty-state" style="background:white;border:1px solid #E2E8F0;border-radius:12px;padding:60px 20px;text-align:center;">
      <div class="empty-icon-circle" style="background:#EEF2FF;">
        📭
      </div>
      <h3 class="empty-title">No orders yet</h3>
      <p class="empty-desc">
        When you purchase a product, your orders
        and downloads will appear here.
      </p>
      <a href="{{ route('home') }}" class="empty-action-btn">
        Browse Marketplace
      </a>
    </div>
  @endforelse
</div>

<div class="mt-4">{{ $orders->links() }}</div>

@include('partials.instant-vendor-chat-modal')

@endsection

@push('scripts')
<script>
  function copyToClipboard(btn, text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        const originalHTML = btn.innerHTML;
        btn.innerHTML = '✓ Copied';
        btn.style.background = '#10B981';
        btn.style.color = '#FFFFFF';
        btn.style.borderColor = '#10B981';
        setTimeout(() => {
          btn.innerHTML = originalHTML;
          btn.style.background = '';
          btn.style.color = '';
          btn.style.borderColor = '';
        }, 2000);
      });
    }
  }

  function openVendorChatModal(vendorId, vendorName, productTitle, orderItemId = null, orderId = null) {
    if (typeof openInstantVendorChat === 'function') {
      openInstantVendorChat(orderItemId, vendorName, productTitle, vendorId, orderId);
    }
  }

  // Filter & Search Logic
  document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('orderSearchInput');
    const statusFilter = document.getElementById('orderStatusFilter');
    const cards = document.querySelectorAll('.order-card-item');

    function filterOrders() {
      const q = searchInput ? searchInput.value.toLowerCase().trim() : '';
      const st = statusFilter ? statusFilter.value.toLowerCase() : '';

      cards.forEach(card => {
        const num = card.dataset.orderNumber.toLowerCase();
        const status = card.dataset.orderStatus.toLowerCase();
        const text = card.textContent.toLowerCase();

        const matchesSearch = !q || num.includes(q) || text.includes(q);
        const matchesStatus = !st || status === st;

        if (matchesSearch && matchesStatus) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    }

    if (searchInput) searchInput.addEventListener('input', filterOrders);
    if (statusFilter) statusFilter.addEventListener('change', filterOrders);
  });
</script>
@endpush
