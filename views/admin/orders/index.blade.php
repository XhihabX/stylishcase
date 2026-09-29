@extends('layouts.admin')
@section('page_title', 'Orders & Fulfillment Operations')

@push('styles')
<style>
    .kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 20px; }
    .kpi-card {
        background: var(--ad-bg-card); border-radius: 12px; padding: 14px 18px;
        border: 1px solid var(--ad-border); position: relative; overflow: hidden;
        transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .kpi-card:hover { transform: translateY(-2px); border-color: var(--ad-accent); }
    .kpi-icon {
        width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
        font-size: 15px; margin-bottom: 10px;
    }
    .kpi-val { font-size: 22px; font-weight: 800; color: var(--ad-text); line-height: 1; letter-spacing: -0.5px; }
    .kpi-lbl { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 0.6px; margin-top: 5px; }

    /* Filter tabs */
    .filter-tabs {
        display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px; border-bottom: 1px solid var(--ad-border);
        margin-bottom: 20px;
    }
    .filter-tab {
        padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 700; text-decoration: none;
        color: var(--ad-text-muted); background: transparent; transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px;
        border: 1px solid transparent; white-space: nowrap;
    }
    .filter-tab:hover { color: var(--ad-text); background: var(--ad-hover-bg); }
    .filter-tab.active {
        color: #fff; background: var(--ad-accent); border-color: var(--ad-accent);
        box-shadow: 0 2px 8px rgba(99,102,241,0.25);
    }
    .filter-tab .badge-count {
        background: rgba(0,0,0,0.15); font-size: 10px; padding: 2px 7px; border-radius: 20px;
    }
    .filter-tab.active .badge-count {
        background: rgba(255,255,255,0.25); color: #fff;
    }

    .neo-table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--ad-table-th); padding: 12px 14px; font-weight: 700; border-bottom: 1px solid var(--ad-border); }
    .neo-table td { padding: 12px 14px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }

    .action-btn-circle {
        width: 32px; height: 32px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
        background: var(--ad-hover-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border);
        transition: all 0.2s ease; text-decoration: none; font-size: 12px;
    }
    .action-btn-circle:hover { background: rgba(99,102,241,0.2); color: var(--ad-accent); border-color: var(--ad-accent); }
</style>
@endpush

@section('admin_content')
<div class="container-fluid px-0">
    {{-- Header --}}
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
            <h1 class="h3 fw-bold mb-1 d-flex align-items-center gap-2" style="color: var(--ad-text);">
                <i class="fas fa-shopping-cart text-indigo"></i> Orders & Delivery Engine
            </h1>
            <p class="small mb-0" style="color: var(--ad-text-muted);">Track platform checkouts, digital fulfillment payloads, license releases, and customer receipts.</p>
        </div>
        <div class="d-flex gap-2">
            <a href="{{ route('admin.deliveries.index') }}" class="btn btn-outline-info btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
                <i class="fas fa-satellite-dish"></i> Delivery Monitor
            </a>
        </div>
    </div>

    {{-- Main Bento Card --}}
    <div class="card bento-card p-4">
        {{-- Status Filter Tabs --}}
        <div class="filter-tabs">
            <a href="{{ route('admin.orders.index', array_merge(request()->except('tab', 'page'), ['tab' => 'all'])) }}"
               class="filter-tab {{ $statusTab === 'all' ? 'active' : '' }}">
                <i class="fas fa-list"></i> All Orders <span class="badge-count">{{ $counts['all'] }}</span>
            </a>
            <a href="{{ route('admin.orders.index', array_merge(request()->except('tab', 'page'), ['tab' => 'paid'])) }}"
               class="filter-tab {{ $statusTab === 'paid' ? 'active' : '' }}">
                <i class="fas fa-check-circle text-success"></i> Paid & Delivered <span class="badge-count">{{ $counts['paid'] }}</span>
            </a>
            <a href="{{ route('admin.orders.index', array_merge(request()->except('tab', 'page'), ['tab' => 'pending'])) }}"
               class="filter-tab {{ $statusTab === 'pending' ? 'active' : '' }}">
                <i class="fas fa-clock text-warning"></i> Pending Payment <span class="badge-count">{{ $counts['pending'] }}</span>
            </a>
            <a href="{{ route('admin.orders.index', array_merge(request()->except('tab', 'page'), ['tab' => 'refunded'])) }}"
               class="filter-tab {{ $statusTab === 'refunded' ? 'active' : '' }}">
                <i class="fas fa-undo text-danger"></i> Refunded <span class="badge-count">{{ $counts['refunded'] }}</span>
            </a>
            <a href="{{ route('admin.orders.index', array_merge(request()->except('tab', 'page'), ['tab' => 'failed'])) }}"
               class="filter-tab {{ $statusTab === 'failed' ? 'active' : '' }}">
                <i class="fas fa-times-circle text-danger"></i> Failed <span class="badge-count">{{ $counts['failed'] }}</span>
            </a>
            <a href="{{ route('admin.orders.index', array_merge(request()->except('tab', 'page'), ['tab' => 'cancelled'])) }}"
               class="filter-tab {{ $statusTab === 'cancelled' ? 'active' : '' }}">
                <i class="fas fa-ban text-muted"></i> Cancelled <span class="badge-count">{{ $counts['cancelled'] }}</span>
            </a>
        </div>

        {{-- Search Controls --}}
        <form method="GET" action="{{ route('admin.orders.index') }}" class="row g-3 align-items-center mb-4">
            <input type="hidden" name="tab" value="{{ $statusTab }}">
            <div class="col-md-6 col-lg-5">
                <div class="input-group">
                    <span class="input-group-text" style="background: var(--ad-bg-card); border-color: var(--ad-border); color: var(--ad-text-muted);"><i class="fas fa-search"></i></span>
                    <input type="text" name="search" value="{{ request('search') }}" class="form-control" placeholder="Search order reference, customer email, buyer name...">
                </div>
            </div>
            <div class="col-auto">
                <button type="submit" class="btn btn-primary px-3 fw-bold">
                    <i class="fas fa-filter me-1"></i> Filter
                </button>
            </div>
            @if(request('search'))
            <div class="col-auto">
                <a href="{{ route('admin.orders.index', ['tab' => $statusTab]) }}" class="btn btn-outline-secondary">
                    Clear Search
                </a>
            </div>
            @endif
        </form>

        {{-- Table --}}
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Buyer Customer</th>
                        <th>Purchased Item(s)</th>
                        <th>Total Gross</th>
                        <th>Gateway / Method</th>
                        <th>Status</th>
                        <th>Purchased At</th>
                        <th class="text-end">Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($orders as $order)
                    <tr>
                        <td>
                            <a href="{{ route('admin.orders.show', $order->id) }}" class="text-indigo font-monospace fw-bold text-decoration-none">
                                #{{ $order->order_number }}
                            </a>
                        </td>
                        <td>
                            @if($order->customer)
                                <div class="fw-bold" style="color: var(--ad-text);">{{ $order->customer->name }}</div>
                                <div class="small" style="color: var(--ad-text-muted);">{{ $order->customer->email }}</div>
                            @else
                                <div class="fw-bold" style="color: var(--ad-text-muted);">Guest Buyer</div>
                                <div class="small" style="color: var(--ad-text-muted);">{{ $order->guest_email ?? '—' }}</div>
                            @endif
                        </td>
                        <td>
                            @foreach($order->items as $item)
                                <div class="small fw-bold" style="color: var(--ad-text);">
                                    {{ Str::limit($item->product?->title ?? 'Item #' . $item->product_id, 32) }}
                                    <span style="color: var(--ad-text-muted);">(&times;{{ $item->quantity }})</span>
                                </div>
                                <div style="font-size: 11px; color: var(--ad-text-muted);">
                                    Seller: {{ $item->vendor?->vendorProfile?->brand_name ?? 'Merchant' }}
                                </div>
                            @endforeach
                        </td>
                        <td>
                            <div class="fw-bold text-success fs-6">${{ number_format($order->total_amount, 2) }}</div>
                            @if($order->discount_amount > 0)
                                <div class="text-muted small" style="font-size: 11px;">-${{ number_format($order->discount_amount, 2) }} coupon</div>
                            @endif
                        </td>
                        <td>
                            <span class="badge bg-secondary-subtle text-muted text-uppercase px-2 py-1">
                                {{ $order->payment_method ?? 'SSLCommerz' }}
                            </span>
                        </td>
                        <td>
                            @switch($order->status)
                                @case('paid')
                                    <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-check-circle me-1"></i> Paid & Delivered
                                    </span>
                                    @break
                                @case('pending')
                                    <span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-clock me-1"></i> Pending
                                    </span>
                                    @break
                                @case('refunded')
                                    <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-undo me-1"></i> Refunded
                                    </span>
                                    @break
                                @case('failed')
                                    <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-times-circle me-1"></i> Failed
                                    </span>
                                    @break
                                @case('cancelled')
                                    <span class="badge bg-secondary-subtle text-muted border border-secondary-subtle px-2 py-1 rounded-pill">
                                        Cancelled
                                    </span>
                                    @break
                                @default
                                    <span class="badge bg-secondary-subtle text-muted rounded-pill">{{ ucfirst($order->status) }}</span>
                            @endswitch
                        </td>
                        <td>
                            <div class="text-secondary small">{{ $order->created_at->format('M d, Y') }}</div>
                            <div class="text-muted" style="font-size: 11px;">{{ $order->created_at->format('H:i') }} ({{ $order->created_at->diffForHumans() }})</div>
                        </td>
                        <td class="text-end">
                            <a href="{{ route('admin.orders.show', $order->id) }}" class="action-btn-circle" title="View Details & Delivery Payload">
                                <i class="fas fa-arrow-right"></i>
                            </a>
                        </td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="8" class="text-center py-5">
                            <div class="text-muted mb-2"><i class="fas fa-receipt fa-3x opacity-50"></i></div>
                            <div class="fw-bold text-white fs-6">No orders found</div>
                            <div class="text-muted small">No transactions match your query or filter parameters.</div>
                        </td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($orders->hasPages())
        <div class="d-flex justify-content-between align-items-center mt-4 pt-3 border-top border-secondary-subtle">
            <div class="text-muted small">
                Showing {{ $orders->firstItem() }} to {{ $orders->lastItem() }} of {{ $orders->total() }} orders
            </div>
            <div>
                {{ $orders->links() }}
            </div>
        </div>
        @endif
    </div>
</div>
@endsection
