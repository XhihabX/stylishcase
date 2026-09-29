@extends('customer.portal.layout')

@section('title', 'Order #' . $order->order_number . ' — XSITE Customer Portal')

@section('portal-content')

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

<div class="mb-4">
  <a href="{{ route('customer.portal.orders') }}" class="text-decoration-none fw-semibold" style="font-size:13px; color:var(--portal-accent);">
    <i class="fas fa-arrow-left me-1"></i> Back to My Orders
  </a>
</div>

<div class="portal-card mb-4">
  <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 p-4" style="background:#F8FAFC; border-bottom:1px solid var(--portal-border);">
    <div>
      <h1 class="m-0 fw-bold" style="font-size:20px; color:var(--portal-text-primary);">Order #{{ $order->order_number }}</h1>
      <div style="font-size:12.5px; color:var(--portal-text-muted); margin-top:2px;">
        <i class="far fa-clock me-1"></i> Placed on {{ $order->created_at->format('F d, Y \a\t h:i A') }}
      </div>
    </div>
    
    <div class="d-flex align-items-center gap-3">
      <span class="order-status-badge {{ $statusClass }}">
        {{ ucfirst($order->status) }}
      </span>
      <span style="font-size:18px; font-weight:800; color:var(--portal-accent);">${{ number_format($order->total_amount, 2) }}</span>
    </div>
  </div>
</div>

<div class="row g-4">
  {{-- Left: Products & Delivered Payloads --}}
  <div class="col-12 col-lg-8">
    
    <div class="portal-card">
      <div class="px-4 py-3 border-bottom d-flex align-items-center gap-2" style="background:#F8FAFC;">
        <div style="width:32px; height:32px; border-radius:var(--radius-sm); background:var(--portal-accent-light); color:var(--portal-accent); display:flex; align-items:center; justify-content:center; font-size:14px;">
          <i class="fas fa-key"></i>
        </div>
        <div class="fw-bold" style="font-size:14px; color:var(--portal-text-primary);">Purchased Digital Assets & Credentials</div>
      </div>

      @foreach($order->orderItems as $item)
        @php
          $product    = $item->product;
          $vendor     = $product?->vendor;
          $vendorName = $vendor?->vendorProfile?->brand_name ?? ($vendor?->name ?? 'Vendor');
          $prodTitle  = $product->title ?? 'Digital Asset';
          $imgObj     = $product?->images?->where('is_primary', true)->first() ?? $product?->images?->first();
          $imgPath    = $imgObj ? xsite_asset($imgObj->path) : null;
          $delivery   = $order->deliveries->where('order_item_id', $item->id)->first()
                      ?? $order->deliveries->where('order_id', $order->id)->first();
        @endphp

        <div class="p-4 {{ !$loop->last ? 'border-bottom' : '' }}">
          
          {{-- Product Item Row --}}
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
            <div class="d-flex align-items-center gap-3" style="min-width:0;">
              @if($imgPath)
                <img src="{{ $imgPath }}" alt="{{ $prodTitle }}" style="width:52px; height:52px; object-fit:cover; border-radius:var(--radius-sm); border:1px solid var(--portal-border); flex-shrink:0;">
              @else
                <div style="width:52px; height:52px; background:var(--portal-surface-2); border-radius:var(--radius-sm); border:1px solid var(--portal-border); display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">
                  📦
                </div>
              @endif

              <div style="min-width:0;">
                <div style="font-size:14px; font-weight:700; color:var(--portal-text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  {{ $prodTitle }}
                </div>
                <div style="font-size:12px; color:var(--portal-text-muted); margin-top:2px;">
                  @if($item->variant)
                    <span class="order-status-badge badge-cancelled" style="font-size:10px; padding:1px 6px;">{{ $item->variant->name }}</span>
                  @endif
                  Vendor: <strong>{{ $vendorName }}</strong>
                </div>
              </div>
            </div>

            <div class="text-end">
              <div style="font-size:15px; font-weight:700; color:var(--portal-text-primary);">${{ number_format($item->unit_price, 2) }}</div>
              <div style="font-size:12px; color:var(--portal-text-muted);">Qty: {{ $item->quantity }}</div>
            </div>
          </div>

          {{-- Action Bar (Chat Vendor) --}}
          @if(in_array(strtolower($order->status), ['paid', 'delivered', 'completed']))
            <div class="mb-3">
              <button type="button" class="btn-order-chat" onclick="openInstantVendorChat({{ $item->id }}, '{{ addslashes($vendorName) }}', '{{ addslashes($prodTitle) }}', {{ $item->vendor_id ?? 'null' }}, {{ $order->id }})">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                Chat with {{ $vendorName }}
              </button>
            </div>
          @endif

          {{-- Item Setup Requirements Workstation --}}
          @php
            $prodFields = $product ? (is_string($product->custom_checkout_fields) ? json_decode($product->custom_checkout_fields, true) : $product->custom_checkout_fields) : null;
            $checkoutData = is_string($item->checkout_data) ? json_decode($item->checkout_data, true) : $item->checkout_data;
            $hasRequirements = is_array($prodFields) && count($prodFields) > 0;
          @endphp

          @if($hasRequirements)
            <div class="mb-3 p-3 rounded-3" style="background:#F8FAFC; border:1px solid var(--portal-border);">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="fw-bold" style="font-size:12px; color:var(--portal-accent); text-transform:uppercase; letter-spacing:0.5px;">
                  <i class="fas fa-sliders-h me-1"></i> Product Setup &amp; Delivery Details
                </div>
                @if(!empty($checkoutData) && is_array($checkoutData))
                  <button class="btn btn-sm btn-link text-primary p-0 text-decoration-none fw-semibold" type="button" data-bs-toggle="collapse" data-bs-target="#editCustomerReq_{{ $item->id }}" style="font-size:11.5px;">
                    <i class="fas fa-pen me-1"></i> Edit Details
                  </button>
                @endif
              </div>

              @if(!empty($checkoutData) && is_array($checkoutData))
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  @foreach($checkoutData as $k => $v)
                    <div class="p-2 rounded bg-white border" style="font-size:12px;">
                      <span class="text-muted text-uppercase" style="font-size:10.5px; letter-spacing:0.5px;">{{ ucwords(str_replace('_', ' ', $k)) }}:</span>
                      <strong class="text-dark font-monospace ms-1">{{ $v }}</strong>
                    </div>
                  @endforeach
                </div>
              @else
                <div class="alert alert-warning mb-0 p-2.5 rounded-2 d-flex align-items-center justify-content-between flex-wrap gap-2" style="background:#FFFBEB; border:1px solid #FDE68A; color:#92400E; font-size:12px;">
                  <div>
                    <i class="fas fa-exclamation-triangle me-1 text-warning"></i>
                    <strong>Action Required:</strong> Provide configuration details so the merchant can fulfill your access.
                  </div>
                  <button class="btn btn-sm btn-warning fw-bold px-3 py-1 text-dark" type="button" data-bs-toggle="collapse" data-bs-target="#editCustomerReq_{{ $item->id }}" style="font-size:11.5px; border-radius:6px;">
                    Provide Details
                  </button>
                </div>
              @endif

              <div class="collapse mt-3" id="editCustomerReq_{{ $item->id }}">
                <form action="{{ route('customer.orders.requirements.save', ['orderNumber' => $order->order_number, 'itemId' => $item->id]) }}" method="POST" class="p-3 bg-white rounded-3 border">
                  @csrf
                  <div class="fw-bold mb-2 text-dark" style="font-size:12.5px;">Update Details for {{ $prodTitle }}:</div>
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
                      <button type="submit" class="btn btn-sm btn-primary fw-bold px-3 py-1.5" style="font-size:12px; background:var(--portal-accent); border:none; border-radius:6px;">
                        Update &amp; Notify Merchant
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          @endif

          {{-- Delivery Engine Payload Box --}}
          @if($delivery && $delivery->status === 'delivered' && !$delivery->is_revoked)
            @php
              $content = is_array($delivery->delivered_content)
                  ? $delivery->delivered_content
                  : json_decode($delivery->delivered_content, true);
            @endphp

            <div class="p-3 rounded-3" style="background:#F8FAFC; border:1px solid var(--portal-border);">
              <div class="fw-bold mb-2" style="font-size:12px; color:var(--portal-accent); text-transform:uppercase; letter-spacing:0.5px;">
                <i class="fas fa-shield-alt me-1"></i> Delivered Access Payload
              </div>

              @if(isset($content['key']))
                <div class="d-flex align-items-center justify-content-between p-2 rounded bg-white border">
                  <code class="fw-bold text-dark" style="font-size:14px; font-family:monospace;">{{ $content['key'] }}</code>
                  <button type="button" class="btn-portal-ghost" style="font-size:11.5px; padding:4px 10px;" onclick="copyToClipboard(this, '{{ addslashes($content['key']) }}')">
                    <i class="far fa-copy"></i> Copy Key
                  </button>
                </div>

              @elseif(isset($content['credentials']))
                <div class="d-flex align-items-center justify-content-between p-2 rounded bg-white border">
                  <code class="fw-bold text-dark" style="font-size:14px; font-family:monospace;">{{ $content['credentials'] }}</code>
                  <button type="button" class="btn-portal-ghost" style="font-size:11.5px; padding:4px 10px;" onclick="copyToClipboard(this, '{{ addslashes($content['credentials']) }}')">
                    <i class="far fa-copy"></i> Copy Credentials
                  </button>
                </div>

              @elseif(isset($content['url']))
                <a href="{{ $content['url'] }}" target="_blank" class="btn-portal-primary" style="font-size:12.5px;">
                  <i class="fas fa-external-link-alt me-1"></i> {{ $content['label'] ?? 'Access Digital Platform' }}
                </a>

              @elseif(is_array($content))
                @php
                  $isExpired = $delivery->token_expires_at && \Carbon\Carbon::parse($delivery->token_expires_at)->isPast();
                  $limitReached = $delivery->download_limit && $delivery->download_count >= $delivery->download_limit;
                @endphp
                @foreach($content as $file)
                  @if(isset($file['url']) && !$isExpired && !$limitReached)
                    <a href="{{ $file['url'] }}" class="btn-portal-primary mb-2 me-2" style="font-size:12.5px;">
                      <i class="fas fa-download me-1"></i> {{ $file['label'] ?? 'Download Asset File' }}
                    </a>
                  @endif
                @endforeach

                @if($isExpired && !$limitReached)
                  <div class="p-3 bg-white rounded border mb-2">
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
                      <span class="text-danger fw-bold" style="font-size:13px;"><i class="fas fa-clock me-1"></i> Signed Download Link Expired</span>
                      <form method="POST" action="{{ route('customer.portal.orders.regenerate', [$order->order_number, $delivery->id]) }}">
                        @csrf
                        <button type="submit" class="btn btn-sm btn-outline-primary fw-bold rounded-pill px-3 py-1" style="font-size:12px;">
                          <i class="fas fa-sync-alt me-1"></i> Refresh Download Link
                        </button>
                      </form>
                    </div>
                    <div class="text-muted small mt-1" style="font-size:11px;">Signed download links expire after 72 hours. You can refresh your link to get another 72-hour access window.</div>
                  </div>
                @elseif($limitReached)
                  <div class="p-2 bg-light text-danger rounded border small mb-2">
                    <i class="fas fa-exclamation-circle me-1"></i> Download limit reached ({{ $delivery->download_count }}/{{ $delivery->download_limit }}). Please contact support for additional download access.
                  </div>
                @endif
              @else
                @php
                  $decodedManual = json_decode($delivery->delivered_content, true);
                @endphp
                <div class="p-3 rounded bg-white border">
                  @if(is_array($decodedManual) && isset($decodedManual['notes']))
                    <div style="font-size:13.5px; color:#0F172A; white-space:pre-wrap; line-height:1.6;" class="mb-2">{{ $decodedManual['notes'] }}</div>
                    @if(!empty($decodedManual['link']))
                      <a href="{{ $decodedManual['link'] }}" target="_blank" class="btn btn-sm btn-primary rounded-pill px-3 py-1.5 fw-bold" style="background:#4F46E5; border:none; font-size:12px;">
                        <i class="fas fa-external-link-alt me-1"></i> Access Delivered Resource
                      </a>
                    @endif
                  @else
                    <code style="font-size:13px; white-space:pre-wrap;">{{ $delivery->delivered_content }}</code>
                  @endif
                </div>
              @endif

              @php
                $instr = $delivery->instructions ?? $product->delivery_instructions ?? null;
              @endphp
              @if($instr)
                <div class="mt-2 pt-2 border-top" style="font-size:12px; color:var(--portal-text-secondary); white-space:pre-wrap;">
                  <strong>Vendor Delivery Instructions:</strong> {{ $instr }}
                </div>
              @endif

              <div class="mt-3 pt-2 border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
                <span class="text-muted small" style="font-size:11px;"><i class="fas fa-shield-alt text-success me-1"></i> Verified Asset Guarantee</span>
                <button type="button" class="btn btn-sm btn-outline-warning text-dark fw-bold rounded-pill px-3" style="font-size:11.5px;" onclick="openInstantVendorChat({{ $item->id }}, '{{ addslashes($vendorName) }}', '{{ addslashes($prodTitle) }}', {{ $item->vendor_id ?? 'null' }}, {{ $order->id }})">
                  <i class="fas fa-bolt text-warning me-1"></i> Report Issue / Request Replacement
                </button>
              </div>
            </div>

          @elseif($delivery && $delivery->is_revoked)
            <span class="order-status-badge badge-failed"><i class="fas fa-ban me-1"></i> Access Revoked</span>
          @elseif($order->status === 'paid')
            <span class="order-status-badge badge-pending"><i class="fas fa-cog fa-spin me-1"></i> Preparing Access Payload</span>
          @endif

          @if(!empty($order->custom_fields) && is_array($order->custom_fields))
            <div class="mt-3 p-3 rounded-3" style="background:#F8FAFC; border:1px dashed var(--portal-border);">
              <div class="fw-bold mb-1" style="font-size:11.5px; color:var(--portal-text-muted); text-transform:uppercase;">Custom Order Field Submissions</div>
              @foreach($order->custom_fields as $cKey => $cVal)
                <div style="font-size:12.5px; color:var(--portal-text-primary);">
                  <strong>{{ ucfirst($cKey) }}:</strong> {{ is_array($cVal) ? json_encode($cVal) : $cVal }}
                </div>
              @endforeach
            </div>
          @endif

        </div>
      @endforeach
    </div>

  </div>

  {{-- Right: Summary & Quick Assistance --}}
  <div class="col-12 col-lg-4">
    
    <div class="portal-card p-4 mb-4">
      <h3 class="m-0 fw-bold pb-2 border-bottom mb-3" style="font-size:14px; color:var(--portal-text-primary);">Order Summary &amp; Receipt</h3>
      
      <div class="d-flex justify-content-between mb-2" style="font-size:13px; color:var(--portal-text-secondary);">
        <span>Subtotal</span>
        <strong style="color:var(--portal-text-primary);">${{ number_format($order->subtotal ?? $order->total_amount, 2) }}</strong>
      </div>

      @if(($order->discount_amount ?? 0) > 0)
        <div class="d-flex justify-content-between mb-2" style="font-size:13px; color:var(--portal-success);">
          <span>Discount</span>
          <strong>-${{ number_format($order->discount_amount, 2) }}</strong>
        </div>
      @endif

      <div class="d-flex justify-content-between pt-3 border-top mt-2 mb-3" style="font-size:15px; font-weight:800; color:var(--portal-text-primary);">
        <span>Total Paid</span>
        <span style="color:var(--portal-accent);">${{ number_format($order->total_amount, 2) }}</span>
      </div>

      {{-- Receipt & Txn Details --}}
      <div class="pt-3 border-top" style="font-size:12px; color:var(--portal-text-muted);">
        @if(!empty($order->gateway_transaction_id))
          <div class="mb-1"><strong>Txn Reference:</strong> <code style="font-size:11.5px;">{{ $order->gateway_transaction_id }}</code></div>
        @endif
        @if(!empty($order->billing_city) || !empty($order->billing_country))
          <div><strong>Billing Location:</strong> {{ filter_var(implode(', ', array_filter([$order->billing_city, $order->billing_country])), FILTER_DEFAULT) }}</div>
        @endif
      </div>
    </div>

    {{-- Card 2: Refund Status / Request Card --}}
    @php
      $refund = $order->refunds()->latest()->first() ?? $order->refund;
      $isEligibleForRefund = in_array(strtolower($order->status), ['paid', 'delivered', 'completed'])
                          && $order->created_at->diffInDays(now()) <= 7;
    @endphp

    @if($refund)
      <div class="portal-card p-4 mb-4" style="border: 1px solid #E2E8F0;">
        <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
          <h3 class="m-0 fw-bold" style="font-size:14px; color:var(--portal-text-primary);">
            <i class="fas fa-receipt me-1 text-primary"></i> Refund Status
          </h3>
          @switch(strtolower($refund->status))
            @case('pending')
              <span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1" style="font-size:11px;">
                ⏳ Pending Review
              </span>
              @break
            @case('approved')
              <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style="font-size:11px;">
                ✅ Approved
              </span>
              @break
            @case('rejected')
              <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1" style="font-size:11px;">
                ❌ Rejected
              </span>
              @break
            @default
              <span class="badge bg-secondary px-2 py-1" style="font-size:11px;">
                {{ ucfirst($refund->status) }}
              </span>
          @endswitch
        </div>

        <div style="font-size:12px; color:var(--portal-text-muted);" class="mb-3">
          Submitted {{ $refund->created_at->format('M d, Y \a\t h:i A') }} ({{ $refund->created_at->diffForHumans() }})
        </div>

        @if(strtolower($refund->status) === 'pending')
          <p class="mb-0 text-secondary" style="font-size:13px; line-height:1.6;">
            Your refund request is under review. Our team will process your request and respond within 48-72 hours.
          </p>

        @elseif(strtolower($refund->status) === 'approved')
          <p class="mb-2 text-dark" style="font-size:13px; line-height:1.6;">
            Your refund of <strong>${{ number_format($refund->amount ?? $order->total_amount, 2) }} USD</strong> has been approved. The amount will be returned to your original payment method within 5-10 business days.
          </p>
          @if($refund->updated_at)
            <div style="font-size:11.5px; color:var(--portal-success);" class="fw-semibold">
              <i class="fas fa-check-circle me-1"></i> Approved on {{ $refund->updated_at->format('M d, Y') }}
            </div>
          @endif

        @elseif(strtolower($refund->status) === 'rejected')
          <p class="mb-2 text-danger fw-semibold" style="font-size:13px;">
            Your refund request was not approved.
          </p>
          @if(!empty($refund->admin_notes))
            <div class="p-3 rounded-3 mb-3" style="background:#FEF2F2; border:1px solid #FECACA; font-size:12.5px; color:#991B1B;">
              <strong>Admin Reason:</strong> {{ $refund->admin_notes }}
            </div>
          @endif
          <p class="mb-0 text-muted" style="font-size:12.5px; line-height:1.5;">
            If you believe this decision is incorrect or have further questions, please
            <a href="{{ route('customer.tickets.index') }}" style="color:var(--portal-accent); font-weight:600;">
              open a support ticket
            </a> for assistance.
          </p>
        @endif
      </div>

    @elseif($isEligibleForRefund)
      <div class="portal-card p-4 mb-4" style="border: 1px solid #E2E8F0;">
        <h3 class="m-0 fw-bold pb-2 border-bottom mb-3" style="font-size:14px; color:var(--portal-text-primary);">
          <i class="fas fa-undo me-1 text-secondary"></i> Refund Request
        </h3>
        <p style="font-size:12.5px; color:var(--portal-text-secondary); line-height:1.5;" class="mb-3">
          This order is eligible for refund within 7 days of purchase under our Refund Policy.
        </p>

        <button type="button" class="btn btn-outline-danger btn-sm w-100 fw-bold" onclick="toggleRefundForm('{{ $order->order_number }}')" style="font-size:12.5px; border-radius:8px;">
          Request Refund
        </button>

        <div id="refund-form-{{ $order->order_number }}" class="mt-3" style="display:none;">
          <form method="POST" action="{{ route('customer.refunds.store') }}" class="p-3 rounded-3" style="background:#F8FAFC; border:1px solid #E2E8F0;">
            @csrf
            <input type="hidden" name="order_id" value="{{ $order->id }}">

            <div class="mb-3">
              <label class="form-label fw-bold text-dark" style="font-size:12px;">Reason for Refund</label>
              <textarea name="reason" class="form-control" rows="3" placeholder="Please describe why you are requesting a refund in detail..." minlength="20" required style="font-size:12.5px; border-radius:6px;"></textarea>
              <div class="form-text" style="font-size:11px;">Minimum 20 characters required.</div>
            </div>

            <div class="mb-3" style="font-size:11.5px; color:var(--portal-text-muted);">
              By submitting this form, you acknowledge our
              <a href="{{ route('legal.refund') }}" target="_blank" style="color:var(--portal-accent); text-decoration:underline;">Refund Policy</a>.
            </div>

            <button type="submit" class="btn text-white w-100 fw-bold py-2" style="background:#EF4444; border:none; border-radius:8px; font-size:13px;">
              Submit Refund Request
            </button>
          </form>
        </div>
      </div>
    @endif

    @if($order->orderItems->first())
      @php
        $fi = $order->orderItems->first();
        $fTitle  = $fi->product->title ?? 'Digital Asset';
        $fVendor = $fi->product->vendor->vendorProfile->brand_name ?? ($fi->product->vendor->name ?? 'Vendor');
      @endphp
      <div class="portal-card p-4">
        <h3 class="m-0 fw-bold mb-2" style="font-size:14px; color:var(--portal-text-primary);">
          <i class="far fa-comment-dots me-1 text-primary"></i> Vendor Assistance
        </h3>
        <p style="font-size:12.5px; color:var(--portal-text-secondary); line-height:1.5;" class="mb-3">
          Talk directly with the vendor for technical support, key activation issues, or download assistance.
        </p>
        <button type="button" class="btn-portal-primary w-100 justify-content-center" onclick="openInstantVendorChat({{ $fi->id }}, '{{ addslashes($fVendor) }}', '{{ addslashes($fTitle) }}', {{ $fi->vendor_id ?? 'null' }}, {{ $order->id }})">
          <i class="far fa-comment-dots me-1"></i> Chat with Vendor
        </button>
      </div>
    @endif

  </div>
</div>

@include('partials.instant-vendor-chat-modal')

@endsection

@push('scripts')
<script>
function copyToClipboard(btn, text) {
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    const orig = btn.innerHTML;
    btn.innerHTML = '✓ Copied';
    btn.style.background = '#10B981';
    btn.style.color = '#FFFFFF';
    btn.style.borderColor = '#10B981';
    setTimeout(() => {
      btn.innerHTML = orig;
      btn.style.background = '';
      btn.style.color = '';
      btn.style.borderColor = '';
    }, 2000);
  });
}

function toggleRefundForm(orderNumber) {
  const form = document.getElementById('refund-form-' + orderNumber);
  if (form) {
    form.style.display = (form.style.display === 'none' || !form.style.display) ? 'block' : 'none';
  }
}
</script>
@endpush
