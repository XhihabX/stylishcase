@extends('layouts.admin')
@section('page_title', 'Top Vendors')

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
    .badge-success { background: rgba(16,185,129,0.15); color: #10B981; border: 1px solid rgba(16,185,129,0.25); }
    .badge-amber   { background: rgba(245,158,11,0.15); color: #F59E0B; border: 1px solid rgba(245,158,11,0.25); }
    .badge-gray    { background: var(--ad-input-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border); }
</style>
@endpush

@section('admin_content')

{{-- Header --}}
<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-trophy" style="color:#F59E0B;"></i> Top Vendors</h1>
        <p class="text-muted m-0 mt-1" style="font-size: 12px;">Merchant performance metrics, marketplace revenue distribution & payout ledgers.</p>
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
            <div class="sc-lbl">Active Merchants</div>
            <div class="sc-val">{{ number_format($summary['total_active']) }}</div>
            <div class="sc-sub"><i class="fas fa-store text-primary me-1"></i> Registered storefronts</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Gross Merchant Sales</div>
            <div class="sc-val" style="color:#10B981;">${{ number_format($summary['total_sales'], 2) }}</div>
            <div class="sc-sub"><i class="fas fa-chart-line text-success me-1"></i> Total merchandise volume</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Platform Commission Cut</div>
            <div class="sc-val" style="color:var(--ad-accent);">${{ number_format($summary['total_commission'], 2) }}</div>
            <div class="sc-sub"><i class="fas fa-percentage text-info me-1"></i> Platform retained revenue</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Top Generating Merchant</div>
            <div class="sc-val text-truncate" style="font-size: 16px; margin-top: 4px;" title="{{ $summary['top_seller']?->vendorProfile?->brand_name ?? $summary['top_seller']?->name ?? 'N/A' }}">
                {{ $summary['top_seller']?->vendorProfile?->brand_name ?? $summary['top_seller']?->name ?? 'None' }}
            </div>
            <div class="sc-sub text-amber fw-bold" style="color:#F59E0B;">
                ${{ number_format($summary['top_seller']?->total_sales ?? 0, 2) }} volume
            </div>
        </div>
    </div>
</div>

{{-- Search Toolbar --}}
<div class="bento-box mb-4 py-3">
    <form method="GET" action="{{ route('admin.reports.vendors') }}" class="d-flex flex-wrap align-items-center gap-3">
        <input type="hidden" name="preset" value="{{ $preset }}">
        @if(request('from')) <input type="hidden" name="from" value="{{ request('from') }}"> @endif
        @if(request('to')) <input type="hidden" name="to" value="{{ request('to') }}"> @endif

        <div style="flex:1; min-width: 260px;">
            <input type="text" name="search" value="{{ $search }}" class="neo-input w-100" placeholder="Search brand name, contact person or email...">
        </div>

        <button type="submit" class="neo-btn-primary">
            <i class="fas fa-magnifying-glass"></i> Search Sellers
        </button>

        @if($search)
            <a href="{{ route('admin.reports.vendors', ['preset' => $preset]) }}" class="neo-btn-outline">
                <i class="fas fa-rotate-left"></i> Reset
            </a>
        @endif
    </form>
</div>

{{-- Leaderboard Table --}}
<div class="bento-box" style="padding-bottom:0;">
    <div class="bento-header">
        <span class="bento-title">
            <i class="fas fa-medal" style="color:#F59E0B;"></i> Merchant Revenue Leaderboard
        </span>
        <span class="text-muted" style="font-size:12px;">Showing {{ $vendors->firstItem() ?? 0 }}–{{ $vendors->lastItem() ?? 0 }} of {{ $vendors->total() }}</span>
    </div>

    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Merchant Store</th>
                    <th>KYC</th>
                    <th>Catalog</th>
                    <th>Gross Sales</th>
                    <th>Commission Cut</th>
                    <th>Net Payout</th>
                    <th>Wallet Balance</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                @forelse($vendors as $i => $vendor)
                @php
                    $rank = $vendors->firstItem() + $i;
                    $rankClass = match($rank) { 1 => 'rank-1', 2 => 'rank-2', 3 => 'rank-3', default => 'rank-n' };
                    $sales = (float) ($vendor->total_sales ?? 0);
                    $comm  = (float) ($vendor->total_commission ?? 0);
                    $net   = max(0, $sales - $comm);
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
                                {{ strtoupper(substr($vendor->vendorProfile?->brand_name ?? $vendor->name, 0, 1)) }}
                            </div>
                            <div class="min-w-0">
                                <div class="fw-bold text-truncate" style="color:var(--ad-text);">{{ $vendor->vendorProfile?->brand_name ?? $vendor->name }}</div>
                                <div class="text-muted text-truncate" style="font-size:11px;">{{ $vendor->email }}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        @if(($vendor->vendorProfile?->kyc_status ?? '') === 'approved')
                            <span class="badge-pill badge-success"><i class="fas fa-check"></i> Verified</span>
                        @else
                            <span class="badge-pill badge-amber">{{ ucfirst($vendor->vendorProfile?->kyc_status ?? 'Pending') }}</span>
                        @endif
                    </td>
                    <td><span class="fw-bold" style="color:var(--ad-text);">{{ number_format($vendor->products_count) }}</span></td>
                    <td><span class="fw-bold" style="color:#10B981; font-size:13.5px;">${{ number_format($sales, 2) }}</span></td>
                    <td><span style="color:var(--ad-accent); font-weight:600;">${{ number_format($comm, 2) }}</span></td>
                    <td><span class="fw-bold" style="color:var(--ad-text); font-size:13.5px;">${{ number_format($net, 2) }}</span></td>
                    <td><span class="badge-pill badge-gray fw-bold" style="font-family:monospace;">${{ number_format($vendor->vendorWallet?->available_balance ?? 0, 2) }}</span></td>
                    <td>
                        <a href="{{ route('admin.vendors.show', $vendor->id) }}" class="btn-action-sm">
                            <i class="fas fa-user-gear"></i> Inspect
                        </a>
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="9" style="text-align:center;padding:48px 24px;">
                        <div style="width:60px;height:60px;border-radius:16px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:22px;border:1px solid var(--ad-border);">
                            <i class="fas fa-store-alt-slash"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:14px;margin-bottom:4px;">No Merchants Found</div>
                        <div style="color:var(--ad-text-muted);font-size:12.5px;">No vendor transaction data matches your search query for this period.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    @if($vendors->hasPages())
    <div class="d-flex justify-content-between align-items-center py-3 px-2 border-top" style="border-color:var(--ad-border)!important;">
        <span class="text-muted" style="font-size: 12px;">Showing {{ $vendors->firstItem() }} to {{ $vendors->lastItem() }} of {{ $vendors->total() }} entries</span>
        <div>{{ $vendors->links() }}</div>
    </div>
    @endif
</div>

@endsection
