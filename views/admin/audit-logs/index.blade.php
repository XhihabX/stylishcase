@extends('layouts.admin')
@section('page_title', 'Audit Logs & Observability')

@push('styles')
<style>
    /* ── HEADER & SEGMENTS ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    
    .segment-nav {
        display: inline-flex;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 14px;
        padding: 4px;
        gap: 4px;
        margin-bottom: 24px;
    }
    .segment-tab {
        padding: 9px 20px;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 700;
        text-decoration: none;
        color: var(--ad-text-muted);
        display: inline-flex;
        align-items: center;
        gap: 8px;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        border: 1px solid transparent;
    }
    .segment-tab:hover {
        color: var(--ad-text);
        background: var(--ad-bg-hover);
    }
    .segment-tab.active {
        color: #fff !important;
        background: linear-gradient(135deg, #6366F1, #4F46E5);
        border-color: rgba(99,102,241,0.4);
        box-shadow: 0 4px 12px rgba(99,102,241,0.3);
    }
    .segment-tab.active i { color: #fff !important; }

    /* ── BUTTONS ── */
    .neo-btn-primary { background: linear-gradient(135deg, #4F46E5, #7C3AED); color: #fff !important; border: none; padding: 9px 18px; border-radius: 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; justify-content:center; }
    .neo-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(99,102,241,0.4); color: #fff !important; }
    .neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 12.5px; font-weight: 600; padding: 8px 16px; border-radius: 10px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap:8px; text-decoration: none; }
    .neo-btn-outline:hover { background: var(--ad-bg-hover); color: var(--ad-text); border-color: var(--ad-border-focus); }
    .neo-btn-sm { padding: 6px 12px; font-size: 11.5px; border-radius: 8px; }

    /* ── BENTO BOX ── */
    .bento-box { background: var(--ad-bg-card); border-radius: 20px; border: 1px solid var(--ad-border); box-shadow: var(--ad-shadow); padding: 22px; margin-bottom: 24px; position: relative; overflow: hidden; }
    .bento-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px solid var(--ad-border); }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── FORMS ── */
    .form-control, .form-select { background: var(--ad-input-bg) !important; border: 1px solid var(--ad-input-border) !important; color: var(--ad-text) !important; border-radius: 10px !important; font-size: 13px !important; padding: 8px 12px !important; transition: all 0.2s !important; }
    .form-control:focus, .form-select:focus { background: var(--ad-bg-card) !important; border-color: #6366F1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important; color: var(--ad-text) !important; }
    .form-control::placeholder { color: var(--ad-text-muted); }
    .form-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px; }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -22px; padding: 0 22px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 900px; }
    .neo-table th { font-size: 10px; font-weight: 700; color: var(--ad-table-th); text-transform: uppercase; letter-spacing: 1px; padding: 0 16px 14px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap; }
    .neo-table td { padding: 14px 16px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s; }
    .neo-table tbody tr:hover td { background: var(--ad-table-hover); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    /* ── BADGES & JSON BLOCKS ── */
    .neo-badge { display: inline-flex; align-items: center; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .neo-badge.gray   { background: var(--ad-input-bg); color: var(--ad-text-muted); box-shadow: inset 0 0 0 1px var(--ad-border); }
    .neo-badge.indigo { background: rgba(99,102,241,0.15); color: #6366F1; box-shadow: inset 0 0 0 1px rgba(99,102,241,0.3); }
    .neo-badge.emerald{ background: rgba(16,185,129,0.15); color: #10B981; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .neo-badge.amber  { background: rgba(245,158,11,0.15); color: #F59E0B; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }
    .neo-badge.red    { background: rgba(239,68,68,0.15); color: #EF4444; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }

    .json-block { display:inline-block; max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
                  background: var(--ad-input-bg); border:1px solid var(--ad-border); border-radius:6px; font-family:monospace;
                  font-size:11px; color:#6366F1; padding:3px 8px; cursor:pointer; transition:all 0.15s; vertical-align:middle; }
    .json-block:hover { background: rgba(99,102,241,0.15); border-color: rgba(99,102,241,0.3); color: #6366F1; }
    .json-block.empty { color: var(--ad-text-muted); background: transparent; border-color: transparent; cursor: default; padding: 0; }

    /* ── DIFF OVERLAY ── */
    #diffOverlay { display:none; position:fixed; inset:0; z-index:9999; background:rgba(0,0,0,0.8); backdrop-filter:blur(8px); }
    #diffOverlay.show { display:flex; align-items:center; justify-content:center; }
    #diffPanel { background:var(--ad-modal-bg); border-radius:24px; border: 1px solid var(--ad-border); width:min(800px,94vw); max-height:85vh; display:flex; flex-direction:column; box-shadow:0 25px 60px rgba(0,0,0,0.5); overflow:hidden; }
    #diffHeader { padding:18px 24px; border-bottom:1px solid var(--ad-border); display:flex; justify-content:space-between; align-items:center; flex-shrink:0; }
    #diffBody   { overflow-y:auto; padding:0; flex:1; }
    .diff-row   { display:grid; grid-template-columns:1fr 1fr; border-bottom:1px solid var(--ad-border); }
    .diff-cell  { padding:12px 20px; font-size:12.5px; font-family:monospace; line-height:1.6; }
    .diff-cell.removed { background:rgba(239,68,68,0.1); color:#EF4444; }
    .diff-cell.added   { background:rgba(16,185,129,0.1); color:#10B981; }
    .diff-cell.unchanged { background:transparent; color:var(--ad-text-muted); }
    .diff-key   { font-weight:700; color:var(--ad-text); font-family:monospace; font-size:11.5px; margin-bottom: 4px; }
    .diff-thead { background:var(--ad-input-bg); padding:10px 20px; font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--ad-text-muted); display:grid; grid-template-columns:1fr 1fr; border-bottom:1px solid var(--ad-border); flex-shrink:0; }

    .entity-hero {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 18px;
        padding: 20px 24px;
        margin-bottom: 20px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
    }
</style>
@endpush

@section('admin_content')

{{-- ── Page Title & Header ── --}}
<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-terminal" style="color:#6366F1;"></i> System Audit & Observability</h1>
        <p class="mb-0 mt-1" style="font-size:13px;color:var(--ad-text-muted);">
            Append-only enterprise compliance records, merchant activity logs, and administrative tracking.
        </p>
    </div>
    @if(isset($logs))
    <a href="{{ request()->fullUrlWithQuery(['export' => 'csv']) }}" class="neo-btn-outline">
        <i class="fas fa-download"></i> Export CSV
    </a>
    @endif
</div>

{{-- ── 4-Tier Segmented Header Options ── --}}
<div class="segment-nav">
    <a href="{{ route('admin.audit-logs.index', ['tab' => 'all']) }}" class="segment-tab {{ $tab === 'all' ? 'active' : '' }}">
        <i class="fas fa-wave-square"></i> All System Activity
    </a>
    <a href="{{ route('admin.audit-logs.index', ['tab' => 'vendors']) }}" class="segment-tab {{ $tab === 'vendors' ? 'active' : '' }}">
        <i class="fas fa-store"></i> Vendors
    </a>
    <a href="{{ route('admin.audit-logs.index', ['tab' => 'customers']) }}" class="segment-tab {{ $tab === 'customers' ? 'active' : '' }}">
        <i class="fas fa-users"></i> Customers
    </a>
    <a href="{{ route('admin.audit-logs.index', ['tab' => 'admins']) }}" class="segment-tab {{ $tab === 'admins' ? 'active' : '' }}">
        <i class="fas fa-user-shield"></i> Administrators
    </a>
</div>

{{-- ═══════════════════════════════════════════════════════════════════════════
     TIER 0: ALL SYSTEM ACTIVITY (UNIFIED CHRONOLOGICAL STREAM)
     ═══════════════════════════════════════════════════════════════════════════ --}}
@if($tab === 'all')
    {{-- UNIFIED STREAM: All System Activity --}}
    <div class="bento-box mb-4">
        <form method="GET" action="{{ route('admin.audit-logs.index') }}" class="row g-3 align-items-end">
            <input type="hidden" name="tab" value="all">
            <div class="col-md-3">
                <label class="form-label">Search Keyword / User</label>
                <input type="text" name="search" value="{{ request('search') }}" placeholder="Action or user name/email..." class="form-control">
            </div>
            <div class="col-md-3">
                <label class="form-label">Module Filter</label>
                <select name="module" class="form-select">
                    <option value="">All System Modules</option>
                    @foreach($modules as $mod)
                        <option value="{{ $mod }}" {{ request('module') === $mod ? 'selected' : '' }}>{{ ucfirst(str_replace('_', ' ', $mod)) }}</option>
                    @endforeach
                </select>
            </div>
            <div class="col-md-2">
                <label class="form-label">From Date</label>
                <input type="date" name="from" value="{{ request('from') }}" class="form-control">
            </div>
            <div class="col-md-2">
                <label class="form-label">To Date</label>
                <input type="date" name="to" value="{{ request('to') }}" class="form-control">
            </div>
            <div class="col-md-2 d-flex gap-2">
                <button type="submit" class="neo-btn-primary flex-grow-1"><i class="fas fa-filter me-1"></i> Filter</button>
                @if(request('search') || request('module') || request('from') || request('to'))
                <a href="{{ route('admin.audit-logs.index', ['tab' => 'all']) }}" class="neo-btn-outline"><i class="fas fa-undo"></i></a>
                @endif
            </div>
        </form>
    </div>

    <div class="bento-box" style="padding-bottom:0;">
        <div class="bento-header">
            <span class="bento-title">
                <i class="fas fa-wave-square text-indigo"></i> Unified Audit Stream ({{ $logs->total() }} Events)
            </span>
            <span class="neo-badge indigo">Live Event Ledger</span>
        </div>
        <div class="table-responsive">
            <table class="neo-table">
                <thead>
                    <tr>
                        <th>Timestamp</th>
                        <th>Actor / User</th>
                        <th>Module</th>
                        <th>Action Performed</th>
                        <th>Target Entity</th>
                        <th>Network IP</th>
                        <th>State Changes</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($logs as $log)
                    <tr>
                        <td>
                            <div class="fw-bold" style="color:var(--ad-text);font-size:12.5px;">{{ $log->created_at->format('M d, Y H:i:s') }}</div>
                            <div style="font-size:11px;color:var(--ad-text-muted);">{{ $log->created_at->diffForHumans() }}</div>
                        </td>
                        <td>
                            @if($log->user)
                                <div class="fw-bold" style="color:var(--ad-text);font-size:13px;">{{ $log->user->name }}</div>
                                <div style="font-size:11px;color:var(--ad-text-muted);">{{ $log->user->email }}</div>
                            @else
                                <span class="text-muted small">System Automated</span>
                            @endif
                        </td>
                        <td>
                            <span class="neo-badge indigo">{{ ucfirst(str_replace('_', ' ', $log->module)) }}</span>
                        </td>
                        <td>
                            <span class="fw-bold" style="color:var(--ad-text);font-size:13px;">{{ $log->action }}</span>
                        </td>
                        <td>
                            <code style="font-size:11.5px;color:var(--ad-text-muted);background:var(--ad-input-bg);padding:3px 6px;border-radius:6px;border:1px solid var(--ad-border);">
                                {{ class_basename($log->target_type ?? 'Entity') }} #{{ $log->target_id ?? '—' }}
                            </code>
                        </td>
                        <td>
                            <span class="font-monospace" style="font-size:12px;color:var(--ad-text-muted);">{{ $log->ip ?? ($log->ip_address ?? '—') }}</span>
                        </td>
                        <td>
                            @if(!empty($log->old_values) || !empty($log->new_values))
                                <button class="json-block border-0" onclick="openDiffModal({{ json_encode($log->old_values) }}, {{ json_encode($log->new_values) }}, '{{ $log->action }}', '{{ $log->created_at->format('M d, Y H:i:s') }}')">
                                    <i class="fas fa-code-compare me-1"></i> Inspect Diff
                                </button>
                            @else
                                <span class="text-muted small">—</span>
                            @endif
                        </td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="7" class="text-center py-5 text-muted">No system activity events matching criteria.</td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        @if($logs->hasPages())
        <div class="p-3 border-top" style="border-color:var(--ad-border)!important;">
            {{ $logs->links() }}
        </div>
        @endif
    </div>

{{-- ═══════════════════════════════════════════════════════════════════════════
     TIER 1: VENDORS
     ═══════════════════════════════════════════════════════════════════════════ --}}
@elseif($tab === 'vendors')

    @if(isset($vendor))
        {{-- DRILLDOWN: Specific Vendor Activity Timeline --}}
        <div class="d-flex align-items-center justify-content-between mb-3">
            <a href="{{ route('admin.audit-logs.index', ['tab' => 'vendors']) }}" class="neo-btn-outline neo-btn-sm">
                <i class="fas fa-arrow-left"></i> Back to Vendors Directory
            </a>
            <span class="neo-badge indigo font-monospace">Vendor ID #{{ $vendor->id }}</span>
        </div>

        <div class="entity-hero">
            <div class="d-flex align-items-center gap-3">
                <div style="width:48px;height:48px;border-radius:14px;background:rgba(99,102,241,0.15);color:#818CF8;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;">
                    {{ strtoupper(substr($vendor->vendorProfile?->brand_name ?? $vendor->name, 0, 1)) }}
                </div>
                <div>
                    <h2 class="h5 fw-bold mb-1" style="color:var(--ad-text);">
                        {{ $vendor->vendorProfile?->brand_name ?? $vendor->name }}
                        <span class="ms-2 neo-badge {{ $vendor->vendorProfile?->kyc_status === 'approved' ? 'emerald' : ($vendor->vendorProfile?->kyc_status === 'pending' ? 'amber' : 'red') }}">
                            KYC: {{ strtoupper($vendor->vendorProfile?->kyc_status ?? 'PENDING') }}
                        </span>
                    </h2>
                    <div style="font-size:12px;color:var(--ad-text-muted);">
                        <span>Owner: {{ $vendor->name }} ({{ $vendor->email }})</span>
                        <span class="mx-2">&bull;</span>
                        <span>Wallet: ${{ number_format($vendor->wallet?->balance ?? 0, 2) }}</span>
                    </div>
                </div>
            </div>
            <div class="text-end">
                <div class="fw-bold fs-5" style="color:var(--ad-text);">{{ number_format($logs->total()) }}</div>
                <div style="font-size:11px;color:var(--ad-text-muted);text-transform:uppercase;font-weight:700;">Recorded Actions</div>
            </div>
        </div>

        {{-- Filter Bar --}}
        <div class="bento-box mb-4">
            <form method="GET" action="{{ route('admin.audit-logs.index') }}" class="row g-3 align-items-end">
                <input type="hidden" name="tab" value="vendors">
                <input type="hidden" name="vendor_id" value="{{ $vendor->id }}">
                <div class="col-md-4">
                    <label class="form-label">Search Action / Entity</label>
                    <input type="text" name="search" value="{{ request('search') }}" placeholder="Search action, model..." class="form-control">
                </div>
                <div class="col-md-3">
                    <label class="form-label">Action Filter</label>
                    <select name="action" class="form-select">
                        <option value="">All Actions</option>
                        @foreach($actions as $act)
                            <option value="{{ $act }}" {{ request('action') === $act ? 'selected' : '' }}>{{ $act }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="col-md-2">
                    <label class="form-label">From Date</label>
                    <input type="date" name="from" value="{{ request('from') }}" class="form-control">
                </div>
                <div class="col-md-2">
                    <label class="form-label">To Date</label>
                    <input type="date" name="to" value="{{ request('to') }}" class="form-control">
                </div>
                <div class="col-md-1">
                    <button type="submit" class="neo-btn-primary w-100"><i class="fas fa-filter"></i></button>
                </div>
            </form>
        </div>

        {{-- Logs Table --}}
        <div class="bento-box" style="padding-bottom:0;">
            <div class="table-responsive">
                <table class="neo-table">
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>Action</th>
                            <th>Entity Module</th>
                            <th>Network IP</th>
                            <th>User Agent</th>
                            <th>Payload Diff</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse($logs as $log)
                        <tr>
                            <td>
                                <div class="fw-bold" style="color:var(--ad-text);font-size:12.5px;">{{ $log->created_at->format('M d, Y H:i:s') }}</div>
                                <div style="font-size:11px;color:var(--ad-text-muted);">{{ $log->created_at->diffForHumans() }}</div>
                            </td>
                            <td>
                                <span class="neo-badge indigo">{{ $log->action }}</span>
                            </td>
                            <td>
                                <code style="font-size:11.5px;color:var(--ad-text-muted);background:var(--ad-input-bg);padding:3px 6px;border-radius:6px;border:1px solid var(--ad-border);">
                                    {{ class_basename($log->model_type ?? 'Vendor') }} #{{ $log->model_id ?? $vendor->id }}
                                </code>
                            </td>
                            <td>
                                <span class="font-monospace" style="font-size:12px;color:var(--ad-text-muted);">{{ $log->ip_address ?? '—' }}</span>
                            </td>
                            <td>
                                <span class="text-truncate d-inline-block" style="max-width:180px;font-size:11px;color:var(--ad-text-muted);" title="{{ $log->user_agent }}">
                                    {{ $log->user_agent ?? '—' }}
                                </span>
                            </td>
                            <td>
                                @if(!empty($log->old_values) || !empty($log->new_values))
                                    <button class="json-block border-0" onclick="openDiffModal({{ json_encode($log->old_values) }}, {{ json_encode($log->new_values) }}, '{{ $log->action }}', '{{ $log->created_at->format('M d, Y H:i:s') }}')">
                                        <i class="fas fa-code-compare me-1"></i> Inspect Payload
                                    </button>
                                @else
                                    <span class="text-muted small">—</span>
                                @endif
                            </td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="6" class="text-center py-5 text-muted">No activity records found matching this criteria.</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
            @if($logs->hasPages())
            <div class="p-3 border-top" style="border-color:var(--ad-border)!important;">
                {{ $logs->links() }}
            </div>
            @endif
        </div>

    @else
        {{-- DIRECTORY: Vendors Directory List --}}
        <div class="bento-box mb-4">
            <form method="GET" action="{{ route('admin.audit-logs.index') }}" class="row g-3 align-items-center">
                <input type="hidden" name="tab" value="vendors">
                <div class="col-md-8 col-lg-6">
                    <div class="input-group">
                        <span class="input-group-text" style="background:var(--ad-input-bg);border-color:var(--ad-border);color:var(--ad-text-muted);"><i class="fas fa-search"></i></span>
                        <input type="text" name="search" value="{{ request('search') }}" class="form-control" placeholder="Search vendor by store brand, owner name, or email...">
                    </div>
                </div>
                <div class="col-auto">
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-filter me-1"></i> Filter</button>
                </div>
                @if(request('search'))
                <div class="col-auto">
                    <a href="{{ route('admin.audit-logs.index', ['tab' => 'vendors']) }}" class="neo-btn-outline">Clear</a>
                </div>
                @endif
            </form>
        </div>

        <div class="bento-box" style="padding-bottom:0;">
            <div class="table-responsive">
                <table class="neo-table">
                    <thead>
                        <tr>
                            <th>Store & Merchant</th>
                            <th>KYC Status</th>
                            <th>Total Logged Events</th>
                            <th>Last Active</th>
                            <th class="text-end">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse($vendors as $v)
                        <tr>
                            <td>
                                <div class="d-flex align-items-center gap-3">
                                    <div style="width:40px;height:40px;border-radius:10px;background:rgba(99,102,241,0.12);color:#818CF8;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;flex-shrink:0;">
                                        {{ strtoupper(substr($v->vendorProfile?->brand_name ?? $v->name, 0, 1)) }}
                                    </div>
                                    <div>
                                        <div class="fw-bold" style="color:var(--ad-text);font-size:14px;">{{ $v->vendorProfile?->brand_name ?? $v->name }}</div>
                                        <div style="font-size:11.5px;color:var(--ad-text-muted);">{{ $v->name }} &bull; {{ $v->email }}</div>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <span class="neo-badge {{ $v->vendorProfile?->kyc_status === 'approved' ? 'emerald' : ($v->vendorProfile?->kyc_status === 'pending' ? 'amber' : 'red') }}">
                                    {{ strtoupper($v->vendorProfile?->kyc_status ?? 'PENDING') }}
                                </span>
                            </td>
                            <td>
                                <span class="neo-badge indigo">{{ number_format($v->activity_logs_count) }} events</span>
                            </td>
                            <td>
                                @if($v->last_active)
                                    <span style="color:var(--ad-text);font-weight:600;font-size:12.5px;">{{ \Carbon\Carbon::parse($v->last_active)->diffForHumans() }}</span>
                                    <div style="font-size:10.5px;color:var(--ad-text-muted);">{{ \Carbon\Carbon::parse($v->last_active)->format('M d, H:i') }}</div>
                                @else
                                    <span class="text-muted small">Never</span>
                                @endif
                            </td>
                            <td class="text-end">
                                <a href="{{ route('admin.audit-logs.index', ['tab' => 'vendors', 'vendor_id' => $v->id]) }}" class="neo-btn-outline neo-btn-sm">
                                    <i class="fas fa-clock-rotate-left me-1"></i> View Activity Timeline &rarr;
                                </a>
                            </td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="5" class="text-center py-5 text-muted">No vendors found matching your search.</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
            @if($vendors->hasPages())
            <div class="p-3 border-top" style="border-color:var(--ad-border)!important;">
                {{ $vendors->links() }}
            </div>
            @endif
        </div>
    @endif

{{-- ═══════════════════════════════════════════════════════════════════════════
     TIER 2: CUSTOMERS
     ═══════════════════════════════════════════════════════════════════════════ --}}
@elseif($tab === 'customers')

    @if(isset($customer))
        {{-- DRILLDOWN: Specific Customer Audit & Security Timeline --}}
        <div class="d-flex align-items-center justify-content-between mb-3">
            <a href="{{ route('admin.audit-logs.index', ['tab' => 'customers']) }}" class="neo-btn-outline neo-btn-sm">
                <i class="fas fa-arrow-left"></i> Back to Customers Directory
            </a>
            <span class="neo-badge indigo font-monospace">Customer ID #{{ $customer->id }}</span>
        </div>

        <div class="entity-hero">
            <div class="d-flex align-items-center gap-3">
                <div style="width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#38BDF8,#6366F1);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;">
                    {{ strtoupper(substr($customer->name, 0, 1)) }}
                </div>
                <div>
                    <h2 class="h5 fw-bold mb-1" style="color:var(--ad-text);">
                        {{ $customer->name }}
                        @if($customer->suspended_at)
                            <span class="ms-2 neo-badge red">SUSPENDED</span>
                        @else
                            <span class="ms-2 neo-badge emerald">ACTIVE BUYER</span>
                        @endif
                    </h2>
                    <div style="font-size:12px;color:var(--ad-text-muted);">
                        <span>{{ $customer->email }}</span>
                        <span class="mx-2">&bull;</span>
                        <span>Registered {{ $customer->created_at->format('M d, Y') }}</span>
                    </div>
                </div>
            </div>
            <div class="d-flex gap-4 text-end">
                <div>
                    <div class="fw-bold fs-5" style="color:var(--ad-text);">${{ number_format($customer->total_spent ?? 0, 2) }}</div>
                    <div style="font-size:11px;color:var(--ad-text-muted);text-transform:uppercase;font-weight:700;">Total Spend</div>
                </div>
                <div>
                    <div class="fw-bold fs-5" style="color:var(--ad-text);">{{ $customer->orders_count }}</div>
                    <div style="font-size:11px;color:var(--ad-text-muted);text-transform:uppercase;font-weight:700;">Orders</div>
                </div>
            </div>
        </div>

        {{-- Customer Event Feeds --}}
        <div class="row g-4">
            <!-- Orders & Checkout Activity -->
            <div class="col-12 col-xl-6">
                <div class="bento-box h-100">
                    <div class="bento-header">
                        <span class="bento-title"><i class="fas fa-receipt text-indigo"></i> Purchases & Delivery Events</span>
                        <span class="neo-badge indigo">{{ $orders->count() }} Orders</span>
                    </div>
                    <div class="table-responsive">
                        <table class="neo-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Timestamp</th>
                                </tr>
                            </thead>
                            <tbody>
                                @forelse($orders as $ord)
                                <tr>
                                    <td>
                                        <a href="{{ route('admin.orders.show', $ord->id) }}" class="fw-bold text-decoration-none" style="color:var(--ad-text);">
                                            #{{ $ord->order_number ?? $ord->id }}
                                        </a>
                                    </td>
                                    <td><span class="fw-bold text-success">${{ number_format($ord->total_amount, 2) }}</span></td>
                                    <td><span class="neo-badge emerald">{{ strtoupper($ord->status) }}</span></td>
                                    <td><span style="font-size:11.5px;color:var(--ad-text-muted);">{{ $ord->created_at->format('M d, H:i') }}</span></td>
                                </tr>
                                @empty
                                <tr><td colspan="4" class="text-center py-4 text-muted">No orders found for this customer.</td></tr>
                                @endforelse
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Privacy, Consent & Support Audit -->
            <div class="col-12 col-xl-6">
                <div class="bento-box h-100">
                    <div class="bento-header">
                        <span class="bento-title"><i class="fas fa-shield-halved text-emerald-400"></i> Legal Consent & Support Audit</span>
                        <span class="neo-badge emerald">{{ $consentLogs->count() }} Consents</span>
                    </div>
                    <div class="table-responsive">
                        <table class="neo-table">
                            <thead>
                                <tr>
                                    <th>Event / Policy</th>
                                    <th>Network IP</th>
                                    <th>Recorded Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                @forelse($consentLogs as $cLog)
                                <tr>
                                    <td>
                                        <div class="fw-bold" style="color:var(--ad-text);font-size:12.5px;">{{ ucwords(str_replace('_', ' ', $cLog->consent_type)) }}</div>
                                        <div style="font-size:10.5px;color:var(--ad-text-muted);">Version: {{ $cLog->policy_version ?? '1.0' }}</div>
                                    </td>
                                    <td><span class="font-monospace" style="font-size:11.5px;color:var(--ad-text-muted);">{{ $cLog->ip_address ?? '—' }}</span></td>
                                    <td><span style="font-size:11.5px;color:var(--ad-text-muted);">{{ $cLog->created_at->format('M d, Y H:i') }}</span></td>
                                </tr>
                                @empty
                                <tr><td colspan="3" class="text-center py-4 text-muted">No explicit consent audit records found.</td></tr>
                                @endforelse
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

    @else
        {{-- DIRECTORY: Customers Directory List --}}
        <div class="bento-box mb-4">
            <form method="GET" action="{{ route('admin.audit-logs.index') }}" class="row g-3 align-items-center">
                <input type="hidden" name="tab" value="customers">
                <div class="col-md-8 col-lg-6">
                    <div class="input-group">
                        <span class="input-group-text" style="background:var(--ad-input-bg);border-color:var(--ad-border);color:var(--ad-text-muted);"><i class="fas fa-search"></i></span>
                        <input type="text" name="search" value="{{ request('search') }}" class="form-control" placeholder="Search customer by name or email...">
                    </div>
                </div>
                <div class="col-auto">
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-filter me-1"></i> Filter</button>
                </div>
                @if(request('search'))
                <div class="col-auto">
                    <a href="{{ route('admin.audit-logs.index', ['tab' => 'customers']) }}" class="neo-btn-outline">Clear</a>
                </div>
                @endif
            </form>
        </div>

        <div class="bento-box" style="padding-bottom:0;">
            <div class="table-responsive">
                <table class="neo-table">
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Total Spend</th>
                            <th>Orders Placed</th>
                            <th>Support Tickets</th>
                            <th>Registered On</th>
                            <th class="text-end">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse($customers as $c)
                        <tr>
                            <td>
                                <div class="d-flex align-items-center gap-3">
                                    <div style="width:40px;height:40px;border-radius:10px;background:rgba(56,189,248,0.12);color:#38BDF8;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;flex-shrink:0;">
                                        {{ strtoupper(substr($c->name, 0, 1)) }}
                                    </div>
                                    <div>
                                        <div class="fw-bold" style="color:var(--ad-text);font-size:14px;">{{ $c->name }}</div>
                                        <div style="font-size:11.5px;color:var(--ad-text-muted);">{{ $c->email }}</div>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <span class="fw-bold text-success fs-6">${{ number_format($c->total_spent ?? 0, 2) }}</span>
                            </td>
                            <td>
                                <span class="neo-badge indigo">{{ $c->orders_count }} orders</span>
                            </td>
                            <td>
                                <span class="neo-badge gray">{{ $c->support_tickets_count }} tickets</span>
                            </td>
                            <td>
                                <span style="color:var(--ad-text-muted);font-size:12px;">{{ $c->created_at->format('M d, Y') }}</span>
                            </td>
                            <td class="text-end">
                                <a href="{{ route('admin.audit-logs.index', ['tab' => 'customers', 'customer_id' => $c->id]) }}" class="neo-btn-outline neo-btn-sm">
                                    <i class="fas fa-user-clock me-1"></i> View Audit Timeline &rarr;
                                </a>
                            </td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="6" class="text-center py-5 text-muted">No customers found matching your search.</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
            @if($customers->hasPages())
            <div class="p-3 border-top" style="border-color:var(--ad-border)!important;">
                {{ $customers->links() }}
            </div>
            @endif
        </div>
    @endif

{{-- ═══════════════════════════════════════════════════════════════════════════
     TIER 3: ADMINISTRATORS
     ═══════════════════════════════════════════════════════════════════════════ --}}
@elseif($tab === 'admins')

    @if(isset($adminUser))
        {{-- DRILLDOWN: Specific Administrator Action Audit --}}
        <div class="d-flex align-items-center justify-content-between mb-3">
            <a href="{{ route('admin.audit-logs.index', ['tab' => 'admins']) }}" class="neo-btn-outline neo-btn-sm">
                <i class="fas fa-arrow-left"></i> Back to Administrators Directory
            </a>
            <span class="neo-badge indigo font-monospace">Staff ID #{{ $adminUser->id }}</span>
        </div>

        <div class="entity-hero">
            <div class="d-flex align-items-center gap-3">
                <div style="width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#4F46E5,#7C3AED);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;">
                    {{ strtoupper(substr($adminUser->name, 0, 1)) }}
                </div>
                <div>
                    <h2 class="h5 fw-bold mb-1" style="color:var(--ad-text);">
                        {{ $adminUser->name }}
                        <span class="ms-2 neo-badge indigo">
                            {{ $adminUser->isAdmin() ? 'SUPER ADMIN' : 'STAFF / SUB-ADMIN' }}
                        </span>
                    </h2>
                    <div style="font-size:12px;color:var(--ad-text-muted);">
                        <span>{{ $adminUser->email }}</span>
                        <span class="mx-2">&bull;</span>
                        <span>Member Since {{ $adminUser->created_at->format('M d, Y') }}</span>
                    </div>
                </div>
            </div>
            <div class="text-end">
                <div class="fw-bold fs-5" style="color:var(--ad-text);">{{ number_format($logs->total()) }}</div>
                <div style="font-size:11px;color:var(--ad-text-muted);text-transform:uppercase;font-weight:700;">Administrative Actions</div>
            </div>
        </div>

        {{-- Filter Bar --}}
        <div class="bento-box mb-4">
            <form method="GET" action="{{ route('admin.audit-logs.index') }}" class="row g-3 align-items-end">
                <input type="hidden" name="tab" value="admins">
                <input type="hidden" name="admin_id" value="{{ $adminUser->id }}">
                <div class="col-md-4">
                    <label class="form-label">Search Action</label>
                    <input type="text" name="action" value="{{ request('action') }}" placeholder="e.g. approved, updated..." class="form-control">
                </div>
                <div class="col-md-3">
                    <label class="form-label">Module Filter</label>
                    <select name="module" class="form-select">
                        <option value="">All System Modules</option>
                        @foreach($modules as $mod)
                            <option value="{{ $mod }}" {{ request('module') === $mod ? 'selected' : '' }}>{{ ucfirst($mod) }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="col-md-2">
                    <label class="form-label">From Date</label>
                    <input type="date" name="from" value="{{ request('from') }}" class="form-control">
                </div>
                <div class="col-md-2">
                    <label class="form-label">To Date</label>
                    <input type="date" name="to" value="{{ request('to') }}" class="form-control">
                </div>
                <div class="col-md-1">
                    <button type="submit" class="neo-btn-primary w-100"><i class="fas fa-filter"></i></button>
                </div>
            </form>
        </div>

        {{-- Logs Table --}}
        <div class="bento-box" style="padding-bottom:0;">
            <div class="table-responsive">
                <table class="neo-table">
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>Module</th>
                            <th>Action Performed</th>
                            <th>Target Entity</th>
                            <th>Network IP</th>
                            <th>Changes Diff</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse($logs as $log)
                        <tr>
                            <td>
                                <div class="fw-bold" style="color:var(--ad-text);font-size:12.5px;">{{ $log->created_at->format('M d, Y H:i:s') }}</div>
                                <div style="font-size:11px;color:var(--ad-text-muted);">{{ $log->created_at->diffForHumans() }}</div>
                            </td>
                            <td>
                                <span class="neo-badge indigo">{{ ucfirst($log->module) }}</span>
                            </td>
                            <td>
                                <span class="fw-bold" style="color:var(--ad-text);font-size:13px;">{{ $log->action }}</span>
                            </td>
                            <td>
                                <code style="font-size:11.5px;color:var(--ad-text-muted);background:var(--ad-input-bg);padding:3px 6px;border-radius:6px;border:1px solid var(--ad-border);">
                                    {{ class_basename($log->target_type ?? 'Entity') }} #{{ $log->target_id ?? '—' }}
                                </code>
                            </td>
                            <td>
                                <span class="font-monospace" style="font-size:12px;color:var(--ad-text-muted);">{{ $log->ip ?? '—' }}</span>
                            </td>
                            <td>
                                @if(!empty($log->old_values) || !empty($log->new_values))
                                    <button class="json-block border-0" onclick="openDiffModal({{ json_encode($log->old_values) }}, {{ json_encode($log->new_values) }}, '{{ $log->action }}', '{{ $log->created_at->format('M d, Y H:i:s') }}')">
                                        <i class="fas fa-code-compare me-1"></i> Inspect Diff
                                    </button>
                                @else
                                    <span class="text-muted small">—</span>
                                @endif
                            </td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="6" class="text-center py-5 text-muted">No administrative audit records found matching this criteria.</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
            @if($logs->hasPages())
            <div class="p-3 border-top" style="border-color:var(--ad-border)!important;">
                {{ $logs->links() }}
            </div>
            @endif
        </div>

    @else
        {{-- DIRECTORY: Administrators Directory List --}}
        <div class="bento-box mb-4">
            <form method="GET" action="{{ route('admin.audit-logs.index') }}" class="row g-3 align-items-center">
                <input type="hidden" name="tab" value="admins">
                <div class="col-md-8 col-lg-6">
                    <div class="input-group">
                        <span class="input-group-text" style="background:var(--ad-input-bg);border-color:var(--ad-border);color:var(--ad-text-muted);"><i class="fas fa-search"></i></span>
                        <input type="text" name="search" value="{{ request('search') }}" class="form-control" placeholder="Search staff administrator by name or email...">
                    </div>
                </div>
                <div class="col-auto">
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-filter me-1"></i> Filter</button>
                </div>
                @if(request('search'))
                <div class="col-auto">
                    <a href="{{ route('admin.audit-logs.index', ['tab' => 'admins']) }}" class="neo-btn-outline">Clear</a>
                </div>
                @endif
            </form>
        </div>

        <div class="bento-box" style="padding-bottom:0;">
            <div class="table-responsive">
                <table class="neo-table">
                    <thead>
                        <tr>
                            <th>Administrator Staff</th>
                            <th>Role & Access</th>
                            <th>System Actions Audited</th>
                            <th>Last Administrative Action</th>
                            <th>Account Status</th>
                            <th class="text-end">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse($admins as $adm)
                        <tr>
                            <td>
                                <div class="d-flex align-items-center gap-3">
                                    <div style="width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,#4F46E5,#7C3AED);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;flex-shrink:0;">
                                        {{ strtoupper(substr($adm->name, 0, 1)) }}
                                    </div>
                                    <div>
                                        <div class="fw-bold" style="color:var(--ad-text);font-size:14px;">{{ $adm->name }}</div>
                                        <div style="font-size:11.5px;color:var(--ad-text-muted);">{{ $adm->email }}</div>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <span class="neo-badge indigo">
                                    {{ $adm->isAdmin() ? 'Super Admin' : 'Sub-Admin / Staff' }}
                                </span>
                            </td>
                            <td>
                                <span class="neo-badge {{ $adm->audit_logs_count > 0 ? 'emerald' : 'gray' }}">
                                    {{ number_format($adm->audit_logs_count) }} actions
                                </span>
                            </td>
                            <td>
                                @if($adm->last_action_at)
                                    <span style="color:var(--ad-text);font-weight:600;font-size:12.5px;">{{ \Carbon\Carbon::parse($adm->last_action_at)->diffForHumans() }}</span>
                                    <div style="font-size:10.5px;color:var(--ad-text-muted);">{{ \Carbon\Carbon::parse($adm->last_action_at)->format('M d, H:i') }}</div>
                                @else
                                    <span class="text-muted small">No actions logged</span>
                                @endif
                            </td>
                            <td>
                                @if($adm->isSuspended())
                                    <span class="neo-badge red">Suspended</span>
                                @else
                                    <span class="neo-badge emerald">Active</span>
                                @endif
                            </td>
                            <td class="text-end">
                                <a href="{{ route('admin.audit-logs.index', ['tab' => 'admins', 'admin_id' => $adm->id]) }}" class="neo-btn-outline neo-btn-sm">
                                    <i class="fas fa-shield-halved me-1"></i> View Action Audit &rarr;
                                </a>
                            </td>
                        </tr>
                        @empty
                        <tr>
                            <td colspan="6" class="text-center py-5 text-muted">No administrators found matching your search.</td>
                        </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
            @if($admins->hasPages())
            <div class="p-3 border-top" style="border-color:var(--ad-border)!important;">
                {{ $admins->links() }}
            </div>
            @endif
        </div>
    @endif

@endif

{{-- ── JSON Diff & Payload Overlay ── --}}
<div id="diffOverlay" onclick="closeDiff(event)">
    <div id="diffPanel">
        <div id="diffHeader">
            <div>
                <div style="font-weight:800;font-size:16px;color:var(--ad-text);display:flex;align-items:center;gap:10px;">
                    <i class="fas fa-code-compare text-indigo-400"></i> Event Payload & Change Diff
                </div>
                <div id="diffSubtitle" style="font-size:12px;color:var(--ad-text-muted);margin-top:4px;"></div>
            </div>
            <button onclick="closeDiff()" style="border:none;background:var(--ad-input-bg);color:var(--ad-text-muted);font-size:18px;cursor:pointer;width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;transition:all 0.2s;">&times;</button>
        </div>
        <div class="diff-thead">
            <div><i class="fas fa-circle text-danger me-2" style="font-size:8px;"></i> Before / Initial State</div>
            <div><i class="fas fa-circle text-success me-2" style="font-size:8px;"></i> After / Payload Data</div>
        </div>
        <div id="diffBody"></div>
    </div>
</div>
@endsection

@push('scripts')
<script>
function openDiffModal(oldVals, newVals, action, timestamp) {
    const overlay = document.getElementById('diffOverlay');
    const body    = document.getElementById('diffBody');
    const sub     = document.getElementById('diffSubtitle');

    sub.textContent = (action || 'Audit Event') + ' • ' + (timestamp || '');

    const oldObj = (typeof oldVals === 'string') ? safeJsonParse(oldVals) : (oldVals || {});
    const newObj = (typeof newVals === 'string') ? safeJsonParse(newVals) : (newVals || {});

    // Collect all keys from both objects
    const allKeys = [...new Set([...Object.keys(oldObj), ...Object.keys(newObj)])];

    if (allKeys.length === 0) {
        body.innerHTML = '<div style="padding:48px 24px;text-align:center;color:var(--ad-text-muted);font-size:13px;">No structured payload or field changes recorded for this event.</div>';
    } else {
        body.innerHTML = allKeys.map(key => {
            const oldVal = oldObj[key];
            const newVal = newObj[key];
            const changed = JSON.stringify(oldVal) !== JSON.stringify(newVal);

            const oldStr = oldVal !== undefined ? (typeof oldVal === 'object' ? JSON.stringify(oldVal, null, 2) : String(oldVal)) : '—';
            const newStr = newVal !== undefined ? (typeof newVal === 'object' ? JSON.stringify(newVal, null, 2) : String(newVal)) : '—';

            return `<div class="diff-row">
                <div class="diff-cell ${changed && oldVal !== undefined ? 'removed' : 'unchanged'}">
                    <div class="diff-key">${escH(key)}</div>
                    <div>${escH(oldStr)}</div>
                </div>
                <div class="diff-cell ${changed && newVal !== undefined ? 'added' : 'unchanged'}">
                    <div class="diff-key">${escH(key)}</div>
                    <div>${escH(newStr)}</div>
                </div>
            </div>`;
        }).join('');
    }

    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function safeJsonParse(str) {
    try { return JSON.parse(str); } catch(e) { return { raw_payload: str }; }
}

function closeDiff(e) {
    if (e && e.target !== document.getElementById('diffOverlay') && e.type !== 'click') return;
    if (e && e.currentTarget && e.currentTarget.id === 'diffOverlay' && e.target !== e.currentTarget) return;
    const overlay = document.getElementById('diffOverlay');
    if (overlay) overlay.classList.remove('show');
    document.body.style.overflow = '';
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDiff(); });

function escH(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
</script>
@endpush
