@extends('layouts.admin')
@section('page_title', 'Orders & Fulfillment')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    
    /* ── BENTO BOX ── */
    .bento-box {
        background: var(--ad-bg-card); border-radius: 20px; border: 1px solid var(--ad-border);
        box-shadow: var(--ad-shadow);
        padding: 22px; margin-bottom: 24px; position: relative; overflow: hidden;
    }
    .bento-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px solid var(--ad-border); }
    .bento-title { font-size: 14px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── SUMMARY KPI CARDS ── */
    .summary-card {
        background: var(--ad-bg-card); border: 1px solid var(--ad-border); border-radius: 16px;
        padding: 18px 20px; height: 100%; transition: transform 0.2s, border-color 0.2s;
    }
    .summary-card:hover { transform: translateY(-2px); border-color: var(--ad-accent); }
    .sc-lbl { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 6px; }
    .sc-val { font-size: 24px; font-weight: 800; color: var(--ad-text); line-height: 1.1; }
    .sc-sub { font-size: 11.5px; color: var(--ad-text-muted); margin-top: 6px; }

    /* ── BUTTONS & INPUTS ── */
    .neo-btn-outline {
        background: var(--ad-input-bg); color: var(--ad-text); font-size: 12.5px; font-weight: 600;
        padding: 8px 16px; border-radius: 10px; border: 1px solid var(--ad-border);
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none;
    }
    .neo-btn-outline:hover { background: var(--ad-hover-bg); color: var(--ad-text); }
    .neo-btn-primary {
        background: var(--ad-accent); color: #FFFFFF; font-size: 12.5px; font-weight: 700;
        padding: 8px 16px; border-radius: 10px; border: none; transition: all 0.2s; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none;
    }
    .neo-btn-primary:hover { opacity: 0.92; color: #FFFFFF; }
    .neo-input {
        background: var(--ad-input-bg); border: 1px solid var(--ad-input-border); border-radius: 10px;
        padding: 7px 14px; color: var(--ad-text); font-size: 13px; font-family: inherit;
    }
    .neo-input:focus { outline: none; border-color: var(--ad-accent); }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -22px; padding: 0 22px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 800px; }
    .neo-table th { 
        font-size: 10px; font-weight: 700; color: var(--ad-table-th); text-transform: uppercase; letter-spacing: 1px; 
        padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap;
    }
    .neo-table td { 
        padding: 13px 14px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle;
    }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    /* ── BADGES ── */
    .badge-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; white-space: nowrap; }
    .badge-success { background: rgba(16,185,129,0.15); color: #10B981; border: 1px solid rgba(16,185,129,0.25); }
    .badge-amber   { background: rgba(245,158,11,0.15); color: #F59E0B; border: 1px solid rgba(245,158,11,0.25); }
    .badge-red     { background: rgba(239,68,68,0.15); color: #EF4444; border: 1px solid rgba(239,68,68,0.25); }
    .badge-indigo  { background: rgba(99,102,241,0.15); color: var(--ad-accent); border: 1px solid rgba(99,102,241,0.25); }
    .badge-gray    { background: var(--ad-input-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border); }
</style>
@endpush

@section('admin_content')

{{-- Header --}}
<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-receipt" style="color:#10B981;"></i> Orders & Fulfillment</h1>
        <p class="text-muted m-0 mt-1" style="font-size: 12px;">Detailed fulfillment audit, digital asset delivery latency & payment method distribution.</p>
    </div>
    <div class="d-flex align-items-center gap-2">
        <a href="{{ request()->fullUrlWithQuery(['export' => 'csv']) }}" class="neo-btn-outline">
            <i class="fas fa-file-csv text-success"></i> Export CSV
        </a>
        <a href="{{ route('admin.dashboard') }}" class="neo-btn-outline">
            <i class="fas fa-arrow-left"></i> Back to Dashboard
        </a>
    </div>
</div>

{{-- Date Presets --}}
@include('admin.reports.partials.date-selector')

{{-- Summary KPI Cards --}}
<div class="row g-3 mb-4">
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Total Orders Logged</div>
            <div class="sc-val">{{ number_format($summary['total_orders']) }}</div>
            <div class="sc-sub"><i class="fas fa-receipt text-primary me-1"></i> Across all transaction states</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Paid & Delivered Orders</div>
            <div class="sc-val" style="color:#10B981;">{{ number_format($summary['paid_orders']) }}</div>
            <div class="sc-sub"><i class="fas fa-check-circle text-success me-1"></i> {{ $summary['total_orders'] > 0 ? round(($summary['paid_orders'] / $summary['total_orders']) * 100, 1) : 0 }}% completion rate</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Total Completed Value</div>
            <div class="sc-val" style="color:var(--ad-accent);">${{ number_format($summary['total_gmv'], 2) }}</div>
            <div class="sc-sub"><i class="fas fa-coins text-info me-1"></i> Settled gross sales</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Pending / Disputed</div>
            <div class="sc-val" style="color:#F59E0B;">{{ number_format($summary['pending_cnt']) }} / {{ number_format($summary['refunded_cnt']) }}</div>
            <div class="sc-sub text-warning"><i class="fas fa-clock me-1"></i> Requires queue monitoring</div>
        </div>
    </div>
</div>

{{-- Analytics Split: Doughnut + Payment Method Matrix --}}
<div class="row g-4 mb-4 align-items-stretch">
    
    {{-- Doughnut chart --}}
    <div class="col-lg-4">
        <div class="bento-box h-100">
            <div class="bento-header">
                <span class="bento-title"><i class="fas fa-chart-pie text-emerald-400"></i> Status Breakdown</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:center;min-height:220px;">
                @if($statusChart['labels']->isEmpty())
                    <div style="text-align:center;padding:24px;">
                        <i class="fas fa-chart-pie mb-3" style="font-size:32px;color:var(--ad-text-muted);"></i>
                        <div style="color:var(--ad-text-muted);font-size:13px;">No order data</div>
                    </div>
                @else
                    <canvas id="statusChart" width="220" height="220" style="max-width:220px;"></canvas>
                @endif
            </div>
        </div>
    </div>

    {{-- Status x Payment Matrix --}}
    <div class="col-lg-8">
        <div class="bento-box h-100">
            <div class="bento-header">
                <span class="bento-title"><i class="fas fa-table-cells" style="color:var(--ad-accent);"></i> Status &times; Payment Matrix</span>
            </div>
            <div class="table-responsive">
                <table class="neo-table">
                    <thead><tr><th>Status</th><th>Payment Gateway</th><th>Orders Count</th><th>Settled Volume</th></tr></thead>
                    <tbody>
                        @forelse($byStatus as $status => $rows)
                        @php $sc = ['paid'=>'badge-success','delivered'=>'badge-success','pending'=>'badge-amber','failed'=>'badge-red','refunded'=>'badge-indigo','cancelled'=>'badge-gray']; @endphp
                        @foreach($rows as $j => $row)
                        <tr @if($j === 0) style="border-top:1px solid var(--ad-border);" @endif>
                            <td>
                                @if($j === 0)
                                    <span class="badge-pill {{ $sc[$status] ?? 'badge-gray' }}">{{ ucfirst($status) }}</span>
                                @endif
                            </td>
                            <td><span style="font-size:12.5px;color:var(--ad-text);font-weight:600;">{{ strtoupper($row->payment_method ?: 'STRIPE') }}</span></td>
                            <td><span style="font-weight:700;color:var(--ad-text);">{{ number_format($row->cnt) }}</span></td>
                            <td><span style="color:#10B981;font-weight:700;">${{ number_format($row->total, 2) }}</span></td>
                        </tr>
                        @endforeach
                        @empty
                        <tr>
                            <td colspan="4" style="text-align:center;padding:32px 16px;color:var(--ad-text-muted);">No order payment records found for this period.</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>

</div>

{{-- Search & Status Filter Toolbar --}}
<div class="bento-box mb-4 py-3">
    <form method="GET" action="{{ route('admin.reports.orders') }}" class="d-flex flex-wrap align-items-center gap-3">
        <input type="hidden" name="preset" value="{{ $preset }}">
        @if(request('from')) <input type="hidden" name="from" value="{{ request('from') }}"> @endif
        @if(request('to')) <input type="hidden" name="to" value="{{ request('to') }}"> @endif

        <div style="flex:1; min-width: 220px;">
            <input type="text" name="search" value="{{ $search }}" class="neo-input w-100" placeholder="Search Order #, customer name or email...">
        </div>

        <div style="width: 180px;">
            <select name="status" class="neo-input w-100">
                <option value="">All Statuses</option>
                <option value="paid" {{ $statusFilter === 'paid' ? 'selected' : '' }}>Paid</option>
                <option value="pending" {{ $statusFilter === 'pending' ? 'selected' : '' }}>Pending</option>
                <option value="delivered" {{ $statusFilter === 'delivered' ? 'selected' : '' }}>Delivered</option>
                <option value="refunded" {{ $statusFilter === 'refunded' ? 'selected' : '' }}>Refunded</option>
                <option value="failed" {{ $statusFilter === 'failed' ? 'selected' : '' }}>Failed</option>
            </select>
        </div>

        <button type="submit" class="neo-btn-primary">
            <i class="fas fa-filter"></i> Apply Filter
        </button>

        @if($search || $statusFilter)
            <a href="{{ route('admin.reports.orders', ['preset' => $preset]) }}" class="neo-btn-outline">
                <i class="fas fa-rotate-left"></i> Reset
            </a>
        @endif
    </form>
</div>

{{-- Itemized Order Fulfillment Log Table --}}
<div class="bento-box" style="padding-bottom:0;">
    <div class="bento-header">
        <span class="bento-title">
            <i class="fas fa-list-check" style="color:#10B981;"></i> Itemized Order Fulfillment Log
        </span>
        <span class="text-muted" style="font-size:12px;">Showing {{ $orders->firstItem() ?? 0 }}–{{ $orders->lastItem() ?? 0 }} of {{ $orders->total() }}</span>
    </div>

    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Order #</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Product & Strategy</th>
                    <th>Total</th>
                    <th>Gateway</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                @forelse($orders as $ord)
                @php
                    $firstItem = $ord->items->first();
                    $prodCount = $ord->items->count();
                @endphp
                <tr>
                    <td>
                        <a href="{{ route('admin.orders.show', $ord->id) }}" class="fw-bold font-monospace" style="color:var(--ad-accent); text-decoration:none;">
                            #{{ $ord->order_number ?? str_pad($ord->id, 6, '0', STR_PAD_LEFT) }}
                        </a>
                    </td>
                    <td><span style="font-size:12px;color:var(--ad-text-muted);">{{ $ord->created_at->format('M d, Y H:i') }}</span></td>
                    <td>
                        <div class="fw-bold text-truncate" style="max-width: 160px; color: var(--ad-text);">{{ $ord->customer?->name ?? 'Guest Buyer' }}</div>
                        <div class="text-muted text-truncate" style="max-width: 160px; font-size: 11px;">{{ $ord->customer?->email ?? $ord->guest_email }}</div>
                    </td>
                    <td>
                        <div class="text-truncate" style="max-width: 180px; font-size: 12.5px; color: var(--ad-text);">
                            {{ $firstItem?->product?->title ?? 'Digital Asset' }}
                            @if($prodCount > 1) <span class="badge bg-dark border text-muted">+{{ $prodCount - 1 }}</span> @endif
                        </div>
                        <span class="badge-pill badge-indigo" style="font-size:10px; padding: 2px 6px;">
                            {{ ucwords(str_replace('_',' ', $firstItem?->product?->product_type ?? 'instant')) }}
                        </span>
                    </td>
                    <td><span class="fw-bold" style="color:var(--ad-text); font-size:13.5px;">${{ number_format($ord->total_amount, 2) }}</span></td>
                    <td><span class="badge-pill badge-gray">{{ strtoupper($ord->payment_method ?? 'STRIPE') }}</span></td>
                    <td>
                        @if($ord->status === 'paid' || $ord->status === 'delivered')
                            <span class="badge-pill badge-success"><i class="fas fa-check"></i> {{ ucfirst($ord->status) }}</span>
                        @elseif($ord->status === 'pending')
                            <span class="badge-pill badge-amber"><i class="fas fa-clock"></i> Pending</span>
                        @elseif($ord->status === 'refunded')
                            <span class="badge-pill badge-gray">Refunded</span>
                        @else
                            <span class="badge-pill badge-red">{{ ucfirst($ord->status) }}</span>
                        @endif
                    </td>
                    <td>
                        <a href="{{ route('admin.orders.show', $ord->id) }}" class="btn-action-sm">
                            <i class="fas fa-eye"></i> View Order
                        </a>
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="8" style="text-align:center;padding:48px 24px;">
                        <div style="width:60px;height:60px;border-radius:16px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:22px;border:1px solid var(--ad-border);">
                            <i class="fas fa-receipt"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:14px;margin-bottom:4px;">No Orders Matching Criteria</div>
                        <div style="color:var(--ad-text-muted);font-size:12.5px;">No order fulfillment records match your filter parameters for this period.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    @if($orders->hasPages())
    <div class="d-flex justify-content-between align-items-center py-3 px-2 border-top" style="border-color:var(--ad-border)!important;">
        <span class="text-muted" style="font-size: 12px;">Showing {{ $orders->firstItem() }} to {{ $orders->lastItem() }} of {{ $orders->total() }} entries</span>
        <div>{{ $orders->links() }}</div>
    </div>
    @endif
</div>

@endsection

@push('scripts')
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<script>
@if(!$statusChart['labels']->isEmpty())
let statusChartInst = null;

function renderStatusDoughnut() {
    const isLight = document.documentElement.classList.contains('light-mode');
    const textColor = isLight ? '#64748B' : '#9CA3AF';
    const tooltipBg = isLight ? '#FFFFFF' : '#111827';
    const tooltipText = isLight ? '#0F172A' : '#F8FAFC';
    const tooltipBorder = isLight ? '#CBD5E1' : 'rgba(255,255,255,0.1)';
    const doughnutBorder = isLight ? '#FFFFFF' : '#111827';

    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color       = textColor;

    const statusColors = {
        Paid:'#10B981', Delivered:'#059669', Pending:'#F59E0B',
        Failed:'#EF4444', Refunded:'#6366F1', Cancelled:'#6B7280'
    };

    const el = document.getElementById('statusChart');
    if (!el) return;
    if (statusChartInst) statusChartInst.destroy();

    const labels = {!! json_encode($statusChart['labels']) !!};
    const data   = {!! json_encode($statusChart['data']) !!};
    const bgColors = labels.map(l => statusColors[l] || '#6B7280');

    statusChartInst = new Chart(el, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: bgColors,
                borderWidth: 2,
                borderColor: doughnutBorder,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '72%',
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: tooltipBg,
                    titleColor: tooltipText,
                    bodyColor: tooltipText,
                    borderColor: tooltipBorder,
                    borderWidth: 1,
                    padding: 10
                }
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', renderStatusDoughnut);
window.addEventListener('admin-theme-changed', renderStatusDoughnut);
@endif
</script>
@endpush
