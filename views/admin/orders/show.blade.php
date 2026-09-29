@extends('layouts.admin')
@section('page_title', 'Order ID ' . $order->order_number)

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
    .order-id-label { font-family: monospace; font-size: 11px; color: var(--ad-accent); letter-spacing: 1px; font-weight: 700; background: rgba(99,102,241,0.1); padding: 4px 8px; border-radius: 6px; display: inline-block; margin-bottom: 8px; }
    .page-title { font-size: 24px; font-weight: 800; color: var(--ad-text); margin: 0 0 4px 0; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; display: flex; align-items: center; gap: 12px; }

    /* ── BENTO BOX ── */
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 16px;
        border: 1px solid var(--ad-border);
        box-shadow: 0 4px 20px rgba(0,0,0,0.05);
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }
    .bento-header {
        display: flex; align-items: center; gap: 10px; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border);
        font-size: 15px; font-weight: 700; color: var(--ad-text);
    }

    /* ── TIMELINE ── */
    .timeline { position: relative; padding-left: 0; list-style: none; margin: 0; }
    .timeline::before { content: ''; position: absolute; left: 20px; top: 0; bottom: 0; width: 2px; background: var(--ad-border); }
    .timeline-item { position: relative; padding: 0 0 28px 52px; }
    .timeline-item:last-child { padding-bottom: 0; }
    .timeline-dot { 
        position: absolute; left: 10px; top: 4px; width: 22px; height: 22px; border-radius: 50%; 
        display: flex; align-items: center; justify-content: center; font-size: 10px; z-index: 1; box-shadow: 0 0 0 4px var(--ad-bg-card);
    }
    .timeline-dot.done { background: rgba(16,185,129,0.15); color: #10B981; border: 2px solid #10B981; }
    .timeline-dot.current { background: rgba(99,102,241,0.15); color: var(--ad-accent); border: 2px solid var(--ad-accent); box-shadow: 0 0 0 4px var(--ad-bg-card), 0 0 0 8px rgba(99,102,241,0.1); }
    .timeline-dot.pending { background: var(--ad-hover-bg); color: var(--ad-text-muted); border: 2px solid var(--ad-border); }
    .timeline-dot.failed  { background: rgba(239,68,68,0.15); color: #EF4444; border: 2px solid #EF4444; }
    
    .timeline-label { font-size: 14px; font-weight: 700; color: var(--ad-text); }
    .timeline-meta { font-size: 12px; color: var(--ad-text-muted); margin-top: 4px; }

    /* ── INFO ROWS ── */
    .info-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--ad-border); }
    .info-row:last-child { border: none; padding-bottom: 0; }
    .info-label { font-size: 12px; color: var(--ad-text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-value { font-size: 14px; color: var(--ad-text); font-weight: 600; text-align: right; }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -24px; padding: 0 24px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 600px; }
    .neo-table th { 
        font-size: 10px; font-weight: 700; color: var(--ad-table-th); text-transform: uppercase; letter-spacing: 1px; 
        padding: 0 16px 14px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap;
    }
    .neo-table td { 
        padding: 14px 16px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s;
    }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    /* ── BADGES ── */
    .neo-badge { 
        display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; white-space: nowrap;
    }
    .neo-badge.green   { background: rgba(16,185,129,0.15); color: #10B981; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .neo-badge.amber   { background: rgba(245,158,11,0.15); color: #F59E0B; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }
    .neo-badge.red     { background: rgba(239,68,68,0.15); color: #EF4444; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }
    .neo-badge.blue    { background: rgba(56,189,248,0.15); color: #0284C7; box-shadow: inset 0 0 0 1px rgba(56,189,248,0.3); }
    .neo-badge.gray    { background: var(--ad-hover-bg); color: var(--ad-text-muted); box-shadow: inset 0 0 0 1px var(--ad-border); }

    /* ── BUTTONS ── */
    .neo-btn-primary { background: var(--ad-accent); color: #fff; font-size: 13px; font-weight: 700; padding: 9px 18px; border-radius: 10px; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.25); text-decoration: none; transition: all 0.2s; }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.35); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline { background: var(--ad-hover-bg); color: var(--ad-text); font-size: 13px; font-weight: 600; padding: 9px 18px; border-radius: 10px; border: 1px solid var(--ad-border); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; transition: all 0.2s; }
    .neo-btn-outline:hover { background: var(--ad-border); color: var(--ad-text); }

    .neo-btn-danger { background: rgba(239,68,68,0.1); color: #EF4444; border: 1px solid rgba(239,68,68,0.25); font-size: 13px; font-weight: 700; padding: 9px 18px; border-radius: 10px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; transition: all 0.2s; }
    .neo-btn-danger:hover { background: rgba(239,68,68,0.2); color: #DC2626; }
    
    .neo-btn-indigo { background: rgba(99,102,241,0.1); color: var(--ad-accent); border: 1px solid rgba(99,102,241,0.25); font-size: 13px; font-weight: 700; padding: 9px 18px; border-radius: 10px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; transition: all 0.2s; }
    .neo-btn-indigo:hover { background: rgba(99,102,241,0.2); }

    /* ── TEXTAREA ── */
    .neo-textarea {
        width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 10px;
        padding: 12px 14px; color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif; transition: all 0.2s; resize: vertical;
    }
    .neo-textarea:focus { outline: none; border-color: var(--ad-accent); box-shadow: 0 0 0 3px rgba(99,102,241,0.15); }
</style>
@endpush

@section('admin_content')

{{-- Header --}}
<div class="page-header">
    <div>
        <div class="order-id-label">ORDER ID</div>
        <h1 class="page-title">{{ $order->order_number }}</h1>
        <div class="page-subtitle">
            <span><i class="far fa-calendar me-2"></i>{{ $order->created_at->format('M d Y, H:i') }}</span>
            <span style="color:rgba(255,255,255,0.2);">|</span>
            @php
                $sc = ['paid'=>'green','delivered'=>'green','pending'=>'amber','failed'=>'red','refunded'=>'blue','cancelled'=>'gray'];
            @endphp
            <span class="neo-badge {{ $sc[$order->status] ?? 'gray' }}">{{ ucfirst($order->status) }}</span>
        </div>
    </div>
    <a href="{{ route('admin.orders.index') }}" class="neo-btn-outline"><i class="fas fa-arrow-left"></i> All Orders</a>
</div>

<div class="row g-4">

    {{-- LEFT: Timeline + Order Items --}}
    <div class="col-lg-8">

        {{-- Visual Timeline --}}
        <div class="bento-box mb-4">
            <div class="bento-header"><i class="fas fa-route" style="color:#A78BFA;"></i> Order Timeline</div>
            <ul class="timeline">
                @foreach($timeline as $step)
                @php
                    $dotClass = $step['at']
                        ? ($step['failed'] ?? false ? 'failed' : 'done')
                        : ($loop->first ? 'done' : 'pending');
                @endphp
                <li class="timeline-item">
                    <div class="timeline-dot {{ $dotClass }}">
                        <i class="fas {{ $step['icon'] }}"></i>
                    </div>
                    <div class="timeline-label">{{ $step['label'] }}</div>
                    <div class="timeline-meta">
                        @if($step['at'])
                            {{ $step['at']->format('M d Y, H:i') }}
                        @else
                            Awaiting...
                        @endif
                    </div>
                </li>
                @endforeach
            </ul>
        </div>

        {{-- Order Items --}}
        <div class="bento-box mb-4" style="padding-bottom: 0;">
            <div class="bento-header"><i class="fas fa-box" style="color:#34D399;"></i> Items ({{ $order->items->count() }})</div>
            <div class="table-responsive">
                <table class="neo-table">
                    <thead><tr><th>Product</th><th>Vendor</th><th>Qty</th><th>Price</th><th>Total</th><th>Delivery</th></tr></thead>
                    <tbody>
                        @foreach($order->items as $item)
                        @php $deliveries = $item->deliveries ?? collect(); @endphp
                        <tr>
                            <td>
                                <div style="font-weight:700;color:var(--ad-text);font-size:14px;">{{ $item->product?->title ?? '—' }}</div>
                                <div style="font-size:11px;color:var(--ad-text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-top:4px;">{{ ucfirst($item->product?->delivery_method ?? '') }}</div>
                            </td>
                            <td><span style="color:var(--ad-text);">{{ $item->vendor?->vendorProfile?->brand_name ?? '—' }}</span></td>
                            <td><span style="color:var(--ad-text-muted);">{{ $item->quantity }}</span></td>
                            <td><span style="color:var(--ad-text-muted);">${{ number_format($item->unit_price, 2) }}</span></td>
                            <td><span style="font-weight:800;color:var(--ad-text);">${{ number_format($item->subtotal, 2) }}</span></td>
                            <td>
                                @foreach($deliveries as $d)
                                    @if($d->status === 'delivered')    <span class="neo-badge green">Delivered</span>
                                    @elseif($d->status === 'failed')   <span class="neo-badge red">Failed</span>
                                    @else                               <span class="neo-badge amber">Pending</span>
                                    @endif
                                @endforeach
                                @if($deliveries->isEmpty())<span class="neo-badge gray">No record</span>@endif
                            </td>
                        </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>

        {{-- Delivery Details --}}
        @php $allDeliveries = $order->items->flatMap(fn($i) => $i->deliveries ?? collect()); @endphp
        @if($allDeliveries->isNotEmpty())
        <div class="bento-box" style="padding-bottom: 0;">
            <div class="bento-header"><i class="fas fa-satellite-dish" style="color:#38BDF8;"></i> Delivery Records</div>
            <div class="table-responsive">
                <table class="neo-table">
                    <thead><tr><th>Type</th><th>Status</th><th>Payload</th><th>Retries</th><th>Created</th></tr></thead>
                    <tbody>
                        @foreach($allDeliveries as $d)
                        <tr @if($d->isFailed()) style="box-shadow: inset 3px 0 0 #EF4444;" @endif>
                            <td><span class="neo-badge gray">{{ ucfirst(str_replace('_',' ',$d->delivery_type)) }}</span></td>
                            <td>
                                @if($d->isDelivered())  <span class="neo-badge green">Delivered</span>
                                @elseif($d->isFailed()) <span class="neo-badge red">Failed</span>
                                @else                   <span class="neo-badge amber">Pending</span>
                                @endif
                            </td>
                            <td>
                                @if($d->delivery_type === 'download')
                                    <span style="font-size:12px;color:#818CF8;font-weight:600;"><i class="fas fa-link me-1"></i>Signed URL</span>
                                @else
                                    <code style="font-size:11px;color:#9CA3AF;background:rgba(255,255,255,0.05);padding:4px 8px;border-radius:6px;">{{ Str::limit($d->delivered_content ?? '—', 40) }}</code>
                                @endif
                                @if($d->failure_reason)
                                    <div style="font-size:11px;color:#F87171;margin-top:6px;background:rgba(239,68,68,0.1);padding:4px 8px;border-radius:6px;display:inline-block;">
                                        <i class="fas fa-exclamation-circle me-1"></i>{{ $d->failure_reason }}
                                    </div>
                                @endif
                            </td>
                            <td><span style="color:#9CA3AF;">{{ $d->retry_count }}</span></td>
                            <td><span style="font-size:12px;color:#9CA3AF;">{{ $d->created_at->format('M d, H:i') }}</span></td>
                        </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
        @endif
    </div>

    {{-- RIGHT: Customer Info + Actions --}}
    <div class="col-lg-4">

        {{-- Order Summary --}}
        <div class="bento-box mb-4">
            <div class="bento-header"><i class="fas fa-receipt" style="color:#FBBF24;"></i> Order Summary</div>
            <div class="info-row">
                <span class="info-label">Subtotal</span>
                <span class="info-value">${{ number_format($order->subtotal ?? $order->total_amount, 2) }}</span>
            </div>
            @if($order->discount_amount > 0)
            <div class="info-row">
                <span class="info-label">Discount</span>
                <span class="info-value" style="color:#34D399;">-${{ number_format($order->discount_amount, 2) }}</span>
            </div>
            @endif
            <div class="info-row" style="border-top:2px solid rgba(255,255,255,0.1); margin-top:8px; padding-top:20px;">
                <span class="info-label" style="color:#E2E8F0;">Total</span>
                <span class="info-value" style="font-size:24px; color:#34D399;">${{ number_format($order->total_amount, 2) }}</span>
            </div>
            <div class="info-row" style="margin-top:8px;">
                <span class="info-label">Payment</span>
                <span class="info-value">{{ $order->payment_method ?? 'N/A' }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Gateway Ref</span>
                <span class="info-value" style="font-family:monospace; font-size:12px; color:#818CF8;">{{ $order->gateway_transaction_id ?? '—' }}</span>
            </div>
        </div>

        {{-- Customer Info --}}
        <div class="bento-box mb-4">
            <div class="bento-header"><i class="fas fa-user" style="color:#38BDF8;"></i> Customer</div>
            <div style="display:flex; align-items:center; gap:16px; margin-bottom:16px;">
                <div style="width:48px;height:48px;border-radius:12px;background:rgba(56,189,248,0.1);color:#38BDF8;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;">
                    {{ substr($order->customer->name ?? 'G', 0, 1) }}
                </div>
                <div>
                    <div style="font-weight:700;color:var(--ad-text);font-size:15px;">{{ $order->customer->name ?? 'Guest' }}</div>
                    <div style="font-size:13px;color:var(--ad-text-muted);">{{ $order->customer_email ?? $order->customer->email ?? '—' }}</div>
                </div>
            </div>
        </div>

        {{-- ── Actions ── --}}

        {{-- Force Redeliver --}}
        @if($order->isPaid() && !in_array($order->status, ['cancelled','refunded']))
        <div class="bento-box mb-4" style="border:1px solid rgba(99,102,241,0.2); box-shadow:0 0 20px rgba(99,102,241,0.05);">
            <div class="bento-header" style="color:#818CF8; border-bottom-color:rgba(99,102,241,0.1);"><i class="fas fa-rotate-right"></i> Force Re-deliver</div>
            <p style="font-size:12px;color:var(--ad-text-muted);margin-bottom:16px;line-height:1.5;">Deletes existing delivery records and re-generates digital assets. Customer email will be re-sent.</p>
            <form method="POST" action="{{ route('admin.orders.redeliver', $order->id) }}"
                  onsubmit="return confirm('Force re-deliver this order? Existing delivery tokens will be revoked.')">
                @csrf
                <button type="submit" class="neo-btn-indigo">
                    <i class="fas fa-paper-plane"></i> Force Re-deliver
                </button>
            </form>
        </div>
        @endif

        {{-- Cancel Order --}}
        @if(!in_array($order->status, ['cancelled','delivered','refunded']))
        <div class="bento-box" style="border:1px solid rgba(239,68,68,0.2); box-shadow:0 0 20px rgba(239,68,68,0.05);">
            <div class="bento-header" style="color:#F87171; border-bottom-color:rgba(239,68,68,0.1);"><i class="fas fa-ban"></i> Cancel Order</div>
            <form method="POST" action="{{ route('admin.orders.cancel', $order->id) }}">
                @csrf
                <div style="margin-bottom:16px;">
                    <label style="font-size:11px;font-weight:700;color:#FCA5A5;text-transform:uppercase;margin-bottom:8px;display:block;">Log Note <span class="text-danger">*</span></label>
                    <textarea name="log_note" class="neo-textarea" rows="3" required placeholder="Reason for cancellation (required)..."></textarea>
                </div>
                <button type="submit" class="neo-btn-danger" onclick="return confirm('Cancel this order? This action is logged.')">
                    <i class="fas fa-ban"></i> Cancel Order
                </button>
            </form>
        </div>
        @endif
    </div>
</div>
@endsection
