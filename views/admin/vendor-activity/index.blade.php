@extends('layouts.admin')
@section('page_title', 'Vendor Audits Directory')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; margin-top: 4px; }
    
    /* ── BENTO BOX ── */
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 24px;
        border: 1px solid var(--ad-border);
        box-shadow: 0 4px 20px rgba(0,0,0,0.05);
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }

    /* ── FORM ELEMENTS ── */
    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input {
        width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 12px;
        padding: 10px 16px; color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif; transition: all 0.2s;
    }
    .neo-input:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-input-bg); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
    
    /* ── BUTTONS ── */
    .neo-btn-primary { background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 13px; font-weight: 600; padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; }
    .neo-btn-outline:hover { background: var(--ad-hover-bg); color: var(--ad-text); }

    /* ── VENDOR CARD ── */
    .vendor-card { background: var(--ad-bg-card); border-radius: 20px; border: 1px solid var(--ad-border); box-shadow: 0 4px 20px rgba(0,0,0,0.05); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); cursor: pointer; padding: 24px; position: relative; overflow: hidden; }
    .vendor-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 100%; background: linear-gradient(180deg, rgba(99,102,241,0.05) 0%, transparent 100%); opacity: 0; transition: opacity 0.3s; }
    .vendor-card:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.15); border-color: rgba(99,102,241,0.3); }
    .vendor-card:hover::before { opacity: 1; }
    
    .vc-avatar { width: 56px; height: 56px; border-radius: 16px; background: linear-gradient(135deg, #6366F1, #8B5CF6); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 24px; font-weight: 800; margin: 0 auto 16px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); position: relative; z-index: 1; }
    .vc-name { font-size: 15px; font-weight: 800; color: var(--ad-text); margin-bottom: 4px; position: relative; z-index: 1; }
    .vc-email { font-size: 12px; color: var(--ad-text-muted); margin-bottom: 16px; position: relative; z-index: 1; }
    
    .vc-stats { background: var(--ad-input-bg); border-radius: 12px; padding: 12px; display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 1; border: 1px solid var(--ad-border); }
    .vc-stat-label { font-size: 9px; font-weight: 800; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
    .vc-stat-value { font-size: 14px; font-weight: 800; color: var(--ad-text); }
    
    /* ── PAGINATION ── */
    .pagination { margin: 0; display: flex; gap: 4px; }
    .page-item .page-link { background: var(--ad-input-bg); border: 1px solid var(--ad-border); color: var(--ad-text-muted); border-radius: 8px; font-size: 13px; font-weight: 600; }
    .page-item.active .page-link { background: linear-gradient(135deg, #6366F1, #8B5CF6); border-color: transparent; color: #fff; }
    .page-item.disabled .page-link { opacity: 0.5; background: transparent; }
    .page-item .page-link:hover:not(.active) { background: var(--ad-hover-bg); color: var(--ad-text); }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-user-secret" style="color:#818CF8;"></i> Vendor Audits</h1>
        <p class="page-subtitle">Select a vendor to view their isolated activity timeline</p>
    </div>
</div>

<div class="bento-box mb-4">
    <form method="GET" action="{{ route('admin.vendor-activity.index') }}" class="row g-3 align-items-end">
        <div class="col-md-5">
            <label class="neo-label">Search Vendors</label>
            <div style="position:relative;">
                <i class="fas fa-search" style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--ad-text-muted);font-size:13px;"></i>
                <input type="text" name="search" value="{{ request('search') }}" placeholder="Brand name, email..." class="neo-input" style="padding-left:38px;">
            </div>
        </div>
        <div class="col-md-2"><button type="submit" class="neo-btn-primary w-100"><i class="fas fa-search me-2"></i> Search</button></div>
        <div class="col-md-2"><a href="{{ route('admin.vendor-activity.index') }}" class="neo-btn-outline w-100">Clear</a></div>
    </form>
</div>

<div class="row g-4">
    @forelse($vendors as $vendor)
    <div class="col-md-4 col-lg-3">
        <a href="{{ route('admin.vendor-activity.show', $vendor->id) }}" style="text-decoration:none; display:block;">
            <div class="vendor-card text-center">
                <div class="vc-avatar">
                    {{ strtoupper(substr($vendor->vendorProfile?->brand_name ?? $vendor->name, 0, 1)) }}
                </div>
                <div class="vc-name">{{ $vendor->vendorProfile?->brand_name ?? $vendor->name }}</div>
                <div class="vc-email">{{ $vendor->email }}</div>
                
                <div class="vc-stats">
                    <div style="text-align:left;">
                        <div class="vc-stat-label">Logs</div>
                        <div class="vc-stat-value">{{ number_format($vendor->activity_logs_count) }}</div>
                    </div>
                    <div style="text-align:right;">
                        <div class="vc-stat-label">Last Active</div>
                        <div class="vc-stat-value" style="color:#818CF8;">
                            {{ $vendor->last_activity ? \Carbon\Carbon::parse($vendor->last_activity)->diffForHumans() : 'Never' }}
                        </div>
                    </div>
                </div>
            </div>
        </a>
    </div>
    @empty
    <div class="col-12 text-center py-5">
        <div style="width:80px;height:80px;border-radius:24px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 24px;color:var(--ad-text-muted);font-size:40px;box-shadow:inset 0 0 0 1px var(--ad-border);">
            <i class="fas fa-store-slash"></i>
        </div>
        <div style="font-size:20px;font-weight:800;color:var(--ad-text);margin-bottom:8px;">No vendors found</div>
    </div>
    @endforelse
</div>

@if($vendors->hasPages())
<div style="display:flex; justify-content:center; margin-top:32px;">
    {{ $vendors->links() }}
</div>
@endif

@endsection
