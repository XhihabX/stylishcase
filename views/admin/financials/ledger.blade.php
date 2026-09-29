@extends('layouts.admin')
@section('page_title', 'Commission Ledger')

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

    /* ── FORM & FILTERS ── */
    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input-wrap { position: relative; }
    .neo-input-wrap i { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: var(--ad-text-muted); font-size: 13px; }
    .neo-input, .neo-select {
        width: 100%;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        padding: 10px 16px;
        color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif;
        transition: all 0.2s;
    }
    .neo-input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.5); cursor: pointer; }
    .neo-input:focus, .neo-select:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-bg-card); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }

    /* ── BUTTONS ── */
    .neo-btn-primary {
        background: linear-gradient(135deg, #6366F1, #8B5CF6);
        color: #fff; font-size: 13px; font-weight: 700;
        padding: 10px 20px; border-radius: 12px; border: none;
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        box-shadow: 0 4px 12px rgba(99,102,241,0.3); width: 100%; text-decoration: none;
    }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline {
        background: var(--ad-hover-bg); color: var(--ad-text); font-size: 13px; font-weight: 600;
        padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border);
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; width: 100%; text-decoration: none;
    }
    .neo-btn-outline:hover { background: var(--ad-border); color: var(--ad-text); }

    /* ── TOTALS CARDS ── */
    .total-card {
        background: var(--ad-hover-bg); border: 1px solid var(--ad-border); border-radius: 14px; padding: 16px 20px; height: 100%; transition: all 0.2s;
    }
    .total-card:hover { background: var(--ad-border); transform: translateY(-2px); }
    .tc-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px; }
    .tc-value { font-size: 22px; font-weight: 800; color: var(--ad-text); line-height: 1.1; font-feature-settings: "tnum"; }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -24px; padding: 0 24px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 900px; }
    .neo-table th { 
        font-size: 10px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; 
        padding: 0 16px 16px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap;
    }
    .neo-table td { 
        padding: 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s;
    }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }
    .neo-table tfoot td { padding: 16px; border-top: 2px solid var(--ad-border); font-weight: 800; font-size: 14px; background: var(--ad-hover-bg); }

    /* ── PAGINATION ── */
    .pagination { margin: 0; display: flex; gap: 4px; }
    .page-item .page-link { 
        background: var(--ad-hover-bg); border: 1px solid var(--ad-border); color: var(--ad-text-muted); border-radius: 8px; font-size: 13px; font-weight: 600;
    }
    .page-item.active .page-link { 
        background: linear-gradient(135deg, #6366F1, #8B5CF6); border-color: transparent; color: #fff;
    }
    .page-item.disabled .page-link { opacity: 0.5; background: transparent; }
    .page-item .page-link:hover:not(.active) { background: var(--ad-border); color: var(--ad-text); }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-table-list" style="color:#A78BFA;"></i> Commission Ledger</h1>
        <p class="page-subtitle">Itemized breakdown of all commissions earned by the platform.</p>
    </div>
    <a href="{{ route('admin.financials.ledger', array_merge(request()->query(), ['export'=>'csv'])) }}"
       class="neo-btn-primary" style="width:auto;">
        <i class="fas fa-download"></i> Export CSV
    </a>
</div>

{{-- Filters --}}
<div class="bento-box">
    <form method="GET" action="{{ route('admin.financials.ledger') }}" class="row g-3 align-items-end">
        <div class="col-md-3">
            <label class="neo-label">Date From</label>
            <input type="date" name="from" value="{{ request('from') }}" class="neo-input">
        </div>
        <div class="col-md-3">
            <label class="neo-label">Date To</label>
            <input type="date" name="to" value="{{ request('to') }}" class="neo-input">
        </div>
        <div class="col-md-2">
            <button type="submit" class="neo-btn-primary"><i class="fas fa-filter"></i> Filter</button>
        </div>
        <div class="col-md-2">
            <a href="{{ route('admin.financials.ledger') }}" class="neo-btn-outline">Clear</a>
        </div>
    </form>
</div>

{{-- Totals Summary --}}
<div class="row g-4 mb-4">
    <div class="col-md-4">
        <div class="total-card">
            <div class="tc-label">Total Sales</div>
            <div class="tc-value">${{ number_format($totals['subtotal'], 2) }}</div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="total-card" style="border-color:rgba(16,185,129,0.2); background:rgba(16,185,129,0.05); box-shadow:inset 0 0 20px rgba(16,185,129,0.05);">
            <div class="tc-label" style="color:#34D399;">Platform Commissions</div>
            <div class="tc-value" style="color:#34D399;">${{ number_format($totals['commission'], 2) }}</div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="total-card">
            <div class="tc-label">Vendor Earnings</div>
            <div class="tc-value">${{ number_format($totals['earnings'], 2) }}</div>
        </div>
    </div>
</div>

{{-- Ledger Table --}}
<div class="bento-box" style="padding-bottom: 0;">
    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Product</th>
                    <th>Vendor</th>
                    <th>Customer</th>
                    <th>Sale Amount</th>
                    <th>Commission</th>
                    <th>Vendor Earnings</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>
                @forelse($ledger as $item)
                <tr>
                    <td>
                        <a href="{{ route('admin.orders.show', $item->order_id) }}"
                           style="font-family:monospace;font-weight:700;color:#818CF8;text-decoration:none;">
                            {{ $item->order?->order_number ?? '—' }}
                        </a>
                    </td>
                    <td>
                        <div style="max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;color:var(--ad-text);">
                            {{ $item->product?->title ?? '—' }}
                        </div>
                    </td>
                    <td><span style="color:var(--ad-text);">{{ $item->vendor?->vendorProfile?->brand_name ?? $item->vendor?->name ?? '—' }}</span></td>
                    <td><span style="color:var(--ad-text);">{{ $item->order?->customer?->name ?? 'Guest' }}</span></td>
                    <td><span style="font-weight:800;color:var(--ad-text);">${{ number_format($item->subtotal, 2) }}</span></td>
                    <td>
                        <div style="display:inline-block;">
                            <span style="font-weight:800;color:#34D399;font-size:15px;">+${{ number_format($item->commission_amount, 2) }}</span>
                            @if($item->subtotal > 0)
                            <div style="font-size:10px;color:var(--ad-text-muted);margin-top:2px;background:var(--ad-hover-bg);display:inline-block;padding:2px 6px;border-radius:4px;">
                                {{ round(($item->commission_amount / $item->subtotal) * 100, 1) }}% fee
                            </div>
                            @endif
                        </div>
                    </td>
                    <td><span style="font-weight:800;color:var(--ad-text);">${{ number_format($item->vendor_earnings, 2) }}</span></td>
                    <td><span style="font-size:12px;color:var(--ad-text-muted);">{{ $item->created_at->format('M d, Y') }}</span></td>
                </tr>
                @empty
                <tr>
                    <td colspan="8" style="text-align:center;padding:48px 24px;">
                        <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-hover-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;">
                            <i class="fas fa-table-list"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No Ledger Data Found</div>
                        <div style="color:var(--ad-text-muted);font-size:13px;">There are no commissions recorded for this period.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
            @if($ledger->isNotEmpty())
            <tfoot>
                <tr>
                    <td colspan="4" style="text-align:right;padding-right:24px;font-size:12px;color:var(--ad-text-muted);text-transform:uppercase;letter-spacing:1px;">Page Totals:</td>
                    <td style="color:var(--ad-text);">${{ number_format($ledger->sum('subtotal'), 2) }}</td>
                    <td style="color:#34D399;">+${{ number_format($ledger->sum('commission_amount'), 2) }}</td>
                    <td style="color:var(--ad-text);">${{ number_format($ledger->sum('vendor_earnings'), 2) }}</td>
                    <td></td>
                </tr>
            </tfoot>
            @endif
        </table>
    </div>
    @if($ledger->hasPages())
    <div style="padding: 16px 24px; display:flex; justify-content:flex-end; border-top:1px solid var(--ad-border); background:var(--ad-hover-bg);">
        {{ $ledger->links() }}
    </div>
    @endif
</div>
@endsection
