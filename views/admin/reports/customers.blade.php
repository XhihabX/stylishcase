@extends('layouts.admin')
@section('page_title', 'Customer Spending & LTV')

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
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 850px; }
    .neo-table th { 
        font-size: 10px; font-weight: 700; color: var(--ad-table-th); text-transform: uppercase; letter-spacing: 1px; 
        padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap;
    }
    .neo-table td { 
        padding: 13px 14px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle;
    }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    /* ── BADGES & RANKS ── */
    .rank-box {
        width: 28px; height: 28px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
        font-weight: 800; font-size: 12px;
    }
    .rank-1 { background: linear-gradient(135deg,#F59E0B,#D97706); color: #fff; box-shadow: 0 2px 8px rgba(245,158,11,0.3); }
    .rank-2 { background: linear-gradient(135deg,#94A3B8,#64748B); color: #fff; box-shadow: 0 2px 8px rgba(148,163,184,0.3); }
    .rank-3 { background: linear-gradient(135deg,#B4803A,#92672E); color: #fff; box-shadow: 0 2px 8px rgba(180,128,74,0.3); }
    .rank-n { background: var(--ad-input-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border); }

    .badge-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; white-space: nowrap; }
    .badge-indigo { background: rgba(99,102,241,0.12); color: var(--ad-accent); border: 1px solid rgba(99,102,241,0.25); }
    .badge-success { background: rgba(16,185,129,0.12); color: #10B981; border: 1px solid rgba(16,185,129,0.25); }
</style>
@endpush

@section('admin_content')

{{-- Header --}}
<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-users-gear" style="color:#EC4899;"></i> Customer Spending & LTV</h1>
        <p class="text-muted m-0 mt-1" style="font-size: 12px;">Cohort lifetime value, repeat order velocity & customer acquisition tracking.</p>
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
            <div class="sc-lbl">Active Buyers</div>
            <div class="sc-val">{{ number_format($summary['total_buyers']) }}</div>
            <div class="sc-sub"><i class="fas fa-user-check text-primary me-1"></i> Customers with paid orders</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Total Customer LTV</div>
            <div class="sc-val" style="color:#10B981;">${{ number_format($summary['total_ltv'], 2) }}</div>
            <div class="sc-sub"><i class="fas fa-coins text-success me-1"></i> Cumulative customer spend</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Repeat Purchase Rate</div>
            <div class="sc-val" style="color:var(--ad-accent);">{{ $summary['repeat_rate'] }}%</div>
            <div class="sc-sub"><i class="fas fa-repeat text-indigo me-1"></i> Buyers with 2+ completed orders</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Top Customer LTV</div>
            <div class="sc-val text-truncate" style="font-size: 16px; margin-top: 4px;" title="{{ $summary['top_customer']?->name ?? 'N/A' }}">
                {{ $summary['top_customer']?->name ?? 'None' }}
            </div>
            <div class="sc-sub text-pink fw-bold" style="color:#EC4899;">
                ${{ number_format($summary['top_customer']?->lifetime_value ?? 0, 2) }} ({{ $summary['top_customer']?->order_count ?? 0 }} orders)
            </div>
        </div>
    </div>
</div>

{{-- Search Toolbar --}}
<div class="bento-box mb-4 py-3">
    <form method="GET" action="{{ route('admin.reports.customers') }}" class="d-flex flex-wrap align-items-center gap-3">
        <input type="hidden" name="preset" value="{{ $preset }}">
        @if(request('from')) <input type="hidden" name="from" value="{{ request('from') }}"> @endif
        @if(request('to')) <input type="hidden" name="to" value="{{ request('to') }}"> @endif

        <div style="flex:1; min-width: 260px;">
            <input type="text" name="search" value="{{ $search }}" class="neo-input w-100" placeholder="Search customer name or email...">
        </div>

        <button type="submit" class="neo-btn-primary">
            <i class="fas fa-magnifying-glass"></i> Search Customers
        </button>

        @if($search)
            <a href="{{ route('admin.reports.customers', ['preset' => $preset]) }}" class="neo-btn-outline">
                <i class="fas fa-rotate-left"></i> Reset
            </a>
        @endif
    </form>
</div>

{{-- Customer LTV Table --}}
<div class="bento-box" style="padding-bottom:0;">
    <div class="bento-header">
        <span class="bento-title">
            <i class="fas fa-chart-line text-emerald-400"></i> Customer Lifetime Value Cohort
        </span>
        <span class="text-muted" style="font-size:12px;">Showing {{ $ltv->firstItem() ?? 0 }}–{{ $ltv->lastItem() ?? 0 }} of {{ $ltv->total() }}</span>
    </div>

    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Customer Name & Contact</th>
                    <th>Join Date</th>
                    <th>Completed Orders</th>
                    <th>Lifetime Value</th>
                    <th>Average Order Value</th>
                    <th>Last Purchase</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                @forelse($ltv as $i => $customer)
                @php
                    $rank = $ltv->firstItem() + $i;
                    $rankClass = match($rank) { 1 => 'rank-1', 2 => 'rank-2', 3 => 'rank-3', default => 'rank-n' };
                    $custLtv = (float) ($customer->lifetime_value ?? 0);
                    $ordCnt  = (int) ($customer->order_count ?? 1);
                    $aov     = $ordCnt > 0 ? ($custLtv / $ordCnt) : 0;
                    $maxLtv  = $ltv->max('lifetime_value') ?: 1;
                    $pct     = round(($custLtv / $maxLtv) * 100);
                @endphp
                <tr>
                    <td>
                        <div class="rank-box {{ $rankClass }}">
                            @if($rank <= 3)<i class="fas fa-crown me-1" style="font-size:9px;"></i>@endif
                            {{ $rank }}
                        </div>
                    </td>
                    <td style="max-width:240px;">
                        <div class="d-flex align-items-center gap-2">
                            <div class="ad-topbar-avatar" style="width:34px;height:34px;font-size:12.5px;border-radius:10px;">
                                {{ strtoupper(substr($customer->name, 0, 1)) }}
                            </div>
                            <div class="min-w-0">
                                <div class="fw-bold text-truncate" style="color:var(--ad-text);">{{ $customer->name }}</div>
                                <div class="text-muted text-truncate" style="font-size:11px;">{{ $customer->email }}</div>
                            </div>
                        </div>
                    </td>
                    <td><span style="font-size:12px;color:var(--ad-text-muted);">{{ $customer->created_at->format('M d, Y') }}</span></td>
                    <td>
                        <span class="badge-pill {{ $ordCnt > 1 ? 'badge-success' : 'badge-indigo' }}">
                            {{ $ordCnt }} {{ $ordCnt === 1 ? 'order' : 'orders' }}
                        </span>
                    </td>
                    <td>
                        <div class="fw-bold" style="color:#10B981; font-size:14px; margin-bottom:4px;">${{ number_format($custLtv, 2) }}</div>
                        <div style="height:4px;background:var(--ad-border);border-radius:4px;width:110px;">
                            <div style="width:{{ max(6, $pct) }}%;height:100%;background:linear-gradient(90deg,#6366F1,#8B5CF6);border-radius:4px;"></div>
                        </div>
                    </td>
                    <td><span class="fw-bold" style="color:var(--ad-text);">${{ number_format($aov, 2) }}</span></td>
                    <td>
                        <span style="font-size:11.5px;color:var(--ad-text-muted);">
                            {{ $customer->last_order_at ? \Carbon\Carbon::parse($customer->last_order_at)->diffForHumans() : 'N/A' }}
                        </span>
                    </td>
                    <td>
                        <a href="{{ route('admin.customers.show', $customer->id) }}" class="btn-action-sm">
                            <i class="fas fa-user"></i> Profile
                        </a>
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="8" style="text-align:center;padding:48px 24px;">
                        <div style="width:60px;height:60px;border-radius:16px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:22px;border:1px solid var(--ad-border);">
                            <i class="fas fa-users-slash"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:14px;margin-bottom:4px;">No Customer Records Found</div>
                        <div style="color:var(--ad-text-muted);font-size:12.5px;">No customer lifetime value records match your search query for this period.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    @if($ltv->hasPages())
    <div class="d-flex justify-content-between align-items-center py-3 px-2 border-top" style="border-color:var(--ad-border)!important;">
        <span class="text-muted" style="font-size: 12px;">Showing {{ $ltv->firstItem() }} to {{ $ltv->lastItem() }} of {{ $ltv->total() }} entries</span>
        <div>{{ $ltv->links() }}</div>
    </div>
    @endif
</div>

@endsection
