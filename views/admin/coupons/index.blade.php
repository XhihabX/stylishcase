@extends('layouts.admin')
@section('page_title', 'Coupons')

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
    .neo-input, .neo-select {
        width: 100%;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        padding: 10px 16px;
        color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif;
        transition: all 0.2s;
    }
    .neo-select option { background: var(--ad-bg-card); color: var(--ad-text); }
    .neo-input:focus, .neo-select:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-bg-card); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }

    /* ── BUTTONS ── */
    .neo-btn-primary {
        background: linear-gradient(135deg, #6366F1, #8B5CF6);
        color: #fff; font-size: 13px; font-weight: 700;
        padding: 10px 20px; border-radius: 12px; border: none;
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none;
    }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline {
        background: var(--ad-hover-bg); color: var(--ad-text); font-size: 13px; font-weight: 600;
        padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border);
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; text-decoration: none;
    }
    .neo-btn-outline:hover { background: var(--ad-border); color: var(--ad-text); }
    
    .neo-action-btn {
        width: 32px; height: 32px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
        background: var(--ad-hover-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border); transition: all 0.2s; text-decoration: none; cursor: pointer;
    }
    .neo-action-btn:hover { background: var(--ad-border); color: var(--ad-text); }
    .neo-action-btn.rose { background: rgba(239,68,68,0.1); color: #EF4444; border-color: rgba(239,68,68,0.2); }
    .neo-action-btn.rose:hover { background: rgba(239,68,68,0.2); color: #EF4444; }

    /* ── BADGES ── */
    .neo-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .neo-badge.green   { background: rgba(16,185,129,0.15); color: #10B981; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .neo-badge.amber   { background: rgba(245,158,11,0.15); color: #F59E0B; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }
    .neo-badge.red     { background: rgba(239,68,68,0.15); color: #EF4444; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }
    .neo-badge.gray    { background: var(--ad-hover-bg); color: var(--ad-text-muted); box-shadow: inset 0 0 0 1px var(--ad-border); }
    .neo-badge.indigo  { background: rgba(99,102,241,0.15); color: #818CF8; box-shadow: inset 0 0 0 1px rgba(99,102,241,0.3); }
    .neo-badge.blue    { background: rgba(59,130,246,0.15); color: #60A5FA; box-shadow: inset 0 0 0 1px rgba(59,130,246,0.3); }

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
        <h1 class="page-title"><i class="fas fa-ticket" style="color:#A78BFA;"></i> Coupon Engine</h1>
        <p class="page-subtitle">{{ $coupons->total() }} coupons total</p>
    </div>
    <a href="{{ route('admin.coupons.create') }}" class="neo-btn-primary">
        <i class="fas fa-plus"></i> Create Coupon
    </a>
</div>

{{-- Filters --}}
<div class="bento-box mb-4">
    <form method="GET" action="{{ route('admin.coupons.index') }}" class="row g-3 align-items-end">
        <div class="col-md-5">
            <div style="position:relative;">
                <i class="fas fa-search" style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:#6B7280;font-size:13px;"></i>
                <input type="text" name="search" value="{{ request('search') }}" placeholder="Coupon code..."
                       class="neo-input" style="padding-left:38px;font-family:monospace;">
            </div>
        </div>
        <div class="col-md-3">
            <select name="type" class="neo-select">
                <option value="">All Types</option>
                <option value="percentage" {{ request('type') === 'percentage' ? 'selected' : '' }}>Percentage (%)</option>
                <option value="fixed"      {{ request('type') === 'fixed'      ? 'selected' : '' }}>Fixed ($)</option>
            </select>
        </div>
        <div class="col-md-2"><button type="submit" class="neo-btn-primary w-100"><i class="fas fa-search"></i> Filter</button></div>
        <div class="col-md-2"><a href="{{ route('admin.coupons.index') }}" class="neo-btn-outline w-100">Clear</a></div>
    </form>
</div>

{{-- Table --}}
<div class="bento-box">
    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Code</th>
                    <th>Type</th>
                    <th>Value</th>
                    <th>Min Order</th>
                    <th>Uses</th>
                    <th>Validity</th>
                    <th>Status</th>
                    <th style="text-align:right;">Actions</th>
                </tr>
            </thead>
            <tbody>
                @forelse($coupons as $coupon)
                @php $valid = $coupon->isValid(); @endphp
                <tr>
                    <td>
                        <div style="display:flex;align-items:center;gap:8px;">
                            <code style="background:rgba(99,102,241,0.1);color:#818CF8;padding:4px 8px;border-radius:6px;font-size:13px;font-weight:700;box-shadow:inset 0 0 0 1px rgba(99,102,241,0.2);">
                                {{ $coupon->code }}
                            </code>
                            @if($coupon->description)
                            <span style="font-size:11px;color:#9CA3AF;">{{ Str::limit($coupon->description, 30) }}</span>
                            @endif
                        </div>
                    </td>
                    <td>
                        @if($coupon->type === 'percentage')
                            <span class="neo-badge indigo"><i class="fas fa-percent me-1"></i>Percentage</span>
                        @else
                            <span class="neo-badge blue"><i class="fas fa-dollar-sign me-1"></i>Fixed</span>
                        @endif
                    </td>
                    <td style="font-weight:800;font-size:15px;color:var(--ad-text);">{{ $coupon->formatted_value }}</td>
                    <td style="font-size:13px;color:var(--ad-text-muted);">${{ number_format($coupon->min_order_amount, 2) }}</td>
                    <td>
                        <span style="font-weight:700;color:var(--ad-text);">{{ $coupon->usages_count }}</span>
                        @if($coupon->max_uses)
                            <span style="color:var(--ad-text-muted);font-size:12px;"> / {{ $coupon->max_uses }}</span>
                        @else
                            <span style="color:var(--ad-text-muted);font-size:12px;"> / &infin;</span>
                        @endif
                    </td>
                    <td>
                        <div style="font-size:12px;color:var(--ad-text-muted);">
                            @if($coupon->valid_from)
                                From: <span style="color:var(--ad-text);">{{ $coupon->valid_from->format('d M Y') }}</span><br>
                            @endif
                            @if($coupon->valid_until)
                                Until: <span style="color:var(--ad-text);">{{ $coupon->valid_until->format('d M Y') }}</span>
                            @else
                                No expiry
                            @endif
                        </div>
                    </td>
                    <td>
                        @if(! $coupon->is_active)
                            <span class="neo-badge gray">Disabled</span>
                        @elseif($coupon->valid_until && $coupon->valid_until->isPast())
                            <span class="neo-badge red">Expired</span>
                        @elseif($coupon->max_uses && $coupon->usages_count >= $coupon->max_uses)
                            <span class="neo-badge amber">Exhausted</span>
                        @else
                            <span class="neo-badge green">Active</span>
                        @endif
                    </td>
                    <td style="text-align:right;">
                        <div style="display:inline-flex;gap:8px;">
                            <a href="{{ route('admin.coupons.show', $coupon) }}" class="neo-action-btn" title="Usage Log">
                                <i class="fas fa-chart-bar"></i>
                            </a>
                            <a href="{{ route('admin.coupons.edit', $coupon) }}" class="neo-action-btn" title="Edit">
                                <i class="fas fa-pencil"></i>
                            </a>
                            <form method="POST" action="{{ route('admin.coupons.destroy', $coupon) }}" style="margin:0;"
                                  onsubmit="return confirm('Delete coupon {{ $coupon->code }}?')">
                                @csrf @method('DELETE')
                                <button type="submit" class="neo-action-btn rose border-0" title="Delete">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </form>
                        </div>
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="8" style="text-align:center;padding:48px 24px;">
                        <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-hover-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;">
                            <i class="fas fa-ticket"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No coupons found</div>
                        <div style="color:var(--ad-text-muted);font-size:13px;">Create one above to get started.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>
    
    @if($coupons->hasPages())
    <div style="display:flex; justify-content:flex-end; margin-top:20px;">
        {{ $coupons->links() }}
    </div>
    @endif
</div>
@endsection

