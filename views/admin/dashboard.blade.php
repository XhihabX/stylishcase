@extends('layouts.admin')
@section('page_title', 'Dashboard & Intelligence Hub')

@push('styles')
<style>
    /* ─── PRINT STYLES ─── */
    @media print {
        .ad-sidebar, .ad-topbar, .no-print { display: none !important; }
        .ad-main { margin-left: 0 !important; }
        .ad-content { padding: 16px !important; background: #fff !important; color: #000 !important; }
        .bento-card { box-shadow: none !important; border: 1px solid #ddd !important; break-inside: avoid; background: #fff !important; }
        .kpi-val, .card-title, h1, h2, h3, h4, h5 { color: #000 !important; }
    }

    /* ─── BENTO DESIGN TOKENS ─── */
    .bento-card {
        background: var(--ad-bg-card);
        border-radius: 20px;
        border: 1px solid var(--ad-border);
        box-shadow: var(--ad-shadow);
        padding: 22px;
        position: relative;
        overflow: hidden;
        transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.25s, box-shadow 0.25s;
    }
    .bento-card:hover {
        border-color: var(--ad-border-focus);
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
    }
    .bento-card::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0; height: 80px;
        background: radial-gradient(circle at top left, rgba(99, 102, 241, 0.04), transparent 70%);
        pointer-events: none;
    }
    .bento-card.kpi-row2 {
        padding: 18px 20px;
    }

    /* ─── KPI CARDS ─── */
    .kpi-card-link {
        text-decoration: none;
        color: inherit;
        display: block;
        height: 100%;
    }
    .kpi-card-link:hover .bento-card {
        transform: translateY(-3px);
        border-color: var(--ad-accent);
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
    }
    .kpi-metric-box {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
    }
    .kpi-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
    }
    .kpi-icon-wrap {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        flex-shrink: 0;
    }
    .kpi-title {
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        color: var(--ad-text-muted);
        margin-bottom: 4px;
    }
    .kpi-val {
        font-size: 26px;
        font-weight: 800;
        color: var(--ad-text);
        letter-spacing: -0.5px;
        line-height: 1.1;
    }
    .kpi-footer {
        font-size: 11.5px;
        color: var(--ad-text-muted);
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid var(--ad-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    /* ─── RANGE PILLS & TOP ACTION BAR ─── */
    .range-selector {
        display: inline-flex;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        padding: 3px;
        gap: 2px;
    }
    .range-btn {
        background: transparent;
        border: none;
        color: var(--ad-text-muted);
        font-size: 11.5px;
        font-weight: 600;
        padding: 6px 13px;
        border-radius: 9px;
        transition: all 0.2s ease;
        text-decoration: none;
        cursor: pointer;
    }
    .range-btn:hover {
        color: var(--ad-text);
        background: var(--ad-bg-hover);
    }
    .range-btn.active {
        background: linear-gradient(135deg, #6366F1, #4F46E5);
        color: #FFFFFF !important;
        box-shadow: 0 2px 8px rgba(99, 102, 241, 0.4);
    }

    /* ─── DOW HEATMAP BARS ─── */
    .dow-grid { display: flex; gap: 8px; align-items: flex-end; height: 160px; padding-top: 10px; }
    .dow-bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; height: 100%; }
    .dow-bar-outer { flex: 1; display: flex; align-items: flex-end; width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 8px 8px 0 0; padding: 0 2px; }
    .dow-bar { width: 100%; border-radius: 6px 6px 0 0; min-height: 4px; transition: height 0.6s cubic-bezier(0.34,1.56,0.64,1); background: linear-gradient(180deg,#8B5CF6,#4F46E5); box-shadow: 0 -4px 12px rgba(139,92,246,0.3); }
    .dow-bar:hover { filter: brightness(1.2); }
    .dow-label { font-size: 10.5px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; }

    /* ─── TRIAGE TABS & LISTS ─── */
    .triage-tab-btn {
        background: transparent;
        border: none;
        color: var(--ad-text-muted);
        font-size: 12px;
        font-weight: 600;
        padding: 8px 14px;
        border-radius: 10px;
        transition: all 0.2s;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
    }
    .triage-tab-btn.active {
        background: var(--ad-bg-hover);
        color: var(--ad-text);
    }
    .triage-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        border-radius: 12px;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        margin-bottom: 8px;
        transition: background 0.2s, border-color 0.2s;
    }
    .triage-item:hover {
        background: var(--ad-bg-hover);
        border-color: var(--ad-border-focus);
    }
    .triage-item:last-child {
        margin-bottom: 0;
    }

    /* ─── TABLES & BADGES ─── */
    .ad-table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 0;
    }
    .ad-table th {
        font-size: 10.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        color: var(--ad-table-th);
        padding: 10px 14px;
        border-bottom: 1px solid var(--ad-border);
    }
    .ad-table td {
        padding: 13px 14px;
        font-size: 13px;
        color: var(--ad-table-td);
        border-bottom: 1px solid var(--ad-border);
        vertical-align: middle;
    }
    .ad-table tr:last-child td {
        border-bottom: none;
    }
    .ad-table tr:hover td {
        background: var(--ad-table-hover);
    }

    .badge-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 9px;
        border-radius: 8px;
        font-size: 11px;
        font-weight: 600;
    }
    .badge-success-soft { background: rgba(16, 185, 129, 0.12); color: #10B981; border: 1px solid rgba(16, 185, 129, 0.25); }
    .badge-amber-soft   { background: rgba(245, 158, 11, 0.12); color: #F59E0B; border: 1px solid rgba(245, 158, 11, 0.25); }
    .badge-indigo-soft  { background: rgba(99, 102, 241, 0.12); color: #6366F1; border: 1px solid rgba(99, 102, 241, 0.25); }
    .badge-danger-soft  { background: rgba(239, 68, 68, 0.12); color: #EF4444; border: 1px solid rgba(239, 68, 68, 0.25); }
    .badge-muted-soft   { background: var(--ad-input-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border); }

    .btn-action-sm {
        background: var(--ad-input-bg);
        color: var(--ad-text);
        font-size: 11.5px;
        font-weight: 600;
        padding: 5px 12px;
        border-radius: 8px;
        border: 1px solid var(--ad-border);
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: all 0.2s;
    }
    .btn-action-sm:hover {
        background: var(--ad-bg-hover);
        border-color: #6366F1;
        color: #6366F1;
    }

    /* ─── DEEP REPORT CARDS ─── */
    .report-card-link {
        text-decoration: none;
        color: inherit;
        display: block;
        height: 100%;
    }
    .report-card {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 18px;
        padding: 18px 20px;
        transition: all 0.22s ease;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        position: relative;
        overflow: hidden;
    }
    .report-card:hover {
        transform: translateY(-3px);
        border-color: var(--ad-accent);
        box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    }
    .report-card::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0; height: 3px;
        background: transparent;
        transition: background 0.2s;
    }
    .report-card:hover::after {
        background: var(--ad-accent);
    }
</style>
@endpush

@section('admin_content')

{{-- ─── UNIFIED HEADER & CONTROLS ─── --}}
<div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 pb-3 no-print" style="border-bottom: 1px solid var(--ad-border);">
    <div>
        <div class="d-flex align-items-center gap-2">
            <h1 class="m-0 fw-extrabold" style="font-size: 20px; color: var(--ad-text); letter-spacing: -0.3px;">
                Executive Dashboard
            </h1>
            <span class="badge-pill badge-success-soft">
                <span class="d-inline-block rounded-circle" style="width:6px;height:6px;background:#10B981;"></span>
                Live
            </span>
        </div>
        <p class="m-0 text-muted mt-1" style="font-size: 12px;">
            Real-time operational metrics and marketplace performance overview.
        </p>
    </div>

    <div class="d-flex align-items-center gap-2 flex-wrap ms-auto">
        {{-- Timeframe Range Dropdown --}}
        <div class="dropdown">
            <button class="btn-action-sm dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                <i class="fas fa-calendar-alt me-1 text-primary"></i>
                @switch($range)
                    @case('today') Today @break
                    @case('7d') Last 7 Days @break
                    @case('30d') Last 30 Days @break
                    @case('90d') Last 90 Days @break
                    @case('1y') Last 1 Year @break
                    @case('all') All Time @break
                    @default Last 30 Days
                @endswitch
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow-sm border" style="font-size: 13px;">
                <li><a class="dropdown-item {{ $range === 'today' ? 'active' : '' }}" href="{{ route('admin.dashboard', ['range' => 'today']) }}"><i class="fas fa-clock me-2 text-muted"></i>Today</a></li>
                <li><a class="dropdown-item {{ $range === '7d' ? 'active' : '' }}" href="{{ route('admin.dashboard', ['range' => '7d']) }}"><i class="fas fa-calendar-day me-2 text-muted"></i>Last 7 Days</a></li>
                <li><a class="dropdown-item {{ $range === '30d' ? 'active' : '' }}" href="{{ route('admin.dashboard', ['range' => '30d']) }}"><i class="fas fa-calendar-week me-2 text-muted"></i>Last 30 Days</a></li>
                <li><a class="dropdown-item {{ $range === '90d' ? 'active' : '' }}" href="{{ route('admin.dashboard', ['range' => '90d']) }}"><i class="fas fa-calendar me-2 text-muted"></i>Last 90 Days</a></li>
                <li><a class="dropdown-item {{ $range === '1y' ? 'active' : '' }}" href="{{ route('admin.dashboard', ['range' => '1y']) }}"><i class="fas fa-calendar-alt me-2 text-muted"></i>Last 1 Year</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item {{ $range === 'all' ? 'active' : '' }}" href="{{ route('admin.dashboard', ['range' => 'all']) }}"><i class="fas fa-infinity me-2 text-muted"></i>All Time</a></li>
            </ul>
        </div>

        <a href="{{ route('admin.reports.revenue', ['export' => 'csv']) }}" class="btn-action-sm">
            <i class="fas fa-file-csv text-success"></i> Export CSV
        </a>
        <button onclick="window.print()" class="btn-action-sm">
            <i class="fas fa-print"></i> Print
        </button>
    </div>
</div>

{{-- ─── 8-METRIC COMPREHENSIVE KPI SUITE ─── --}}
{{-- ROW 1: FINANCIAL & REVENUE METRICS --}}
<div class="row g-3 mb-3">

    <!-- KPI 1: Gross Merchandise Value (GMV) -->
    <div class="col-12 col-sm-6 col-xl-3">
        <a href="{{ route('admin.reports.revenue') }}" class="kpi-card-link">
            <div class="bento-card h-100 d-flex flex-column justify-content-between">
                <div class="kpi-metric-box">
                    <div class="kpi-top">
                        <div>
                            <div class="kpi-title">Gross Sales Volume (GMV)</div>
                            <div class="kpi-val">${{ number_format($gmv, 2) }}</div>
                        </div>
                        <div class="kpi-icon-wrap" style="background: rgba(16, 185, 129, 0.12); color: #34D399; border: 1px solid rgba(16, 185, 129, 0.25);">
                            <i class="fas fa-chart-line"></i>
                        </div>
                    </div>
                    <div class="kpi-footer">
                        <span><i class="fas fa-shopping-bag me-1 text-emerald-400"></i> {{ number_format($ordersCount) }} paid orders</span>
                        <span class="fw-bold" style="color: var(--ad-accent);">{{ $range === 'today' ? 'Today' : strtoupper($range) }}</span>
                    </div>
                </div>
            </div>
        </a>
    </div>

    <!-- KPI 2: Platform Net Commission -->
    <div class="col-12 col-sm-6 col-xl-3">
        <a href="{{ route('admin.financials.index') }}" class="kpi-card-link">
            <div class="bento-card h-100 d-flex flex-column justify-content-between">
                <div class="kpi-metric-box">
                    <div class="kpi-top">
                        <div>
                            <div class="kpi-title">Platform Net Commission</div>
                            <div class="kpi-val">${{ number_format($platformRevenue, 2) }}</div>
                        </div>
                        <div class="kpi-icon-wrap" style="background: rgba(99, 102, 241, 0.12); color: #818CF8; border: 1px solid rgba(99, 102, 241, 0.25);">
                            <i class="fas fa-coins"></i>
                        </div>
                    </div>
                    <div class="kpi-footer">
                        <span><i class="fas fa-percentage me-1 text-indigo-400"></i> {{ $gmv > 0 ? round(($platformRevenue / $gmv) * 100, 1) : 0 }}% of GMV</span>
                        <span style="color: #818CF8; font-weight: 700;">Platform Revenue</span>
                    </div>
                </div>
            </div>
        </a>
    </div>

    <!-- KPI 3: Net Vendor Payouts -->
    <div class="col-12 col-sm-6 col-xl-3">
        <a href="{{ route('admin.withdrawals') }}" class="kpi-card-link">
            <div class="bento-card h-100 d-flex flex-column justify-content-between">
                <div class="kpi-metric-box">
                    <div class="kpi-top">
                        <div>
                            <div class="kpi-title">Net Vendor Payout</div>
                            <div class="kpi-val">${{ number_format($netVendorPayout, 2) }}</div>
                        </div>
                        <div class="kpi-icon-wrap" style="background: rgba(6, 182, 212, 0.12); color: #22D3EE; border: 1px solid rgba(6, 182, 212, 0.25);">
                            <i class="fas fa-wallet"></i>
                        </div>
                    </div>
                    <div class="kpi-footer">
                        <span><i class="fas fa-money-bill-transfer me-1 text-info"></i> ${{ number_format($totalWithdrawn, 2) }} disbursed</span>
                        <span class="text-muted">Net Earnings</span>
                    </div>
                </div>
            </div>
        </a>
    </div>

    <!-- KPI 4: Vendor Escrow Balances -->
    <div class="col-12 col-sm-6 col-xl-3">
        <a href="{{ route('admin.withdrawals') }}" class="kpi-card-link">
            <div class="bento-card h-100 d-flex flex-column justify-content-between">
                <div class="kpi-metric-box">
                    <div class="kpi-top">
                        <div>
                            <div class="kpi-title">Vendor Escrow Balances</div>
                            <div class="kpi-val">${{ number_format($escrowLiabilities, 2) }}</div>
                        </div>
                        <div class="kpi-icon-wrap" style="background: rgba(245, 158, 11, 0.12); color: #FBBF24; border: 1px solid rgba(245, 158, 11, 0.25);">
                            <i class="fas fa-vault"></i>
                        </div>
                    </div>
                    <div class="kpi-footer">
                        <span><i class="fas fa-clock me-1 text-warning"></i> Held in Wallets</span>
                        <span class="text-warning fw-bold">Active Liability</span>
                    </div>
                </div>
            </div>
        </a>
    </div>

</div>

{{-- ROW 2: OPERATIONAL & MARKETPLACE ACTIVITY METRICS --}}
<div class="row g-3 mb-4">

    <!-- KPI 5: Order Volume & Pace -->
    <div class="col-12 col-sm-6 col-xl-3">
        <a href="{{ route('admin.orders.index') }}" class="kpi-card-link">
            <div class="bento-card kpi-row2 h-100 d-flex flex-column justify-content-between">
                <div class="kpi-metric-box">
                    <div class="kpi-top">
                        <div>
                            <div class="kpi-title">Total Orders Fulfilled</div>
                            <div class="kpi-val">{{ number_format($ordersCount) }}</div>
                        </div>
                        <div class="kpi-icon-wrap" style="background: rgba(59, 130, 246, 0.12); color: #60A5FA; border: 1px solid rgba(59, 130, 246, 0.25);">
                            <i class="fas fa-bag-shopping"></i>
                        </div>
                    </div>
                    <div class="kpi-footer">
                        <span><i class="fas fa-bolt me-1 text-primary"></i> {{ number_format($ordersTodayCount) }} today</span>
                        <span class="text-muted">Avg ${{ number_format($aov, 2) }}</span>
                    </div>
                </div>
            </div>
        </a>
    </div>

    <!-- KPI 6: Customer Community & Acquisition -->
    <div class="col-12 col-sm-6 col-xl-3">
        <a href="{{ route('admin.customers.index') }}" class="kpi-card-link">
            <div class="bento-card kpi-row2 h-100 d-flex flex-column justify-content-between">
                <div class="kpi-metric-box">
                    <div class="kpi-top">
                        <div>
                            <div class="kpi-title">Buying Customers</div>
                            <div class="kpi-val">{{ number_format($buyingCustomersCount) }}</div>
                        </div>
                        <div class="kpi-icon-wrap" style="background: rgba(236, 72, 153, 0.12); color: #F472B6; border: 1px solid rgba(236, 72, 153, 0.25);">
                            <i class="fas fa-users"></i>
                        </div>
                    </div>
                    <div class="kpi-footer">
                        <span><i class="fas fa-user-plus me-1 text-pink"></i> {{ number_format($newCustomersCount) }} new</span>
                        <span class="text-muted">{{ number_format($totalCustomers) }} total</span>
                    </div>
                </div>
            </div>
        </a>
    </div>

    <!-- KPI 7: Active Verified Vendors -->
    <div class="col-12 col-sm-6 col-xl-3">
        <a href="{{ route('admin.vendors.index') }}" class="kpi-card-link">
            <div class="bento-card kpi-row2 h-100 d-flex flex-column justify-content-between">
                <div class="kpi-metric-box">
                    <div class="kpi-top">
                        <div>
                            <div class="kpi-title">Active Approved Sellers</div>
                            <div class="kpi-val">{{ number_format($activeVendors) }}</div>
                        </div>
                        <div class="kpi-icon-wrap" style="background: rgba(139, 92, 246, 0.12); color: #A78BFA; border: 1px solid rgba(139, 92, 246, 0.25);">
                            <i class="fas fa-store"></i>
                        </div>
                    </div>
                    <div class="kpi-footer d-flex align-items-center justify-content-between gap-2">
                        <span class="text-truncate" style="min-width: 0;"><i class="fas fa-box-open me-1 text-purple"></i> {{ number_format($totalLiveProducts) }} live</span>
                        <span class="badge-pill badge-success-soft flex-shrink-0" style="white-space: nowrap; font-size: 10.5px; padding: 2px 7px;">KYC Active</span>
                    </div>
                </div>
            </div>
        </a>
    </div>

    <!-- KPI 8: Marketplace Health & Satisfaction -->
    <div class="col-12 col-sm-6 col-xl-3">
        <a href="{{ route('admin.reviews.index') }}" class="kpi-card-link">
            <div class="bento-card kpi-row2 h-100 d-flex flex-column justify-content-between">
                <div class="kpi-metric-box">
                    <div class="kpi-top">
                        <div>
                            <div class="kpi-title">Marketplace Rating</div>
                            <div class="kpi-val">{{ number_format($avgRating, 1) }} <span style="font-size:18px;color:#FBBF24;">★</span></div>
                        </div>
                        <div class="kpi-icon-wrap" style="background: rgba(245, 158, 11, 0.12); color: #FBBF24; border: 1px solid rgba(245, 158, 11, 0.25);">
                            <i class="fas fa-star"></i>
                        </div>
                    </div>
                    <div class="kpi-footer">
                        <span><i class="fas fa-comments me-1 text-amber"></i> {{ number_format($totalReviews) }} reviews</span>
                        <span class="text-success fw-bold">Optimal</span>
                    </div>
                </div>
            </div>
        </a>
    </div>

</div>

{{-- ─── SIGNATURE REVENUE & TRAJECTORY WAVE CHART ─── --}}
<div class="bento-card mb-4">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3 pb-2" style="border-bottom: 1px solid var(--ad-border);">
        <div class="d-flex align-items-center gap-2">
            <div style="width:34px;height:34px;border-radius:10px;background:rgba(99,102,241,0.12);display:flex;align-items:center;justify-content:center;color:var(--ad-accent);">
                <i class="fas fa-water"></i>
            </div>
            <div>
                <span class="fw-bold" style="font-size: 15px; color: var(--ad-text);">Revenue, Commission & Net Trajectory Waves</span>
                <div class="text-muted" style="font-size: 11px;">Cubic-spline dynamic wave analysis over active timeframe</div>
            </div>
        </div>
        <div class="d-flex align-items-center gap-3" style="font-size: 11.5px; font-weight: 600;">
            <span class="d-flex align-items-center gap-1"><span style="width:10px;height:10px;border-radius:3px;background:#818CF8;"></span> Gross Sales (GMV)</span>
            <span class="d-flex align-items-center gap-1"><span style="width:10px;height:10px;border-radius:3px;background:#10B981;"></span> Platform Commission</span>
            <span class="d-flex align-items-center gap-1"><span style="width:10px;height:10px;border-radius:3px;background:#F59E0B;"></span> Net Vendor Payout</span>
        </div>
    </div>
    <div style="height: 330px; position: relative; width: 100%;">
        <canvas id="revWaveChart"></canvas>
    </div>
</div>

{{-- ─── INTELLIGENCE ROW: DAY-OF-WEEK HEATMAP + DELIVERY STRATEGY DONUT ─── --}}
<div class="row g-3 mb-4">

    <!-- Day-of-Week Revenue Heatmap (7 Cols) -->
    <div class="col-12 col-xl-7">
        <div class="bento-card h-100">
            <div class="d-flex align-items-center justify-content-between mb-3 pb-2" style="border-bottom: 1px solid var(--ad-border);">
                <div class="d-flex align-items-center gap-2">
                    <div style="width:32px;height:32px;border-radius:8px;background:rgba(245,158,11,0.12);display:flex;align-items:center;justify-content:center;color:#F59E0B;font-size:13px;">
                        <i class="fas fa-calendar-week"></i>
                    </div>
                    <div>
                        <span class="fw-bold" style="font-size: 14px; color: var(--ad-text);">Sales Volume by Day of Week</span>
                        <div class="text-muted" style="font-size: 11px;">Purchase concentration across Sunday through Saturday</div>
                    </div>
                </div>
                <span class="badge-pill badge-muted-soft">Cyclical Pattern</span>
            </div>

            <div class="dow-grid">
                @php $maxDow = $dowData->max() ?: 1; @endphp
                @foreach($dowLabels as $i => $day)
                @php $val = $dowData[$i] ?? 0; $pct = round(($val / $maxDow) * 100); @endphp
                <div class="dow-bar-wrap">
                    <div class="dow-bar-outer">
                        <div class="dow-bar" style="height:{{ max(4, $pct) }}%;opacity:{{ max(0.4, $pct/100) }};" title="{{ $day }}: ${{ number_format($val, 2) }}"></div>
                    </div>
                    <div class="dow-label">{{ $day }}</div>
                </div>
                @endforeach
            </div>
            <div class="d-flex align-items-center justify-content-between mt-3 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11.5px; color: var(--ad-text-muted);">
                <span><i class="fas fa-info-circle me-1"></i> Tallest bar represents peak transaction volume day</span>
                <span class="fw-bold" style="color: var(--ad-accent);">Peak: ${{ number_format($maxDow, 2) }}</span>
            </div>
        </div>
    </div>

    <!-- Digital Fulfillment Strategy Donut (5 Cols) -->
    <div class="col-12 col-xl-5">
        <div class="bento-card h-100">
            <div class="d-flex align-items-center justify-content-between mb-3 pb-2" style="border-bottom: 1px solid var(--ad-border);">
                <div class="d-flex align-items-center gap-2">
                    <div style="width:32px;height:32px;border-radius:8px;background:rgba(16,185,129,0.12);display:flex;align-items:center;justify-content:center;color:#10B981;font-size:13px;">
                        <i class="fas fa-cubes"></i>
                    </div>
                    <div>
                        <span class="fw-bold" style="font-size: 14px; color: var(--ad-text);">Digital Delivery Fulfillment Mix</span>
                        <div class="text-muted" style="font-size: 11px;">Revenue by digital asset delivery strategy</div>
                    </div>
                </div>
                <span class="badge-pill badge-muted-soft">Asset Types</span>
            </div>

            <div style="height: 190px; position: relative;">
                <canvas id="deliveryTypeChart"></canvas>
            </div>

            <div class="d-flex justify-content-around mt-3 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11px; color: var(--ad-text-muted);">
                <span><i class="fas fa-key text-primary me-1"></i> Keys</span>
                <span><i class="fas fa-user-shield text-info me-1"></i> Accounts</span>
                <span><i class="fas fa-file-arrow-down text-success me-1"></i> Files</span>
                <span><i class="fas fa-repeat text-warning me-1"></i> Subs</span>
            </div>
        </div>
    </div>

</div>

{{-- ─── PRIORITY ACTION TRIAGE CENTER ─── --}}
<div class="bento-card mb-4">
    <div class="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3 pb-3" style="border-bottom: 1px solid var(--ad-border);">
        <div class="d-flex align-items-center gap-2">
            <span class="rounded-circle d-inline-block" style="width:8px;height:8px;background:{{ $totalPendingOps > 0 ? '#F59E0B' : '#10B981' }};box-shadow:0 0 10px {{ $totalPendingOps > 0 ? '#F59E0B' : '#10B981' }};"></span>
            <span class="fw-bold" style="font-size: 15px; color: var(--ad-text);">Action Center</span>
            @if($totalPendingOps > 0)
                <span class="badge-pill badge-amber-soft">{{ $totalPendingOps }} Items Requiring Moderation</span>
            @else
                <span class="badge-pill badge-success-soft">All Queues Clear</span>
            @endif
        </div>
        
        <div class="d-flex flex-wrap gap-1" role="tablist">
            <button class="triage-tab-btn active" onclick="switchTriageTab('kycTab', this)">
                <i class="fas fa-id-card"></i> KYC Submissions <span class="badge bg-danger rounded-pill ms-1" style="font-size:9px;">{{ $pendingKycCount }}</span>
            </button>
            <button class="triage-tab-btn" onclick="switchTriageTab('productsTab', this)">
                <i class="fas fa-box"></i> New Products <span class="badge bg-warning text-dark rounded-pill ms-1" style="font-size:9px;">{{ $pendingProductCount }}</span>
            </button>
            <button class="triage-tab-btn" onclick="switchTriageTab('revisionsTab', this)">
                <i class="fas fa-edit"></i> Edit Revisions <span class="badge bg-info text-dark rounded-pill ms-1" style="font-size:9px;">{{ $pendingRevisionCount }}</span>
            </button>
            <button class="triage-tab-btn" onclick="switchTriageTab('withdrawalsTab', this)">
                <i class="fas fa-money-bill-transfer"></i> Payouts <span class="badge bg-danger rounded-pill ms-1" style="font-size:9px;">{{ $pendingWithdrawCount }}</span>
            </button>
        </div>
    </div>

    {{-- TAB 1: Pending KYC --}}
    <div id="kycTab" class="triage-content-pane">
        @forelse($pendingKyc as $vendor)
            <div class="triage-item">
                <div class="d-flex align-items-center gap-3 min-w-0">
                    <div class="ad-topbar-avatar" style="width:36px;height:36px;font-size:13px;border-radius:10px;">{{ strtoupper(substr($vendor->brand_name ?? ($vendor->user->name ?? 'V'), 0, 1)) }}</div>
                    <div class="min-w-0">
                        <div class="fw-bold text-truncate" style="font-size: 13.5px; color: var(--ad-text);">{{ $vendor->brand_name ?? 'Vendor Store' }}</div>
                        <div class="text-muted" style="font-size: 11.5px;">{{ $vendor->user->email ?? 'No email' }} &bull; Submitted {{ $vendor->updated_at->diffForHumans() }}</div>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span class="badge-pill badge-amber-soft d-none d-sm-inline-flex">Pending Identity</span>
                    <a href="{{ route('admin.vendors.kyc', $vendor->id) }}" class="btn-action-sm">
                        <i class="fas fa-magnifying-glass"></i> Review KYC
                    </a>
                </div>
            </div>
        @empty
            <div class="text-center py-4 text-muted" style="font-size: 13px;">
                <i class="fas fa-check-circle text-emerald-400 fs-3 d-block mb-2"></i>
                No pending KYC submissions. All vendor identities are verified!
            </div>
        @endforelse
    </div>

    {{-- TAB 2: Pending Products --}}
    <div id="productsTab" class="triage-content-pane" style="display:none;">
        @forelse($pendingProducts as $product)
            <div class="triage-item">
                <div class="d-flex align-items-center gap-3 min-w-0">
                    <div class="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0" style="width:40px;height:40px;background:rgba(255,255,255,0.05);border:1px solid var(--ad-border);">
                        <i class="fas fa-box text-warning"></i>
                    </div>
                    <div class="min-w-0">
                        <div class="fw-bold text-truncate" style="font-size: 13.5px; color: var(--ad-text);">{{ $product->title }}</div>
                        <div class="text-muted" style="font-size: 11.5px;">
                            By <strong style="color: var(--ad-text);">{{ $product->vendor?->vendorProfile?->brand_name ?? ($product->vendor?->name ?? 'Vendor') }}</strong>
                            &bull; Category: {{ $product->category?->name ?? 'General' }}
                            &bull; {{ $product->created_at->diffForHumans() }}
                        </div>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span class="badge-pill badge-indigo-soft d-none d-sm-inline-flex">{{ ucwords(str_replace('_',' ',$product->product_type ?? 'digital')) }}</span>
                    <a href="{{ route('admin.products.pending', ['queue' => 'new', 'id' => $product->id]) }}" class="btn-action-sm">
                        <i class="fas fa-clipboard-check"></i> Inspect Listing
                    </a>
                </div>
            </div>
        @empty
            <div class="text-center py-4 text-muted" style="font-size: 13px;">
                <i class="fas fa-check-circle text-emerald-400 fs-3 d-block mb-2"></i>
                No pending product submissions in the queue.
            </div>
        @endforelse
    </div>

    {{-- TAB 3: Pending Edit Revisions --}}
    <div id="revisionsTab" class="triage-content-pane" style="display:none;">
        @forelse($pendingRevisions as $revision)
            <div class="triage-item">
                <div class="d-flex align-items-center gap-3 min-w-0">
                    <div class="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0" style="width:40px;height:40px;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.2);">
                        <i class="fas fa-pen-to-square text-info"></i>
                    </div>
                    <div class="min-w-0">
                        <div class="fw-bold text-truncate" style="font-size: 13.5px; color: var(--ad-text);">{{ $revision->title }}</div>
                        <div class="text-muted" style="font-size: 11.5px;">
                            Seller edited live product &bull; By <strong style="color: var(--ad-text);">{{ $revision->vendor?->vendorProfile?->brand_name ?? 'Vendor' }}</strong>
                            &bull; {{ $revision->updated_at->diffForHumans() }}
                        </div>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span class="badge-pill badge-amber-soft d-none d-sm-inline-flex">Live Listing Edited</span>
                    <a href="{{ route('admin.products.pending', ['queue' => 'revisions', 'id' => $revision->id]) }}" class="btn-action-sm">
                        <i class="fas fa-code-compare"></i> Compare Diff & Approve
                    </a>
                </div>
            </div>
        @empty
            <div class="text-center py-4 text-muted" style="font-size: 13px;">
                <i class="fas fa-check-circle text-emerald-400 fs-3 d-block mb-2"></i>
                No vendor live-listing revisions waiting for review.
            </div>
        @endforelse
    </div>

    {{-- TAB 4: Pending Withdrawals --}}
    <div id="withdrawalsTab" class="triage-content-pane" style="display:none;">
        @forelse($pendingWithdrawals as $w)
            <div class="triage-item">
                <div class="d-flex align-items-center gap-3 min-w-0">
                    <div class="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0" style="width:40px;height:40px;background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.2);">
                        <i class="fas fa-money-bill-transfer text-danger"></i>
                    </div>
                    <div class="min-w-0">
                        <div class="fw-bold text-truncate" style="font-size: 13.5px; color: var(--ad-text);">${{ number_format($w->amount, 2) }} Payout Request</div>
                        <div class="text-muted" style="font-size: 11.5px;">
                            To <strong style="color: var(--ad-text);">{{ $w->vendor?->vendorProfile?->brand_name ?? ($w->vendor?->name ?? 'Vendor') }}</strong>
                            &bull; Method: {{ strtoupper($w->payment_method ?? 'BANK') }}
                            &bull; {{ $w->created_at->diffForHumans() }}
                        </div>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <a href="{{ route('admin.withdrawals', ['status' => 'pending']) }}" class="btn-action-sm">
                        <i class="fas fa-arrow-right"></i> Process Payout
                    </a>
                </div>
            </div>
        @empty
            <div class="text-center py-4 text-muted" style="font-size: 13px;">
                <i class="fas fa-check-circle text-emerald-400 fs-3 d-block mb-2"></i>
                No pending vendor withdrawal requests. Payout ledger is clear!
            </div>
        @endforelse
    </div>

</div>

{{-- ─── LIVE MARKETPLACE ORDERS FEED & TOP PERFORMERS ─── --}}
<div class="row g-3 mb-4">

    <!-- Recent Orders Stream (7 Cols) -->
    <div class="col-12 col-xl-7">
        <div class="bento-card h-100">
            <div class="d-flex align-items-center justify-content-between mb-3 pb-2" style="border-bottom: 1px solid var(--ad-border);">
                <div class="d-flex align-items-center gap-2">
                    <i class="fas fa-receipt" style="color: var(--ad-accent);"></i>
                    <span class="fw-bold" style="font-size: 14px; color: var(--ad-text);">Live Marketplace Orders Stream</span>
                </div>
                <a href="{{ route('admin.orders.index') }}" class="btn-action-sm">View All Orders</a>
            </div>

            <div class="table-responsive" style="max-height: 480px; overflow-y: auto;">
                <table class="ad-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Product / Delivery</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse($recentOrders as $order)
                        <tr>
                            <td>
                                <a href="{{ route('admin.orders.show', $order->id) }}" class="fw-bold font-monospace" style="color: var(--ad-accent); text-decoration:none;">
                                    #{{ $order->order_number ?? str_pad($order->id, 6, '0', STR_PAD_LEFT) }}
                                </a>
                                <div class="text-muted" style="font-size: 10.5px;">{{ $order->created_at->format('M d, H:i') }}</div>
                            </td>
                            <td>
                                <div class="fw-bold text-truncate" style="max-width: 140px; font-size: 12.5px; color: var(--ad-text);">{{ $order->customer?->name ?? 'Guest Buyer' }}</div>
                                <div class="text-muted text-truncate" style="max-width: 140px; font-size: 11px;">{{ $order->customer?->email ?? $order->guest_email }}</div>
                            </td>
                            <td>
                                @php
                                    $firstItem = $order->items->first();
                                    $itemCount = $order->items->count();
                                @endphp
                                <div class="text-truncate" style="max-width: 170px; font-size: 12.5px; color: var(--ad-text);">
                                    {{ $firstItem?->product?->title ?? 'Digital Product' }}
                                    @if($itemCount > 1) <span class="badge bg-dark border text-muted">+{{ $itemCount - 1 }}</span> @endif
                                </div>
                                <span class="badge-pill badge-muted-soft" style="font-size: 10px; padding: 2px 6px;">
                                    {{ ucwords(str_replace('_',' ', $firstItem?->product?->product_type ?? 'instant')) }}
                                </span>
                            </td>
                            <td>
                                <div class="fw-bold" style="color: var(--ad-text);">${{ number_format($order->total_amount, 2) }}</div>
                                <div class="text-muted" style="font-size: 10.5px;">{{ strtoupper($order->payment_method ?? 'STRIPE') }}</div>
                            </td>
                            <td>
                                @if($order->status === 'paid' || $order->status === 'delivered')
                                    <span class="badge-pill badge-success-soft"><i class="fas fa-check"></i> Paid</span>
                                @elseif($order->status === 'pending')
                                    <span class="badge-pill badge-amber-soft"><i class="fas fa-clock"></i> Pending</span>
                                @elseif($order->status === 'refunded')
                                    <span class="badge-pill badge-muted-soft">Refunded</span>
                                @else
                                    <span class="badge-pill badge-danger-soft">{{ ucfirst($order->status) }}</span>
                                @endif
                            </td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="5" class="text-center py-4 text-muted">No orders recorded in this timeframe.</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- Top Products & Top Vendors (5 Cols) -->
    <div class="col-12 col-xl-5">
        
        <!-- Top Selling Digital Products -->
        <div class="bento-card mb-3">
            <div class="d-flex align-items-center justify-content-between mb-3 pb-2" style="border-bottom: 1px solid var(--ad-border);">
                <div class="d-flex align-items-center gap-2">
                    <i class="fas fa-fire text-amber-400"></i>
                    <span class="fw-bold" style="font-size: 14px; color: var(--ad-text);">Top Selling Products</span>
                </div>
                <a href="{{ route('admin.reports.products') }}" class="text-muted" style="font-size: 12px; text-decoration:none;">Velocity Report &rarr;</a>
            </div>

            @forelse($topProducts as $i => $item)
            <div class="d-flex align-items-center justify-content-between py-2 border-bottom" style="border-color: var(--ad-border)!important;">
                <div class="d-flex align-items-center gap-3 min-w-0">
                    <span class="fw-bold text-muted" style="width: 18px; font-size: 12px;">#{{ $i + 1 }}</span>
                    <div class="min-w-0">
                        <div class="fw-bold text-truncate" style="max-width: 190px; font-size: 13px; color: var(--ad-text);">{{ $item->product?->title ?? 'Product' }}</div>
                        <div class="text-muted" style="font-size: 11px;">{{ $item->product?->category?->name ?? 'General' }} &bull; {{ $item->units_sold }} sold</div>
                    </div>
                </div>
                <div class="text-end">
                    <div class="fw-bold text-emerald-400" style="font-size: 13px;">${{ number_format($item->total_volume, 2) }}</div>
                </div>
            </div>
            @empty
            <div class="text-center py-3 text-muted" style="font-size: 12px;">No product sales recorded in this timeframe.</div>
            @endforelse
        </div>

        <!-- Top Performing Vendors Leaderboard -->
        <div class="bento-card">
            <div class="d-flex align-items-center justify-content-between mb-3 pb-2" style="border-bottom: 1px solid var(--ad-border);">
                <div class="d-flex align-items-center gap-2">
                    <i class="fas fa-trophy text-warning"></i>
                    <span class="fw-bold" style="font-size: 14px; color: var(--ad-text);">Top Performing Sellers</span>
                </div>
                <a href="{{ route('admin.reports.vendors') }}" class="text-muted" style="font-size: 12px; text-decoration:none;">Leaderboard &rarr;</a>
            </div>

            @forelse($topVendors as $i => $vendor)
            <div class="d-flex align-items-center justify-content-between py-2 border-bottom" style="border-color: var(--ad-border)!important;">
                <div class="d-flex align-items-center gap-3 min-w-0">
                    <span class="fw-bold text-muted" style="width: 18px; font-size: 12px;">#{{ $i + 1 }}</span>
                    <div class="min-w-0">
                        <div class="fw-bold text-truncate" style="max-width: 190px; font-size: 13px; color: var(--ad-text);">{{ $vendor->vendorProfile?->brand_name ?? 'Vendor Store' }}</div>
                        <div class="text-muted" style="font-size: 11px;">{{ number_format($vendor->total_sales) }} orders fulfilled</div>
                    </div>
                </div>
                <div class="text-end">
                    <div class="fw-bold" style="color: var(--ad-accent); font-size: 13px;">${{ number_format($vendor->total_earned, 2) }}</div>
                    <div class="text-muted" style="font-size: 10.5px;">Net Payout</div>
                </div>
            </div>
            @empty
            <div class="text-center py-3 text-muted" style="font-size: 12px;">No vendor transactions recorded in this timeframe.</div>
            @endforelse
        </div>

    </div>

</div>

{{-- ─── DEDICATED DEEP ANALYTICAL REPORTS SUITE ─── --}}
<div class="mb-4">
    <div class="d-flex align-items-center justify-content-between mb-3">
        <div class="d-flex align-items-center gap-2">
            <div style="width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,#6366F1,#8B5CF6);display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;">
                <i class="fas fa-layer-group"></i>
            </div>
            <div>
                <h2 class="m-0 fw-bold" style="font-size: 15px; color: var(--ad-text);">Detailed Reports</h2>
                <div class="text-muted" style="font-size: 11px;">Dedicated itemized workstations with sorting, multi-attribute filtering & CSV data export</div>
            </div>
        </div>
    </div>

    <div class="row g-3">
        
        <!-- Report 1: Product Sales -->
        <div class="col-12 col-sm-6 col-xl">
            <a href="{{ route('admin.reports.products') }}" class="report-card-link">
                <div class="report-card">
                    <div>
                        <div class="d-flex align-items-center justify-content-between mb-2">
                            <div class="kpi-icon-wrap" style="width:36px;height:36px;background:rgba(99,102,241,0.12);color:var(--ad-accent);border-radius:10px;">
                                <i class="fas fa-boxes-stacked"></i>
                            </div>
                            <span class="badge-pill badge-indigo-soft">{{ $deepReportStats['products_count'] }} Live Items</span>
                        </div>
                        <div style="font-size: 13.5px; font-weight: 700; color: var(--ad-text);">Product Sales</div>
                        <div class="text-muted mt-1" style="font-size: 11.5px; line-height: 1.3;">
                            Units sold, realization prices & delivery strategies.
                        </div>
                    </div>
                    <div class="d-flex align-items-center justify-content-between mt-3 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11.5px; font-weight: 700; color: var(--ad-accent);">
                        <span>Inspect Catalog</span>
                        <i class="fas fa-arrow-right"></i>
                    </div>
                </div>
            </a>
        </div>

        <!-- Report 2: Orders & Fulfillment -->
        <div class="col-12 col-sm-6 col-xl">
            <a href="{{ route('admin.reports.orders') }}" class="report-card-link">
                <div class="report-card">
                    <div>
                        <div class="d-flex align-items-center justify-content-between mb-2">
                            <div class="kpi-icon-wrap" style="width:36px;height:36px;background:rgba(16,185,129,0.12);color:#10B981;border-radius:10px;">
                                <i class="fas fa-receipt"></i>
                            </div>
                            <span class="badge-pill badge-success-soft">{{ $deepReportStats['orders_count'] }} Orders</span>
                        </div>
                        <div style="font-size: 13.5px; font-weight: 700; color: var(--ad-text);">Orders & Fulfillment</div>
                        <div class="text-muted mt-1" style="font-size: 11.5px; line-height: 1.3;">
                            Fulfillment logs, payment methods & delivery tracking.
                        </div>
                    </div>
                    <div class="d-flex align-items-center justify-content-between mt-3 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11.5px; font-weight: 700; color: #10B981;">
                        <span>Inspect Orders</span>
                        <i class="fas fa-arrow-right"></i>
                    </div>
                </div>
            </a>
        </div>

        <!-- Report 3: Top Vendors -->
        <div class="col-12 col-sm-6 col-xl">
            <a href="{{ route('admin.reports.vendors') }}" class="report-card-link">
                <div class="report-card">
                    <div>
                        <div class="d-flex align-items-center justify-content-between mb-2">
                            <div class="kpi-icon-wrap" style="width:36px;height:36px;background:rgba(245,158,11,0.12);color:#FBBF24;border-radius:10px;">
                                <i class="fas fa-store"></i>
                            </div>
                            <span class="badge-pill badge-amber-soft">{{ $deepReportStats['vendors_count'] }} Merchants</span>
                        </div>
                        <div style="font-size: 13.5px; font-weight: 700; color: var(--ad-text);">Top Vendors</div>
                        <div class="text-muted mt-1" style="font-size: 11.5px; line-height: 1.3;">
                            Merchant gross sales, commission cuts & net payouts.
                        </div>
                    </div>
                    <div class="d-flex align-items-center justify-content-between mt-3 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11.5px; font-weight: 700; color: #F59E0B;">
                        <span>Inspect Sellers</span>
                        <i class="fas fa-arrow-right"></i>
                    </div>
                </div>
            </a>
        </div>

        <!-- Report 4: Customer Spending & LTV -->
        <div class="col-12 col-sm-6 col-xl">
            <a href="{{ route('admin.reports.customers') }}" class="report-card-link">
                <div class="report-card">
                    <div>
                        <div class="d-flex align-items-center justify-content-between mb-2">
                            <div class="kpi-icon-wrap" style="width:36px;height:36px;background:rgba(236,72,153,0.12);color:#F472B6;border-radius:10px;">
                                <i class="fas fa-users-gear"></i>
                            </div>
                            <span class="badge-pill badge-indigo-soft">{{ $deepReportStats['customers_count'] }} Buyers</span>
                        </div>
                        <div style="font-size: 13.5px; font-weight: 700; color: var(--ad-text);">Customer Spending & LTV</div>
                        <div class="text-muted mt-1" style="font-size: 11.5px; line-height: 1.3;">
                            Lifetime customer value, repeat orders & acquisition.
                        </div>
                    </div>
                    <div class="d-flex align-items-center justify-content-between mt-3 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11.5px; font-weight: 700; color: #EC4899;">
                        <span>Inspect Buyers</span>
                        <i class="fas fa-arrow-right"></i>
                    </div>
                </div>
            </a>
        </div>

        <!-- Report 5: Revenue & Payouts -->
        <div class="col-12 col-sm-6 col-xl">
            <a href="{{ route('admin.reports.revenue') }}" class="report-card-link">
                <div class="report-card">
                    <div>
                        <div class="d-flex align-items-center justify-content-between mb-2">
                            <div class="kpi-icon-wrap" style="width:36px;height:36px;background:rgba(6,182,212,0.12);color:#22D3EE;border-radius:10px;">
                                <i class="fas fa-chart-pie"></i>
                            </div>
                            <span class="badge-pill badge-success-soft">{{ $deepReportStats['commission_rate_pct'] }}% Margin</span>
                        </div>
                        <div style="font-size: 13.5px; font-weight: 700; color: var(--ad-text);">Revenue & Payouts</div>
                        <div class="text-muted mt-1" style="font-size: 11.5px; line-height: 1.3;">
                            Daily audit breakdowns, gross volume & net returns.
                        </div>
                    </div>
                    <div class="d-flex align-items-center justify-content-between mt-3 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11.5px; font-weight: 700; color: #06B6D4;">
                        <span>Inspect Ledger</span>
                        <i class="fas fa-arrow-right"></i>
                    </div>
                </div>
            </a>
        </div>

    </div>
</div>


@endsection

@push('scripts')
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<script>
    // ─── TRIAGE TAB SWITCHER ───
    function switchTriageTab(tabId, btn) {
        document.querySelectorAll('.triage-content-pane').forEach(p => p.style.display = 'none');
        document.querySelectorAll('.triage-tab-btn').forEach(b => b.classList.remove('active'));
        document.getElementById(tabId).style.display = 'block';
        btn.classList.add('active');
    }

    // ─── SIGNATURE REVENUE & TRAJECTORY WAVE CHART ───
    const salesData = @json($monthlySales);
    let revWaveChartInst = null;
    let delTypeChartInst = null;

    function initDashboardCharts() {
        const isLight = document.documentElement.classList.contains('light-mode');
        const gridColor = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255, 255, 255, 0.05)';
        const tickColor = isLight ? '#64748B' : '#94A3B8';
        const tooltipBg = isLight ? '#FFFFFF' : '#111827';
        const tooltipText = isLight ? '#0F172A' : '#F8FAFC';
        const tooltipBorder = isLight ? '#CBD5E1' : 'rgba(255,255,255,0.1)';

        // 1. Wave Area Chart
        const waveCanvas = document.getElementById('revWaveChart');
        if (waveCanvas) {
            const ctx = waveCanvas.getContext('2d');
            if (revWaveChartInst) revWaveChartInst.destroy();

            // Indigo Gradient (GMV)
            const gmvGrad = ctx.createLinearGradient(0, 0, 0, 330);
            gmvGrad.addColorStop(0, 'rgba(129, 140, 248, 0.45)');
            gmvGrad.addColorStop(1, 'rgba(129, 140, 248, 0.01)');

            // Emerald Gradient (Commission)
            const commGrad = ctx.createLinearGradient(0, 0, 0, 330);
            commGrad.addColorStop(0, 'rgba(16, 185, 129, 0.45)');
            commGrad.addColorStop(1, 'rgba(16, 185, 129, 0.01)');

            // Amber Gradient (Net Revenue)
            const netGrad = ctx.createLinearGradient(0, 0, 0, 330);
            netGrad.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
            netGrad.addColorStop(1, 'rgba(245, 158, 11, 0.01)');

            revWaveChartInst = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: salesData.map(d => d.date_label),
                    datasets: [
                        {
                            label: 'Gross Merchandise Value ($)',
                            data: salesData.map(d => parseFloat(d.sales || 0)),
                            backgroundColor: gmvGrad,
                            borderColor: '#818CF8',
                            borderWidth: 2.8,
                            tension: 0.4, // Smooth cubic-spline wave
                            fill: true,
                            pointRadius: 3,
                            pointHoverRadius: 6,
                            pointBackgroundColor: '#818CF8',
                            pointBorderColor: '#FFFFFF',
                            pointBorderWidth: 1.5,
                        },
                        {
                            label: 'Platform Net Commission ($)',
                            data: salesData.map(d => parseFloat(d.commission || 0)),
                            backgroundColor: commGrad,
                            borderColor: '#10B981',
                            borderWidth: 2.8,
                            tension: 0.4, // Smooth cubic-spline wave
                            fill: true,
                            pointRadius: 3,
                            pointHoverRadius: 6,
                            pointBackgroundColor: '#10B981',
                            pointBorderColor: '#FFFFFF',
                            pointBorderWidth: 1.5,
                        },
                        {
                            label: 'Net Vendor Payout ($)',
                            data: salesData.map(d => parseFloat(d.net_revenue || 0)),
                            backgroundColor: netGrad,
                            borderColor: '#F59E0B',
                            borderWidth: 2,
                            borderDash: [5, 4],
                            tension: 0.4, // Smooth cubic-spline wave
                            fill: false,
                            pointRadius: 0,
                            pointHoverRadius: 5,
                            pointBackgroundColor: '#F59E0B',
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: 'index', intersect: false },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: tooltipBg,
                            titleColor: tooltipText,
                            bodyColor: tooltipText,
                            borderColor: tooltipBorder,
                            borderWidth: 1,
                            padding: 12,
                            boxPadding: 6,
                            usePointStyle: true,
                            callbacks: {
                                label: function(ctx) {
                                    return ` ${ctx.dataset.label}: $${ctx.parsed.y.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: gridColor },
                            ticks: {
                                color: tickColor,
                                font: { family: 'Inter', size: 10.5 },
                                callback: val => '$' + (val >= 1000 ? (val/1000).toFixed(1) + 'k' : val)
                            },
                            border: { display: false }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: tickColor, font: { family: 'Inter', size: 10.5 } },
                            border: { display: false }
                        }
                    }
                }
            });
        }

        // 2. Delivery Strategy Donut Chart
        const deliveryTypes = @json($deliveryTypeSales);
        const delCanvas = document.getElementById('deliveryTypeChart');
        if (delCanvas) {
            const delCtx = delCanvas.getContext('2d');
            if (delTypeChartInst) delTypeChartInst.destroy();
            const colors = ['#6366F1', '#38BDF8', '#10B981', '#F59E0B', '#EC4899'];

            delTypeChartInst = new Chart(delCtx, {
                type: 'doughnut',
                data: {
                    labels: deliveryTypes.length ? deliveryTypes.map(d => (d.product_type || 'Digital').replace('_', ' ').toUpperCase()) : ['NO SALES YET'],
                    datasets: [{
                        data: deliveryTypes.length ? deliveryTypes.map(d => parseFloat(d.total || 0)) : [1],
                        backgroundColor: deliveryTypes.length ? colors.slice(0, deliveryTypes.length) : ['rgba(255,255,255,0.05)'],
                        borderWidth: 2,
                        borderColor: isLight ? '#FFFFFF' : '#111827',
                        hoverOffset: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: tooltipBg,
                            titleColor: tooltipText,
                            bodyColor: tooltipText,
                            borderColor: tooltipBorder,
                            borderWidth: 1,
                            padding: 10,
                            callbacks: {
                                label: function(ctx) {
                                    return ` ${ctx.label}: $${ctx.parsed.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
                                }
                            }
                        }
                    }
                }
            });
        }
    }

    document.addEventListener('DOMContentLoaded', initDashboardCharts);
    window.addEventListener('admin-theme-changed', initDashboardCharts);
</script>
@endpush
