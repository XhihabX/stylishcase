@extends('layouts.admin')
@section('page_title', 'Product Sales')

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
    .badge-indigo { background: rgba(99,102,241,0.12); color: var(--ad-accent); border: 1px solid rgba(99,102,241,0.25); }
    .badge-gray   { background: var(--ad-input-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border); }
</style>
@endpush

@section('admin_content')

{{-- Header --}}
<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-boxes-stacked" style="color:var(--ad-accent);"></i> Product Sales</h1>
        <p class="text-muted m-0 mt-1" style="font-size: 12px;">Detailed inventory turnover, realization pricing & vendor sales velocity.</p>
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

{{-- Filters & Date Preset --}}
@include('admin.reports.partials.date-selector')

{{-- 4 Summary KPI Cards --}}
<div class="row g-3 mb-4">
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Total Units Sold</div>
            <div class="sc-val">{{ number_format($summary['total_units']) }}</div>
            <div class="sc-sub"><i class="fas fa-box text-primary me-1"></i> Across {{ $summary['unique_items'] }} distinct products</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Total Generated Revenue</div>
            <div class="sc-val" style="color:#10B981;">${{ number_format($summary['total_revenue'], 2) }}</div>
            <div class="sc-sub"><i class="fas fa-coins text-success me-1"></i> Gross catalog sales</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Active Velocity Items</div>
            <div class="sc-val">{{ number_format($summary['unique_items']) }}</div>
            <div class="sc-sub"><i class="fas fa-chart-line text-info me-1"></i> Products with transactions</div>
        </div>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
        <div class="summary-card">
            <div class="sc-lbl">Top Velocity Item</div>
            <div class="sc-val text-truncate" style="font-size: 16px; margin-top: 4px;" title="{{ $summary['top_item']?->product?->title ?? 'N/A' }}">
                {{ $summary['top_item']?->product?->title ?? 'None' }}
            </div>
            <div class="sc-sub text-emerald-400 fw-bold">
                ${{ number_format($summary['top_item']?->revenue ?? 0, 2) }} ({{ $summary['top_item']?->units_sold ?? 0 }} sold)
            </div>
        </div>
    </div>
</div>

{{-- Search & Category Filter Toolbar --}}
<div class="bento-box mb-4 py-3">
    <form method="GET" action="{{ route('admin.reports.products') }}" class="d-flex flex-wrap align-items-center gap-3">
        <input type="hidden" name="preset" value="{{ $preset }}">
        @if(request('from')) <input type="hidden" name="from" value="{{ request('from') }}"> @endif
        @if(request('to')) <input type="hidden" name="to" value="{{ request('to') }}"> @endif

        <div style="flex:1; min-width: 220px;">
            <input type="text" name="search" value="{{ $search }}" class="neo-input w-100" placeholder="Search product title or vendor brand...">
        </div>

        <div style="width: 200px;">
            <select name="category_id" class="neo-input w-100">
                <option value="">All Categories</option>
                @foreach($categories as $cat)
                    <option value="{{ $cat->id }}" {{ $categoryId == $cat->id ? 'selected' : '' }}>{{ $cat->name }}</option>
                @endforeach
            </select>
        </div>

        <button type="submit" class="neo-btn-primary">
            <i class="fas fa-filter"></i> Apply Filter
        </button>

        @if($search || $categoryId)
            <a href="{{ route('admin.reports.products', ['preset' => $preset]) }}" class="neo-btn-outline">
                <i class="fas fa-rotate-left"></i> Reset
            </a>
        @endif
    </form>
</div>

{{-- Performance Table --}}
<div class="bento-box" style="padding-bottom:0;">
    <div class="bento-header">
        <span class="bento-title">
            <i class="fas fa-list-check" style="color:var(--ad-accent);"></i> Product Performance Ledger
        </span>
        <span class="text-muted" style="font-size:12px;">Showing {{ $products->firstItem() ?? 0 }}–{{ $products->lastItem() ?? 0 }} of {{ $products->total() }}</span>
    </div>

    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Product & Merchant</th>
                    <th>Category</th>
                    <th>Delivery Type</th>
                    <th>Units Sold</th>
                    <th>Total Revenue</th>
                    <th>Orders</th>
                    <th>Realized Avg Price</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                @forelse($products as $i => $item)
                @php
                    $prod = $item->product;
                    $avgPrice = $item->units_sold > 0 ? ($item->revenue / $item->units_sold) : 0;
                @endphp
                <tr>
                    <td><span style="color:var(--ad-text-muted);font-size:11.5px;font-family:monospace;">#{{ $products->firstItem() + $i }}</span></td>
                    <td style="max-width:280px;">
                        <div class="fw-bold text-truncate" style="color:var(--ad-text);" title="{{ $prod?->title ?? 'Product' }}">
                            {{ $prod?->title ?? 'Deleted or Inactive Product' }}
                        </div>
                        <div class="text-muted text-truncate" style="font-size: 11px;">
                            Seller: <strong style="color:var(--ad-text);">{{ $prod?->vendor?->vendorProfile?->brand_name ?? ($prod?->vendor?->name ?? 'Vendor') }}</strong>
                        </div>
                    </td>
                    <td><span class="badge-pill badge-gray">{{ $prod?->category?->name ?? 'General' }}</span></td>
                    <td><span class="badge-pill badge-indigo">{{ ucfirst(str_replace('_',' ', $prod?->product_type ?? 'instant')) }}</span></td>
                    <td><span class="fw-bold" style="color:var(--ad-text); font-size:13.5px;">{{ number_format($item->units_sold) }}</span></td>
                    <td><span class="fw-bold" style="color:#10B981; font-size:14px;">${{ number_format($item->revenue, 2) }}</span></td>
                    <td><span style="color:var(--ad-text-muted);">{{ number_format($item->order_count) }}</span></td>
                    <td><span class="fw-bold" style="color:var(--ad-accent);">${{ number_format($avgPrice, 2) }}</span></td>
                    <td>
                        @if($prod)
                            <a href="{{ route('admin.products.index', ['search' => $prod->title]) }}" class="btn-action-sm" title="Inspect Listing">
                                <i class="fas fa-arrow-up-right-from-square"></i> Inspect
                            </a>
                        @else
                            <span class="text-muted">—</span>
                        @endif
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="9" style="text-align:center;padding:48px 24px;">
                        <div style="width:60px;height:60px;border-radius:16px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:22px;border:1px solid var(--ad-border);">
                            <i class="fas fa-box-open"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:14px;margin-bottom:4px;">No Matching Product Data</div>
                        <div style="color:var(--ad-text-muted);font-size:12.5px;">No product sales velocity records match your active search and date parameters.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    @if($products->hasPages())
    <div class="d-flex justify-content-between align-items-center py-3 px-2 border-top" style="border-color:var(--ad-border)!important;">
        <span class="text-muted" style="font-size: 12px;">Showing {{ $products->firstItem() }} to {{ $products->lastItem() }} of {{ $products->total() }} entries</span>
        <div>{{ $products->links() }}</div>
    </div>
    @endif
</div>

@endsection
