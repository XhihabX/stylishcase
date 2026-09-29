@extends('layouts.admin')
@section('page_title', 'Revenue & Payouts')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    
    /* ── BENTO BOX ── */
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 24px;
        border: 1px solid var(--ad-border);
        box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }
    .bento-header {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border);
    }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── BUTTONS ── */
    .neo-btn-primary { background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    .neo-btn-outline {
        background: var(--ad-input-bg); color: var(--ad-text); font-size: 13px; font-weight: 600;
        padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border);
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap:8px; text-decoration: none;
    }
    .neo-btn-outline:hover { background: var(--ad-hover-bg); color: var(--ad-text); }
    .neo-btn-sm { padding: 6px 12px; font-size: 11px; border-radius: 8px; }
    .neo-input { width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 12px; padding: 8px 14px; color: var(--ad-text); font-size: 13px; }
    
    /* ── TOTALS CARDS ── */
    .total-card {
        background: var(--ad-bg-card); border: 1px solid var(--ad-border); border-radius: 16px; padding: 24px; height: 100%; transition: all 0.2s; box-shadow: 0 4px 20px rgba(0,0,0,0.03);
    }
    .total-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
    .tc-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
    .tc-value { font-size: 28px; font-weight: 800; color: var(--ad-text); line-height: 1; font-feature-settings: "tnum"; }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -24px; padding: 0 24px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 600px; }
    .neo-table th { 
        font-size: 10px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; 
        padding: 0 16px 16px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap;
    }
    .neo-table td { 
        padding: 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s;
    }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-chart-line" style="color:#818CF8;"></i> Revenue & Payouts</h1>
        <p class="text-muted m-0 mt-1" style="font-size: 12px;">Daily audit breakdowns, gross volume, net platform commissions & vendor disbursements.</p>
    </div>
    <a href="{{ request()->fullUrlWithQuery(['export' => 'csv']) }}" class="neo-btn-outline">
        <i class="fas fa-download"></i> Export CSV
    </a>
</div>

{{-- Filters --}}
@include('admin.reports.partials.date-selector')

{{-- KPI Row --}}
<div class="row g-4 mb-4">
    <div class="col-md-4">
        <div class="total-card">
            <div class="tc-label">Gross Merchandise Value</div>
            <div class="tc-value">${{ number_format($totals['gmv'], 2) }}</div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="total-card" style="border-color:rgba(16,185,129,0.3); background:rgba(16,185,129,0.05);">
            <div class="tc-label" style="color:#34D399;">Platform Commission</div>
            <div class="tc-value" style="color:#34D399;">${{ number_format($totals['commission'], 2) }}</div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="total-card">
            <div class="tc-label">Net Revenue (Vendor Pay)</div>
            <div class="tc-value">${{ number_format($totals['net'], 2) }}</div>
        </div>
    </div>
</div>

{{-- 3-Line Chart --}}
<div class="bento-box">
    <div class="bento-header">
        <div class="bento-title"><i class="fas fa-chart-area" style="color:#6366F1;"></i> Revenue Trend</div>
    </div>
    <div style="padding:16px;">
        <canvas id="revenueChart" height="90"></canvas>
    </div>
</div>

{{-- Data Table --}}
<div class="bento-box" style="padding-bottom: 0;">
    <div class="bento-header">
        <div class="bento-title"><i class="fas fa-table" style="color:#818CF8;"></i> Daily Breakdown</div>
    </div>
    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Orders</th>
                    <th>Gross Merchandise Value</th>
                    <th>Platform Commission</th>
                    <th>Net Vendor Payout</th>
                    <th>Platform Margin</th>
                </tr>
            </thead>
            <tbody>
                @forelse($revenueRows as $row)
                @php 
                    $margin = $row->gmv > 0 ? round(($row->commission / $row->gmv) * 100, 1) : 0;
                @endphp
                <tr>
                    <td><span style="font-family:monospace;font-size:12px;color:var(--ad-text-muted);">{{ $row->d }}</span></td>
                    <td><span style="font-weight:700;color:var(--ad-text);">{{ number_format($row->order_count) }}</span></td>
                    <td><span style="font-weight:700;color:var(--ad-text);">${{ number_format($row->gmv, 2) }}</span></td>
                    <td><span style="color:#34D399;font-weight:700;">+${{ number_format($row->commission, 2) }}</span></td>
                    <td><span style="font-weight:700;color:var(--ad-text);">${{ number_format($row->gmv - $row->commission, 2) }}</span></td>
                    <td><span class="badge" style="background:rgba(99,102,241,0.15);color:var(--ad-accent);font-size:11px;border:1px solid rgba(99,102,241,0.25);">{{ $margin }}%</span></td>
                </tr>
                @empty
                <tr>
                    <td colspan="6" style="text-align:center;padding:48px 24px;">
                        <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;border:1px solid var(--ad-border);">
                            <i class="fas fa-chart-bar"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No Data Found</div>
                        <div style="color:var(--ad-text-muted);font-size:13px;">There is no revenue data for this period.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection

@push('scripts')
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<script>
let revChartInstance = null;

function renderRevenueChart() {
    const isLight = document.documentElement.classList.contains('light-mode');
    const textColor = isLight ? '#64748B' : '#9CA3AF';
    const gridColor = isLight ? '#E2E8F0' : 'rgba(255, 255, 255, 0.05)';
    const tooltipBg = isLight ? '#FFFFFF' : 'rgba(17, 24, 39, 0.95)';
    const tooltipText = isLight ? '#0F172A' : '#F8FAFC';
    const tooltipBorder = isLight ? '#CBD5E1' : 'rgba(255, 255, 255, 0.1)';

    Chart.defaults.color = textColor;
    Chart.defaults.font.family = "'Inter', sans-serif";

    const el = document.getElementById('revenueChart');
    if (!el) return;
    if (revChartInstance) revChartInstance.destroy();

    revChartInstance = new Chart(el, {
        type: 'line',
        data: {
            labels: {!! json_encode($chartLabels) !!},
            datasets: [
                {
                    label: 'GMV',
                    data: {!! json_encode($gmvData) !!},
                    borderColor: '#818CF8', backgroundColor: 'rgba(129, 140, 248, 0.1)',
                    tension: 0.4, fill: true, pointRadius: 3, borderWidth: 2,
                },
                {
                    label: 'Commission',
                    data: {!! json_encode($commData) !!},
                    borderColor: '#34D399', backgroundColor: 'rgba(52, 211, 153, 0.1)',
                    tension: 0.4, fill: false, pointRadius: 3, borderWidth: 2,
                },
                {
                    label: 'Net Revenue',
                    data: {!! json_encode($netData) !!},
                    borderColor: '#FBBF24', backgroundColor: 'rgba(251, 191, 36, 0.1)',
                    tension: 0.4, fill: false, pointRadius: 3, borderDash: [5,4], borderWidth: 2,
                },
            ]
        },
        options: {
            responsive: true,
            interaction: { mode: 'index', intersect: false },
            plugins: { 
                legend: { 
                    position: 'top',
                    labels: { color: textColor, font: { weight: '600' } }
                },
                tooltip: {
                    backgroundColor: tooltipBg,
                    titleColor: tooltipText,
                    bodyColor: tooltipText,
                    borderColor: tooltipBorder,
                    borderWidth: 1,
                    padding: 12
                }
            },
            scales: {
                y: { grid: { color: gridColor }, ticks: { callback: v => '$' + v.toLocaleString(), color: textColor } },
                x: { grid: { display: false }, ticks: { color: textColor } }
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', renderRevenueChart);
window.addEventListener('admin-theme-changed', renderRevenueChart);
</script>
@endpush
