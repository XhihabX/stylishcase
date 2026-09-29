@extends('layouts.admin')
@section('page_title', 'Delivery Monitor')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; margin-top: 4px; }
    
    /* ── BENTO BOX ── */
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 20px;
        border: 1px solid var(--ad-border);
        box-shadow: var(--ad-card-shadow, 0 4px 20px rgba(0,0,0,0.08));
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }
    .bento-header {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border);
    }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── STAT PILLS ── */
    .stat-pill { display:flex; align-items:center; gap:16px; padding:20px; border-radius:16px; background: var(--ad-hover-bg); border:1px solid var(--ad-border); position:relative; overflow:hidden; }
    .stat-pill::before { content:''; position:absolute; top:0; left:0; width:4px; height:100%; }
    .stat-pill.pending::before { background:#3B82F6; }
    .stat-pill.delivered::before { background:#10B981; }
    .stat-pill.failed::before { background:#EF4444; }
    .stat-pill.total::before { background:#8B5CF6; }
    .stat-pill__icon { width:48px; height:48px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; }
    .stat-pill__label { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color: var(--ad-text-muted); margin-bottom:4px; }
    .stat-pill__value { font-size:24px; font-weight:800; color: var(--ad-text); line-height:1; }

    /* ── FORM ELEMENTS ── */
    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input, .neo-select {
        width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 12px;
        padding: 10px 16px; color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif; transition: all 0.2s;
    }
    .neo-select option { background: var(--ad-bg-card); color: var(--ad-text); }
    .neo-input:focus, .neo-select:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-bg-card); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
    
    /* ── BUTTONS ── */
    .neo-btn-primary {
        background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700;
        padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none;
    }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline {
        background: var(--ad-hover-bg); color: var(--ad-text); font-size: 13px; font-weight: 600;
        padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none;
    }
    .neo-btn-outline:hover { background: var(--ad-border); color: var(--ad-text); }

    .neo-btn-sm { padding: 6px 12px; font-size: 11px; border-radius: 8px; }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -24px; padding: 0 24px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 800px; }
    .neo-table th { 
        font-size: 10px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; 
        padding: 0 16px 16px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap;
    }
    .neo-table td { 
        padding: 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s;
    }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }
    
    /* ── BADGES ── */
    .neo-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .neo-badge.green   { background: rgba(16,185,129,0.15); color: #10B981; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .neo-badge.amber   { background: rgba(245,158,11,0.15); color: #F59E0B; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }
    .neo-badge.red     { background: rgba(239,68,68,0.15); color: #EF4444; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }
    .neo-badge.gray    { background: var(--ad-hover-bg); color: var(--ad-text-muted); box-shadow: inset 0 0 0 1px var(--ad-border); }

    /* ── PAGINATION ── */
    .pagination { margin: 0; display: flex; gap: 4px; }
    .page-item .page-link { background: var(--ad-hover-bg); border: 1px solid var(--ad-border); color: var(--ad-text-muted); border-radius: 8px; font-size: 13px; font-weight: 600; }
    .page-item.active .page-link { background: linear-gradient(135deg, #6366F1, #8B5CF6); border-color: transparent; color: #fff; }
    .page-item.disabled .page-link { opacity: 0.5; background: transparent; }
    .page-item .page-link:hover:not(.active) { background: var(--ad-border); color: var(--ad-text); }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-satellite-dish" style="color:#A78BFA;"></i> Delivery Monitor</h1>
        <p class="page-subtitle">Real-time payload status across all order items</p>
    </div>
    <a href="{{ route('admin.orders.index') }}" class="neo-btn-outline"><i class="fas fa-arrow-left"></i> Orders</a>
</div>

{{-- ─── Stat Pills ──────────────────────────────────────────────────────────── --}}
<div class="row g-3 mb-4">
    <div class="col-6 col-md-3">
        <div class="stat-pill pending">
            <div class="stat-pill__icon" style="background:rgba(59,130,246,0.1);color:#60A5FA;"><i class="fas fa-clock"></i></div>
            <div><div class="stat-pill__label">Pending</div><div class="stat-pill__value">{{ $stats['pending'] }}</div></div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="stat-pill delivered">
            <div class="stat-pill__icon" style="background:rgba(16,185,129,0.1);color:#34D399;"><i class="fas fa-check-circle"></i></div>
            <div><div class="stat-pill__label">Delivered</div><div class="stat-pill__value">{{ $stats['delivered'] }}</div></div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="stat-pill failed" @if($stats['failed'] > 0) style="border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.05);" @endif>
            <div class="stat-pill__icon" style="background:rgba(239,68,68,0.1);color:#F87171;"><i class="fas fa-exclamation-circle"></i></div>
            <div><div class="stat-pill__label">Failed</div><div class="stat-pill__value" @if($stats['failed'] > 0) style="color:#F87171;" @endif>{{ $stats['failed'] }}</div></div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="stat-pill total">
            <div class="stat-pill__icon" style="background:rgba(139,92,246,0.1);color:#A78BFA;"><i class="fas fa-layer-group"></i></div>
            <div><div class="stat-pill__label">Total</div><div class="stat-pill__value">{{ $stats['total'] }}</div></div>
        </div>
    </div>
</div>

{{-- ─── Filters ─────────────────────────────────────────────────────────────── --}}
<div class="bento-box mb-4">
    <form method="GET" action="{{ route('admin.deliveries.index') }}" class="row g-3 align-items-end">
        <div class="col-md-5">
            <div style="position:relative;">
                <i class="fas fa-search" style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:#6B7280;font-size:13px;"></i>
                <input type="text" name="search" value="{{ request('search') }}" placeholder="Search by Order ID..."
                       class="neo-input" style="padding-left:38px;">
            </div>
        </div>
        <div class="col-md-3">
            <select name="status" class="neo-select">
                <option value="">All Statuses</option>
                <option value="pending"   {{ request('status') === 'pending'   ? 'selected' : '' }}>Pending</option>
                <option value="delivered" {{ request('status') === 'delivered' ? 'selected' : '' }}>Delivered</option>
                <option value="failed"    {{ request('status') === 'failed'    ? 'selected' : '' }}>Failed ⚠</option>
            </select>
        </div>
        <div class="col-md-2"><button type="submit" class="neo-btn-primary w-100"><i class="fas fa-search"></i> Filter</button></div>
        <div class="col-md-2"><a href="{{ route('admin.deliveries.index') }}" class="neo-btn-outline w-100">Clear</a></div>
    </form>
</div>

{{-- ─── Delivery Table ───────────────────────────────────────────────────────── --}}
<div class="bento-box">
    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th style="width:4px;padding:0;"></th>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Product</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Retries</th>
                    <th>Failure Reason</th>
                    <th>Date</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                @forelse($deliveries as $delivery)
                @php $isFailed = $delivery->isFailed(); @endphp
                <tr>
                    <td style="padding:0;border-left:3px solid {{ $isFailed ? '#EF4444' : 'transparent' }};"></td>
                    <td>
                        <a href="{{ route('admin.orders.show', $delivery->orderItem->order_id ?? '#') }}"
                           style="font-family:monospace;font-weight:700;color:#818CF8;text-decoration:none;">
                            {{ $delivery->orderItem?->order?->order_number ?? '—' }}
                        </a>
                    </td>
                    <td>
                        <div style="font-size:13px;font-weight:600;color:var(--ad-text);">{{ $delivery->orderItem?->order?->customer?->name ?? 'Guest' }}</div>
                        <div style="font-size:11px;color:var(--ad-text-muted);">{{ $delivery->orderItem?->order?->customer_email ?? '' }}</div>
                    </td>
                    <td style="max-width:180px;">
                        <div style="font-size:13px;font-weight:600;color:var(--ad-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                            {{ $delivery->orderItem?->product?->title ?? '—' }}
                        </div>
                    </td>
                    <td><span class="neo-badge gray">{{ ucfirst(str_replace('_',' ',$delivery->delivery_type)) }}</span></td>
                    <td>
                        @if($delivery->isDelivered())  <span class="neo-badge green"><i class="fas fa-check me-1"></i>Delivered</span>
                        @elseif($isFailed)             <span class="neo-badge red"><i class="fas fa-times me-1"></i>Failed</span>
                        @else                          <span class="neo-badge amber"><i class="fas fa-clock me-1"></i>Pending</span>
                        @endif
                    </td>
                    <td>
                        @if($delivery->retry_count > 0)
                            <span class="neo-badge amber">{{ $delivery->retry_count }}x</span>
                        @else
                            <span style="color:var(--ad-text-muted);font-size:12px;">—</span>
                        @endif
                    </td>
                    <td>
                        @if($delivery->failure_reason)
                            <span style="font-size:11px;color:#EF4444;max-width:180px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"
                                  title="{{ $delivery->failure_reason }}">
                                {{ $delivery->failure_reason }}
                            </span>
                        @else
                            <span style="color:var(--ad-text-muted);font-size:12px;">—</span>
                        @endif
                    </td>
                    <td style="font-size:12px;color:var(--ad-text-muted);white-space:nowrap;">{{ $delivery->created_at->format('d M, H:i') }}</td>
                    <td>
                        @if($isFailed)
                        {{-- INSTANT RETRY BUTTON --}}
                        <form method="POST" action="{{ route('admin.deliveries.retry', $delivery->id) }}"
                              style="display:inline;margin:0;">
                            @csrf
                            <button type="submit"
                                    class="neo-btn-outline neo-btn-sm"
                                    style="border-color:rgba(239,68,68,0.3);color:#EF4444;"
                                    onclick="return confirm('Retry delivery for this order item?')">
                                <i class="fas fa-rotate-right"></i> Retry
                            </button>
                        </form>
                        @else
                            <span style="color:var(--ad-text-muted);font-size:12px;">—</span>
                        @endif
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="10" style="text-align:center;padding:48px 24px;">
                        <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-hover-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;">
                            <i class="fas fa-satellite-dish"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No delivery records found</div>
                        <div style="color:var(--ad-text-muted);font-size:13px;">Nothing matches your criteria.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>
    
    @if($deliveries->hasPages())
    <div style="display:flex; justify-content:flex-end; margin-top:20px;">
        {{ $deliveries->links() }}
    </div>
    @endif
</div>
@endsection
