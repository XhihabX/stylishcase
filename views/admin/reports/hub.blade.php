@extends('layouts.admin')
@section('page_title', 'Analytics Hub')

@push('styles')
<style>
/* ── Print / PDF styles ── */
@media print {
    .ad-sidebar, .ad-topbar, .no-print { display: none !important; }
    .ad-main { margin-left: 0 !important; }
    .ad-content { padding: 20px !important; background: #fff !important; }
    body { background: #fff !important; color: #000 !important; }
    .hub-kpi-card, .hub-chart-card, .hub-table-card { box-shadow: none !important; border: 1px solid #ddd !important; break-inside: avoid; background: #fff !important; }
    .hub-kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr) !important; }
    .hub-title, .hub-kpi-value, .hub-kpi-label, .hub-chart-title, .hub-table-title { color: #000 !important; }
    .hub-kpi-sub, .hub-tbl th, .hub-tbl td { color: #333 !important; }
}

/* ── Global Hub Layout ── */
.hub-header { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:24px; }
.hub-title { font-size:22px; font-weight:800; color:var(--ad-text); display:flex; align-items:center; gap:10px; }
.hub-title .title-badge { font-size:11px; font-weight:700; background:linear-gradient(135deg,#4F46E5,#7C3AED); color:#fff; padding:3px 10px; border-radius:20px; letter-spacing:0.5px; box-shadow:0 0 10px rgba(99,102,241,0.5); }
.hub-actions { display:flex; gap:12px; flex-wrap:wrap; }

/* ── Date Selector ── */
.hub-date-bar { background:var(--ad-bg-card); border:1px solid var(--ad-border); border-radius:16px; padding:16px 24px; margin-bottom:24px; display:flex; align-items:center; gap:16px; flex-wrap:wrap; box-shadow:0 4px 20px rgba(0,0,0,0.03); }
.hub-date-presets { display:flex; gap:8px; flex-wrap:wrap; }
.hub-preset-btn { font-size:12px; font-weight:600; padding:8px 16px; border-radius:10px; border:1px solid var(--ad-border); background:var(--ad-input-bg); color:var(--ad-text-muted); cursor:pointer; text-decoration:none; transition:all 0.2s; }
.hub-preset-btn:hover { background:var(--ad-hover-bg); color:var(--ad-text); }
.hub-preset-btn.active { background:linear-gradient(135deg,#6366F1,#8B5CF6); color:#fff; border-color:transparent; box-shadow:0 4px 12px rgba(99,102,241,0.3); }
.hub-custom-range { display:flex; align-items:center; gap:12px; margin-left:auto; }
.hub-custom-range input[type=date] { font-size:12px; padding:8px 12px; border:1px solid var(--ad-border); border-radius:10px; color:var(--ad-text); background:var(--ad-input-bg); font-family:'Inter',sans-serif; height:37px; }
.hub-period-label { font-size:12px; font-weight:600; color:#818CF8; white-space:nowrap; background:rgba(99,102,241,0.1); border:1px solid rgba(99,102,241,0.2); padding:8px 16px; border-radius:10px; }

/* ── KPI Cards ── */
.hub-kpi-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:20px; margin-bottom:24px; }
@media(max-width:1200px) { .hub-kpi-grid { grid-template-columns:repeat(2,1fr); } }
@media(max-width:600px)  { .hub-kpi-grid { grid-template-columns:1fr; } }

.hub-kpi-card {
    background:var(--ad-bg-card); border:1px solid var(--ad-border); border-radius:20px; padding:24px;
    position:relative; overflow:hidden;
    transition:transform 0.2s, box-shadow 0.2s;
    box-shadow:0 4px 20px rgba(0,0,0,0.03);
}
.hub-kpi-card:hover { transform:translateY(-4px); box-shadow:0 12px 30px rgba(0,0,0,0.1); }
.hub-kpi-card::after {
    content:''; position:absolute; top:0; left:0; right:0; height:3px;
}
.hub-kpi-card.kpi-indigo::after { background:linear-gradient(90deg,#6366F1,#8B5CF6); box-shadow:0 0 10px rgba(99,102,241,0.5); }
.hub-kpi-card.kpi-green::after  { background:linear-gradient(90deg,#10B981,#34D399); box-shadow:0 0 10px rgba(16,185,129,0.5); }
.hub-kpi-card.kpi-amber::after  { background:linear-gradient(90deg,#F59E0B,#FBBF24); box-shadow:0 0 10px rgba(245,158,11,0.5); }
.hub-kpi-card.kpi-blue::after   { background:linear-gradient(90deg,#3B82F6,#60A5FA); box-shadow:0 0 10px rgba(59,130,246,0.5); }
.hub-kpi-card.kpi-pink::after   { background:linear-gradient(90deg,#EC4899,#F472B6); box-shadow:0 0 10px rgba(236,72,153,0.5); }
.hub-kpi-card.kpi-teal::after   { background:linear-gradient(90deg,#06B6D4,#22D3EE); box-shadow:0 0 10px rgba(6,182,212,0.5); }

.kpi-icon-wrap {
    width:48px; height:48px; border-radius:14px; display:flex; align-items:center; justify-content:center;
    font-size:20px; flex-shrink:0; margin-bottom:16px;
}
.kpi-icon-indigo { background:rgba(99,102,241,0.15); color:#818CF8; box-shadow:inset 0 0 0 1px rgba(99,102,241,0.3); }
.kpi-icon-green  { background:rgba(16,185,129,0.15); color:#34D399; box-shadow:inset 0 0 0 1px rgba(16,185,129,0.3); }
.kpi-icon-amber  { background:rgba(245,158,11,0.15); color:#FBBF24; box-shadow:inset 0 0 0 1px rgba(245,158,11,0.3); }
.kpi-icon-blue   { background:rgba(59,130,246,0.15); color:#60A5FA; box-shadow:inset 0 0 0 1px rgba(59,130,246,0.3); }
.kpi-icon-pink   { background:rgba(236,72,153,0.15); color:#F472B6; box-shadow:inset 0 0 0 1px rgba(236,72,153,0.3); }
.kpi-icon-teal   { background:rgba(6,182,212,0.15);  color:#22D3EE; box-shadow:inset 0 0 0 1px rgba(6,182,212,0.3); }

.hub-kpi-label { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--ad-text-muted); margin-bottom:6px; }
.hub-kpi-value { font-size:28px; font-weight:800; color:var(--ad-text); line-height:1.1; margin-bottom:6px; }
.hub-kpi-sub   { font-size:12px; color:var(--ad-text-muted); font-weight:600; }

/* ── Chart Grid ── */
.hub-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-bottom:24px; }
.hub-grid-3 { display:grid; grid-template-columns:2fr 1fr 1fr; gap:24px; margin-bottom:24px; }
@media(max-width:1200px) { .hub-grid-2, .hub-grid-3 { grid-template-columns:1fr; } }

/* ── Chart Cards ── */
.hub-chart-card {
    background:var(--ad-bg-card); border:1px solid var(--ad-border); border-radius:24px; overflow:hidden;
    box-shadow:0 4px 20px rgba(0,0,0,0.03); position:relative;
}
.hub-chart-header {
    padding:20px 24px; border-bottom:1px solid var(--ad-border);
    display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;
}
.hub-chart-title { font-size:15px; font-weight:700; color:var(--ad-text); display:flex; align-items:center; gap:10px; }
.hub-chart-body { padding:24px; position:relative; z-index:1; }

/* ── Table Cards ── */
.hub-table-card {
    background:var(--ad-bg-card); border:1px solid var(--ad-border); border-radius:24px; overflow:hidden;
    box-shadow:0 4px 20px rgba(0,0,0,0.03); margin-bottom:24px; position:relative;
}
.hub-table-header {
    padding:20px 24px; border-bottom:1px solid var(--ad-border);
    display:flex; justify-content:space-between; align-items:center;
}
.hub-table-title { font-size:15px; font-weight:700; color:var(--ad-text); }
.hub-tbl { width:100%; border-collapse:separate; border-spacing:0; }
.hub-tbl th { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--ad-text-muted); padding:0 16px 16px 16px; border-bottom:1px solid var(--ad-border); white-space:nowrap; text-align:left; }
.hub-tbl td { padding:16px; font-size:13px; color:var(--ad-text); border-bottom:1px solid var(--ad-border); vertical-align:middle; transition:background 0.2s; }
.hub-tbl tr:last-child td { border-bottom:none; }
.hub-tbl tr:hover td { background:var(--ad-hover-bg); }

/* ── DOW Bar ── */
.dow-grid { display:flex; gap:8px; align-items:flex-end; height:160px; padding-top:10px; }
.dow-bar-wrap { flex:1; display:flex; flex-direction:column; align-items:center; gap:8px; height:100%; }
.dow-bar-outer { flex:1; display:flex; align-items:flex-end; width:100%; background:var(--ad-input-bg); border:1px solid var(--ad-border); border-radius:8px 8px 0 0; padding:0 2px; }
.dow-bar { width:100%; border-radius:6px 6px 0 0; min-height:4px; transition:height 0.6s cubic-bezier(0.34,1.56,0.64,1); background:linear-gradient(180deg,#8B5CF6,#4F46E5); box-shadow:0 -4px 12px rgba(139,92,246,0.4); }
.dow-bar:hover { filter:brightness(1.2); }
.dow-label { font-size:11px; font-weight:700; color:var(--ad-text-muted); text-transform:uppercase; }

/* ── Export Buttons ── */
.btn-pdf { background:linear-gradient(135deg,#EF4444,#B91C1C); color:#fff; border:none; padding:10px 20px; border-radius:12px; font-size:13px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:8px; transition:all 0.2s; box-shadow:0 4px 12px rgba(239,68,68,0.3); }
.btn-pdf:hover { transform:translateY(-1px); box-shadow:0 6px 16px rgba(239,68,68,0.4); }
.btn-csv { background:var(--ad-input-bg); color:var(--ad-text); border:1px solid var(--ad-border); padding:10px 20px; border-radius:12px; font-size:13px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:8px; transition:all 0.2s; text-decoration:none; }
.btn-csv:hover { background:var(--ad-hover-bg); color:var(--ad-text); }

/* ── Vendor rank badge ── */
.rank-badge { width:28px; height:28px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; font-size:12px; font-weight:800; }
.rank-1 { background:linear-gradient(135deg,#F59E0B,#D97706); color:#fff; box-shadow:0 2px 8px rgba(245,158,11,0.3); }
.rank-2 { background:linear-gradient(135deg,#9CA3AF,#6B7280); color:#fff; box-shadow:0 2px 8px rgba(156,163,175,0.3); }
.rank-3 { background:linear-gradient(135deg,#B4803A,#92672E); color:#fff; box-shadow:0 2px 8px rgba(180,128,74,0.3); }
.rank-n { background:var(--ad-input-bg); color:var(--ad-text-muted); border:1px solid var(--ad-border); }

/* ── Progress bars ── */
.rev-bar-track { height:6px; background:var(--ad-border); border-radius:6px; margin-top:6px; width:100%; overflow:hidden; }
.rev-bar-fill  { height:100%; border-radius:6px; background:linear-gradient(90deg,#6366F1,#8B5CF6); box-shadow:0 0 8px rgba(99,102,241,0.5); }
.neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 8px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; text-decoration: none; }
.neo-btn-outline:hover { background: var(--ad-hover-bg); color: var(--ad-text); }
</style>
@endpush

@section('admin_content')

{{-- ── HEADER ─────────────────────────────────────────────────────────────── --}}
<div class="hub-header no-print">
    <div class="hub-title">
        <i class="fas fa-chart-line" style="color:#818CF8;"></i>
        Analytics Hub
        <span class="title-badge">LIVE</span>
    </div>
    <div class="hub-actions">
        <button class="btn-pdf" onclick="window.print()">
            <i class="fas fa-file-pdf"></i> Export PDF
        </button>
        <a href="{{ request()->fullUrlWithQuery(['export' => 'csv']) }}" class="btn-csv">
            <i class="fas fa-file-csv" style="color:#10B981;"></i> Export CSV
        </a>
    </div>
</div>

{{-- ── DATE SELECTOR ────────────────────────────────────────────────────────── --}}
@php
    $presets = ['7' => 'Last 7 Days', '30' => 'Last 30 Days', '90' => 'Last 90 Days', 'year' => 'This Year'];
@endphp
<div class="hub-date-bar no-print">
    <span style="font-size:11px;font-weight:700;color:var(--ad-text-muted);letter-spacing:1px;text-transform:uppercase;">
        <i class="fas fa-calendar-alt me-1" style="color:#818CF8;"></i> Date Range
    </span>
    <div class="hub-date-presets">
        @foreach($presets as $key => $label)
            <a href="{{ request()->fullUrlWithQuery(['preset' => $key, 'from' => null, 'to' => null]) }}"
               class="hub-preset-btn {{ $preset === $key ? 'active' : '' }}">{{ $label }}</a>
        @endforeach
    </div>
    <form method="GET" action="{{ request()->url() }}" class="hub-custom-range">
        <input type="date" name="from" value="{{ $from }}">
        <span style="font-size:12px;color:var(--ad-text-muted);font-weight:600;">to</span>
        <input type="date" name="to" value="{{ $to }}">
        <button type="submit" class="hub-preset-btn active" style="flex-shrink:0;">Apply</button>
    </form>
    <span class="hub-period-label">
        <i class="fas fa-clock"></i>
        {{ \Carbon\Carbon::parse($from)->format('d M Y') }} &mdash; {{ \Carbon\Carbon::parse($to)->format('d M Y') }}
    </span>
</div>

{{-- ── KPI ROW ──────────────────────────────────────────────────────────────── --}}
<div class="hub-kpi-grid">
    <div class="hub-kpi-card kpi-indigo">
        <div class="kpi-icon-wrap kpi-icon-indigo"><i class="fas fa-coins"></i></div>
        <div class="hub-kpi-label">Gross Merchandise Value</div>
        <div class="hub-kpi-value">${{ number_format($totals['gmv'], 2) }}</div>
        <div class="hub-kpi-sub">Total sales processed</div>
    </div>
    <div class="hub-kpi-card kpi-green">
        <div class="kpi-icon-wrap kpi-icon-green"><i class="fas fa-percentage"></i></div>
        <div class="hub-kpi-label">Platform Commission</div>
        <div class="hub-kpi-value">${{ number_format($totals['commission'], 2) }}</div>
        <div class="hub-kpi-sub">{{ $totals['gmv'] > 0 ? round(($totals['commission'] / $totals['gmv']) * 100, 1) : 0 }}% of GMV</div>
    </div>
    <div class="hub-kpi-card kpi-amber">
        <div class="kpi-icon-wrap kpi-icon-amber"><i class="fas fa-bag-shopping"></i></div>
        <div class="hub-kpi-label">Total Orders</div>
        <div class="hub-kpi-value">{{ number_format($orderStats->total_orders ?? 0) }}</div>
        <div class="hub-kpi-sub">{{ number_format($orderStats->paid_orders ?? 0) }} paid orders</div>
    </div>
    <div class="hub-kpi-card kpi-blue">
        <div class="kpi-icon-wrap kpi-icon-blue"><i class="fas fa-users"></i></div>
        <div class="hub-kpi-label">Buying Customers</div>
        <div class="hub-kpi-value">{{ number_format($customerStats['ordering']) }}</div>
        <div class="hub-kpi-sub">{{ number_format($customerStats['new']) }} new this period</div>
    </div>
    <div class="hub-kpi-card kpi-teal">
        <div class="kpi-icon-wrap kpi-icon-teal"><i class="fas fa-wallet"></i></div>
        <div class="hub-kpi-label">Net Vendor Pay-out</div>
        <div class="hub-kpi-value">${{ number_format($totals['net'], 2) }}</div>
        <div class="hub-kpi-sub">After platform deductions</div>
    </div>
    <div class="hub-kpi-card kpi-pink">
        <div class="kpi-icon-wrap kpi-icon-pink"><i class="fas fa-star"></i></div>
        <div class="hub-kpi-label">Avg Rating</div>
        <div class="hub-kpi-value">{{ $reviewStats->avg_rating ?? '—' }} <span style="font-size:18px;color:#FBBF24;">★</span></div>
        <div class="hub-kpi-sub">{{ number_format($reviewStats->total ?? 0) }} reviews this period</div>
    </div>
    <div class="hub-kpi-card kpi-indigo">
        <div class="kpi-icon-wrap kpi-icon-indigo"><i class="fas fa-store"></i></div>
        <div class="hub-kpi-label">Active Vendors</div>
        <div class="hub-kpi-value">{{ $topVendors->filter(fn($v) => ($v->total_sales ?? 0) > 0)->count() }}</div>
        <div class="hub-kpi-sub">Vendors with sales this period</div>
    </div>
    <div class="hub-kpi-card kpi-green">
        <div class="kpi-icon-wrap kpi-icon-green"><i class="fas fa-receipt"></i></div>
        <div class="hub-kpi-label">Avg Order Value</div>
        <div class="hub-kpi-value">${{ ($orderStats->paid_orders ?? 0) > 0 ? number_format($totals['gmv'] / $orderStats->paid_orders, 2) : '0.00' }}</div>
        <div class="hub-kpi-sub">Per paid order</div>
    </div>
</div>

{{-- ── ROW 1: Revenue Trend (full width) ───────────────────────────────────── --}}
<div class="hub-chart-card" style="margin-bottom:24px;">
    <div class="hub-chart-header">
        <div class="hub-chart-title"><i class="fas fa-chart-area" style="color:#818CF8;"></i> Revenue Trend</div>
        <span style="font-size:12px;color:var(--ad-text-muted);font-weight:600;"><i class="fas fa-calendar-day me-1"></i>{{ \Carbon\Carbon::parse($from)->format('d M') }} — {{ \Carbon\Carbon::parse($to)->format('d M Y') }}</span>
    </div>
    <div class="hub-chart-body" style="position:relative; height:360px; width:100%;">
        @if($revenueRows->isEmpty())
            <div style="text-align:center;padding:48px 24px;">
                <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;border:1px solid var(--ad-border);">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No Revenue Data</div>
                <div style="color:var(--ad-text-muted);font-size:13px;">No revenue data found for this period.</div>
            </div>
        @else
            <canvas id="revTrendChart"></canvas>
        @endif
    </div>
</div>

{{-- ── ROW 2: Order Doughnut + DOW Heatmap ─────────────────────────────────── --}}
<div class="hub-grid-2">

    {{-- Order Status Doughnut --}}
    <div class="hub-chart-card">
        <div class="hub-chart-header">
            <div class="hub-chart-title"><i class="fas fa-chart-pie" style="color:#10B981;"></i> Order Distribution</div>
        </div>
        <div class="hub-chart-body" style="display:flex;align-items:center;gap:32px;flex-wrap:wrap;min-height:300px;">
            <div style="flex-shrink:0;width:200px;height:200px;position:relative;">
                <canvas id="orderDoughnut"></canvas>
            </div>
            <div style="flex:1;min-width:140px;">
                @php
                    $statusColors = ['paid'=>'#34D399','delivered'=>'#10B981','pending'=>'#FBBF24','failed'=>'#F87171','refunded'=>'#818CF8','cancelled'=>'#9CA3AF'];
                    $allStatuses  = $statusChart['labels']->zip($statusChart['data'], $statusChart['totals']);
                @endphp
                @foreach($allStatuses as [$label, $cnt, $total])
                @php $col = $statusColors[strtolower($label)] ?? '#6B7280'; @endphp
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;background:var(--ad-input-bg);border:1px solid var(--ad-border);padding:8px 12px;border-radius:10px;">
                    <span style="width:12px;height:12px;border-radius:50%;background:{{ $col }};flex-shrink:0;"></span>
                    <span style="font-size:13px;font-weight:700;color:var(--ad-text);flex:1;">{{ $label }}</span>
                    <span style="font-size:14px;font-weight:800;color:var(--ad-text);">{{ number_format($cnt) }}</span>
                    <span style="font-size:12px;color:#818CF8;font-weight:600;min-width:70px;text-align:right;">${{ number_format($total, 0) }}</span>
                </div>
                @endforeach
                @if($statusChart['labels']->isEmpty())
                    <p style="color:var(--ad-text-muted);text-align:center;font-size:13px;">No orders this period.</p>
                @endif
            </div>
        </div>
    </div>

    {{-- Day-of-Week Revenue Heatmap --}}
    <div class="hub-chart-card">
        <div class="hub-chart-header">
            <div class="hub-chart-title"><i class="fas fa-calendar-week" style="color:#F59E0B;"></i> Revenue by Day of Week</div>
        </div>
        <div class="hub-chart-body" style="min-height:300px;display:flex;flex-direction:column;justify-content:center;">
            @php $maxDow = $dowData->max() ?: 1; @endphp
            <div class="dow-grid">
                @foreach($dowLabels as $i => $day)
                @php $val = $dowData[$i] ?? 0; $pct = round(($val / $maxDow) * 100); @endphp
                <div class="dow-bar-wrap">
                    <div class="dow-bar-outer">
                        <div class="dow-bar" style="height:{{ max(4, $pct) }}%;opacity:{{ max(0.4, $pct/100) }};" title="{{ $day }}: {{ number_format($val, 2) }}"></div>
                    </div>
                    <div class="dow-label">{{ $day }}</div>
                </div>
                @endforeach
            </div>
            <div style="margin-top:24px;display:flex;justify-content:space-between;font-size:12px;color:var(--ad-text-muted);background:var(--ad-input-bg);padding:12px 16px;border-radius:12px;border:1px solid var(--ad-border);">
                <span>Busiest: <strong style="color:#818CF8;font-size:13px;">{{ $dowLabels[$dowData->search($dowData->max())] }}</strong></span>
                <span>Peak: <strong style="color:#34D399;font-size:13px;">${{ number_format($dowData->max(), 2) }}</strong></span>
            </div>
        </div>
    </div>
</div>

{{-- ── ROW 3: Top Vendors Bar + Top Products Horizontal Bar ─────────────────── --}}
<div class="hub-grid-2">

    {{-- Top Vendors Bar Chart --}}
    <div class="hub-chart-card">
        <div class="hub-chart-header">
            <div class="hub-chart-title"><i class="fas fa-trophy" style="color:#F59E0B;"></i> Top Vendors by Revenue</div>
            <a href="{{ route('admin.reports.vendors', request()->only(['preset','from','to'])) }}" class="neo-btn-outline" style="padding:4px 10px;font-size:11px;">Full report <i class="fas fa-arrow-right ms-1"></i></a>
        </div>
        <div class="hub-chart-body" style="position:relative; height:340px; width:100%;">
            @if($topVendors->isEmpty())
                <div style="text-align:center;padding:48px 24px;">
                    <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;border:1px solid var(--ad-border);">
                        <i class="fas fa-store-alt-slash"></i>
                    </div>
                    <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No Vendor Data</div>
                </div>
            @else
                <canvas id="vendorBarChart"></canvas>
            @endif
        </div>
    </div>

    {{-- Top Products Horizontal Bar --}}
    <div class="hub-chart-card">
        <div class="hub-chart-header">
            <div class="hub-chart-title"><i class="fas fa-box" style="color:#06B6D4;"></i> Top Products by Revenue</div>
            <a href="{{ route('admin.reports.products', request()->only(['preset','from','to'])) }}" class="neo-btn-outline" style="padding:4px 10px;font-size:11px;">Full report <i class="fas fa-arrow-right ms-1"></i></a>
        </div>
        <div class="hub-chart-body" style="position:relative; height:340px; width:100%;">
            @if($topProducts->isEmpty())
                <div style="text-align:center;padding:48px 24px;">
                    <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;border:1px solid var(--ad-border);">
                        <i class="fas fa-box-open"></i>
                    </div>
                    <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No Product Data</div>
                </div>
            @else
                <canvas id="productBarChart"></canvas>
            @endif
        </div>
    </div>
</div>

{{-- ── ROW 4: Top Vendors Table + Daily Breakdown ───────────────────────────── --}}
<div class="hub-grid-2">

    {{-- Top Vendors Table --}}
    <div class="hub-table-card">
        <div class="hub-table-header">
            <div class="hub-table-title"><i class="fas fa-store me-2" style="color:#818CF8;"></i>Vendor Leaderboard</div>
        </div>
        <div class="table-responsive">
            <table class="hub-tbl">
                <thead><tr>
                    <th style="padding-left:24px;">#</th><th>Vendor</th><th>Sales Revenue</th><th></th>
                </tr></thead>
                <tbody>
                @forelse($topVendors as $i => $v)
                @php $maxSales = $topVendors->max('total_sales') ?: 1; $pct = round((($v->total_sales ?? 0) / $maxSales) * 100); @endphp
                <tr>
                    <td style="padding-left:24px;"><span class="rank-badge {{ $i === 0 ? 'rank-1' : ($i === 1 ? 'rank-2' : ($i === 2 ? 'rank-3' : 'rank-n')) }}">{{ $i+1 }}</span></td>
                    <td>
                        <div style="display:flex;align-items:center;gap:12px;">
                            <div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#6366F1,#8B5CF6);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:14px;flex-shrink:0;">
                                {{ strtoupper(substr($v->vendorProfile?->brand_name ?? $v->name, 0, 1)) }}
                            </div>
                            <div>
                                <div style="font-weight:700;font-size:14px;color:var(--ad-text);">{{ $v->vendorProfile?->brand_name ?? $v->name }}</div>
                                <div style="font-size:12px;color:var(--ad-text-muted);">{{ $v->email }}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div style="font-weight:800;color:#34D399;font-size:14px;margin-bottom:4px;">${{ number_format($v->total_sales ?? 0, 2) }}</div>
                        <div class="rev-bar-track"><div class="rev-bar-fill" style="width:{{ $pct }}%;"></div></div>
                    </td>
                    <td style="padding-right:24px;text-align:right;">
                        <a href="{{ route('admin.vendors.show', $v->id) }}" class="neo-btn-outline"><i class="fas fa-eye"></i></a>
                    </td>
                </tr>
                @empty
                <tr><td colspan="4" class="text-center py-5" style="color:var(--ad-text-muted);">No vendor data.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
    </div>

    {{-- Daily Revenue Breakdown Table --}}
    <div class="hub-table-card">
        <div class="hub-table-header">
            <div class="hub-table-title"><i class="fas fa-table-cells me-2" style="color:#818CF8;"></i>Daily Revenue Breakdown</div>
        </div>
        <div class="table-responsive" style="max-height:430px;overflow-y:auto;">
            <table class="hub-tbl">
                <thead><tr>
                    <th style="padding-left:24px;">Date</th><th>GMV</th><th>Commission</th><th>Net</th>
                </tr></thead>
                <tbody>
                @forelse($revenueRows as $row)
                <tr>
                    <td style="padding-left:24px;font-family:monospace;color:var(--ad-text-muted);">{{ $row->d }}</td>
                    <td><span style="font-weight:700;color:var(--ad-text);">${{ number_format($row->gmv, 2) }}</span></td>
                    <td><span style="color:#818CF8;font-weight:600;">${{ number_format($row->commission, 2) }}</span></td>
                    <td><span style="font-weight:800;color:#34D399;">${{ number_format($row->gmv - $row->commission, 2) }}</span></td>
                </tr>
                @empty
                <tr><td colspan="4" class="text-center py-5" style="color:var(--ad-text-muted);">No data for this period.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>

@endsection

@push('scripts')
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<script>
function getComputedThemeColors() {
    const isLight = document.documentElement.classList.contains('light-mode');
    return {
        textColor: isLight ? '#64748B' : '#9CA3AF',
        gridColor: isLight ? '#E2E8F0' : 'rgba(255, 255, 255, 0.05)',
        tooltipBg: isLight ? '#FFFFFF' : 'rgba(17, 24, 39, 0.95)',
        tooltipText: isLight ? '#0F172A' : '#F8FAFC',
        tooltipBorder: isLight ? '#CBD5E1' : 'rgba(255, 255, 255, 0.1)',
        doughnutBorder: isLight ? '#FFFFFF' : '#111827'
    };
}

let revTrendChartInst = null;
let orderDoughnutInst = null;
let vendorBarChartInst = null;
let productBarChartInst = null;

function initHubCharts() {
    const theme = getComputedThemeColors();
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color = theme.textColor;

    const sharedTooltip = {
        backgroundColor: theme.tooltipBg,
        titleColor: theme.tooltipText,
        bodyColor: theme.tooltipText,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
        boxPadding: 6
    };

    // ── Revenue Trend Line Chart ──
    @if(!$revenueRows->isEmpty())
    const revEl = document.getElementById('revTrendChart');
    if (revEl) {
        if (revTrendChartInst) revTrendChartInst.destroy();
        const revCtx = revEl.getContext('2d');
        const gradientGMV = revCtx.createLinearGradient(0, 0, 0, 400);
        gradientGMV.addColorStop(0, 'rgba(99,102,241,0.2)');
        gradientGMV.addColorStop(1, 'rgba(99,102,241,0)');

        revTrendChartInst = new Chart(revCtx, {
            type: 'line',
            data: {
                labels: {!! json_encode($revenueLabels) !!},
                datasets: [
                    {
                        label: 'GMV',
                        data: {!! json_encode($gmvData) !!},
                        borderColor: '#6366F1',
                        backgroundColor: gradientGMV,
                        tension: 0.4, fill: true, pointRadius: 0,
                        pointHoverRadius: 6, pointBackgroundColor: '#6366F1',
                        pointBorderColor: '#818CF8', pointBorderWidth: 2,
                        borderWidth: 3,
                    },
                    {
                        label: 'Commission',
                        data: {!! json_encode($commData) !!},
                        borderColor: '#10B981',
                        backgroundColor: 'transparent',
                        tension: 0.4, fill: false, pointRadius: 0,
                        pointHoverRadius: 6, pointBackgroundColor: '#10B981',
                        pointBorderColor: '#34D399', borderWidth: 2,
                        borderDash: [5, 5]
                    },
                    {
                        label: 'Net Revenue',
                        data: {!! json_encode($netData) !!},
                        borderColor: '#F59E0B',
                        backgroundColor: 'transparent',
                        tension: 0.4, fill: false, pointRadius: 0,
                        pointHoverRadius: 6, pointBackgroundColor: '#F59E0B',
                        pointBorderColor: '#FBBF24', borderWidth: 2,
                    },
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { position: 'top', labels: { usePointStyle: true, padding: 20, font: { size: 12, weight: '600' }, color: theme.textColor } },
                    tooltip: { ...sharedTooltip, callbacks: { label: (i) => ' ' + i.dataset.label + ': $' + parseFloat(i.raw).toLocaleString(undefined,{minimumFractionDigits:2}) } }
                },
                scales: {
                    y: { grid: { color: theme.gridColor }, ticks: { callback: v => '$' + v.toLocaleString(), font: { size: 11 }, color: theme.textColor } },
                    x: { grid: { display: false }, ticks: { font: { size: 11 }, color: theme.textColor } }
                }
            }
        });
    }
    @endif

    // ── Order Status Doughnut ──
    @if(!$statusChart['labels']->isEmpty())
    const doughnutEl = document.getElementById('orderDoughnut');
    if (doughnutEl) {
        if (orderDoughnutInst) orderDoughnutInst.destroy();
        const statusColorsMap = { Paid:'#10B981', Delivered:'#059669', Pending:'#F59E0B', Failed:'#EF4444', Refunded:'#6366F1', Cancelled:'#6B7280' };
        orderDoughnutInst = new Chart(doughnutEl, {
            type: 'doughnut',
            data: {
                labels: {!! json_encode($statusChart['labels']) !!},
                datasets: [{
                    data: {!! json_encode($statusChart['data']) !!},
                    backgroundColor: {!! json_encode($statusChart['labels']->map(fn($l) => $statusColorsMap[$l] ?? '#6B7280')->values()) !!},
                    borderWidth: 2, borderColor: theme.doughnutBorder, hoverOffset: 8,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '75%',
                plugins: {
                    legend: { display: false },
                    tooltip: sharedTooltip
                }
            }
        });
    }
    @endif

    // ── Top Vendors Bar Chart ──
    @if(!$topVendors->isEmpty())
    const vendorEl = document.getElementById('vendorBarChart');
    if (vendorEl) {
        if (vendorBarChartInst) vendorBarChartInst.destroy();
        vendorBarChartInst = new Chart(vendorEl, {
            type: 'bar',
            data: {
                labels: {!! json_encode($vendorChart['labels']) !!},
                datasets: [{
                    label: 'Revenue ($)',
                    data: {!! json_encode($vendorChart['data']) !!},
                    backgroundColor: (ctx) => {
                        const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
                        g.addColorStop(0, 'rgba(139,92,246,1)');
                        g.addColorStop(1, 'rgba(99,102,241,0.2)');
                        return g;
                    },
                    borderRadius: 8, borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { ...sharedTooltip, callbacks: { label: (i) => ' Revenue: $' + parseFloat(i.raw).toLocaleString(undefined,{minimumFractionDigits:2}) } }
                },
                scales: {
                    y: { grid: { color: theme.gridColor }, ticks: { callback: v => '$' + v.toLocaleString(), font:{size:11}, color: theme.textColor } },
                    x: { grid: { display: false }, ticks: { font:{size:11}, maxRotation:30, color: theme.textColor } }
                }
            }
        });
    }
    @endif

    // ── Top Products Horizontal Bar ──
    @if(!$topProducts->isEmpty())
    const prodEl = document.getElementById('productBarChart');
    if (prodEl) {
        if (productBarChartInst) productBarChartInst.destroy();
        productBarChartInst = new Chart(prodEl, {
            type: 'bar',
            data: {
                labels: {!! json_encode($productChart['labels']) !!},
                datasets: [{
                    label: 'Revenue ($)',
                    data: {!! json_encode($productChart['data']) !!},
                    backgroundColor: (ctx) => {
                        const g = ctx.chart.ctx.createLinearGradient(ctx.chart.width, 0, 0, 0);
                        g.addColorStop(0, 'rgba(6,182,212,1)');
                        g.addColorStop(1, 'rgba(59,130,246,0.2)');
                        return g;
                    },
                    borderRadius: 8, borderSkipped: false,
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { ...sharedTooltip, callbacks: { label: (i) => ' Revenue: $' + parseFloat(i.raw).toLocaleString(undefined,{minimumFractionDigits:2}) } }
                },
                scales: {
                    x: { grid: { color: theme.gridColor }, ticks: { callback: v => '$' + v.toLocaleString(), font:{size:11}, color: theme.textColor } },
                    y: { grid: { display: false }, ticks: { font:{size:11}, color: theme.textColor } }
                }
            }
        });
    }
    @endif
}

document.addEventListener('DOMContentLoaded', initHubCharts);
window.addEventListener('admin-theme-changed', initHubCharts);
</script>
@endpush
