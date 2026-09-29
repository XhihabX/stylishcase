@extends('layouts.admin')
@section('page_title', 'Vendor Management & KYC Operations')

@push('styles')
<style>
    .kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; margin-bottom: 20px; }
    @media(min-width: 1200px) {
        .kpi-row { grid-template-columns: repeat(5, minmax(0, 1fr)); }
    }
    .kpi-card {
        background: var(--ad-bg-card); border-radius: 16px; padding: 18px 20px;
        border: 1px solid var(--ad-border); position: relative; overflow: hidden;
        transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        display: flex; flex-direction: column; justify-content: space-between;
    }
    .kpi-card:hover { transform: translateY(-2px); border-color: var(--ad-accent); box-shadow: 0 8px 25px rgba(0,0,0,0.08); }
    .kpi-card::before {
        content: ''; position: absolute; top: 0; left: 0; right: 0; height: 60px;
        background: radial-gradient(circle at top left, rgba(99, 102, 241, 0.04), transparent 70%);
        pointer-events: none;
    }
    .kpi-lbl { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 0; }
    .kpi-val { font-size: 24px; font-weight: 800; color: var(--ad-text); line-height: 1.1; letter-spacing: -0.5px; margin: 4px 0 8px 0; }
    .kpi-icon-wrap { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0; }
    .badge-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 6px; font-size: 10.5px; font-weight: 600; white-space: nowrap; }
    .badge-success-soft { background: rgba(16, 185, 129, 0.12); color: #10B981; border: 1px solid rgba(16, 185, 129, 0.25); }
    .badge-amber-soft   { background: rgba(245, 158, 11, 0.12); color: #F59E0B; border: 1px solid rgba(245, 158, 11, 0.25); }
    .badge-indigo-soft  { background: rgba(99, 102, 241, 0.12); color: #6366F1; border: 1px solid rgba(99, 102, 241, 0.25); }
    .badge-danger-soft  { background: rgba(239, 68, 68, 0.12); color: #EF4444; border: 1px solid rgba(239, 68, 68, 0.25); }
    .badge-muted-soft   { background: var(--ad-input-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border); }

    /* Filter & Tabs bar */
    .filter-tabs {
        display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px; border-bottom: 1px solid var(--ad-border);
        margin-bottom: 20px;
    }
    .filter-tab {
        padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 700; text-decoration: none;
        color: var(--ad-text-muted); background: transparent; transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px;
        border: 1px solid transparent; white-space: nowrap;
    }
    .filter-tab:hover { color: var(--ad-text); background: var(--ad-hover-bg); }
    .filter-tab.active {
        color: #fff; background: var(--ad-accent); border-color: var(--ad-accent);
        box-shadow: 0 2px 8px rgba(99,102,241,0.25);
    }
    .filter-tab .badge-count {
        background: rgba(0,0,0,0.15); font-size: 10px; padding: 2px 7px; border-radius: 20px;
    }
    .filter-tab.active .badge-count {
        background: rgba(255,255,255,0.25); color: #fff;
    }

    .neo-table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--ad-table-th); padding: 12px 14px; font-weight: 700; border-bottom: 1px solid var(--ad-border); }
    .neo-table td { padding: 12px 14px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }

    .brand-avatar {
        width: 42px; height: 42px; border-radius: 10px; flex-shrink: 0;
        background: rgba(99,102,241,0.12);
        border: 1px solid rgba(99,102,241,0.25); color: var(--ad-accent); font-weight: 800; font-size: 15px;
        display: flex; align-items: center; justify-content: center;
    }
    .brand-avatar img { width: 100%; height: 100%; object-fit: cover; border-radius: 9px; }

    .action-btn-circle {
        width: 32px; height: 32px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
        background: var(--ad-hover-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border);
        transition: all 0.2s ease; text-decoration: none; font-size: 12px;
    }
    .action-btn-circle:hover { background: rgba(99,102,241,0.2); color: var(--ad-accent); border-color: var(--ad-accent); }

    .admin-modal-box {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        color: var(--ad-text);
        border-radius: 14px;
    }
    .admin-modal-box .modal-header, .admin-modal-box .modal-footer {
        border-color: var(--ad-border);
    }
</style>
@endpush

@section('admin_content')
<div class="container-fluid px-0">
    {{-- Page Header --}}
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
            <h1 class="h3 fw-bold mb-1 d-flex align-items-center gap-2" style="color: var(--ad-text);">
                <i class="fas fa-store-alt" style="color: var(--ad-accent);"></i> Vendor Directory & KYC
            </h1>
            <p class="small mb-0" style="color: var(--ad-text-muted);">Monitor verified vendor merchants, inspect compliance dossiers, adjust commission overrides, and manage suspensions.</p>
        </div>
        <div class="d-flex gap-2">
            <a href="{{ route('admin.vendors.index', ['tab' => 'pending']) }}" class="btn btn-warning btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
                <i class="fas fa-id-card"></i> Review Queue ({{ $counts['pending'] }})
            </a>
        </div>
    </div>

    {{-- KPI Cards Row --}}
    <div class="kpi-row">
        <!-- Card 1: Total Registered Vendors -->
        <div class="kpi-card">
            <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="kpi-lbl">Total Registered Vendors</div>
                <div class="kpi-icon-wrap" style="background: rgba(99, 102, 241, 0.12); color: #818CF8; border: 1px solid rgba(99, 102, 241, 0.25);">
                    <i class="fas fa-store"></i>
                </div>
            </div>
            <div class="kpi-val">{{ number_format($counts['all']) }}</div>
            <div class="d-flex align-items-center justify-content-between mt-2 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11px; color: var(--ad-text-muted);">
                <span>Registered Sellers</span>
                <span class="badge-pill badge-indigo-soft">All Time</span>
            </div>
        </div>

        <!-- Card 2: Pending KYC Dossiers -->
        <div class="kpi-card">
            <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="kpi-lbl">Pending KYC Dossiers</div>
                <div class="kpi-icon-wrap" style="background: rgba(245, 158, 11, 0.12); color: #F59E0B; border: 1px solid rgba(245, 158, 11, 0.25);">
                    <i class="fas fa-id-card"></i>
                </div>
            </div>
            <div class="kpi-val">{{ number_format($counts['pending']) }}</div>
            <div class="d-flex align-items-center justify-content-between mt-2 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11px; color: var(--ad-text-muted);">
                <span>Action Required</span>
                <span class="badge-pill badge-amber-soft">Triage Queue</span>
            </div>
        </div>

        <!-- Card 3: Active & Authorized -->
        <div class="kpi-card">
            <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="kpi-lbl">Active & Authorized</div>
                <div class="kpi-icon-wrap" style="background: rgba(16, 185, 129, 0.12); color: #10B981; border: 1px solid rgba(16, 185, 129, 0.25);">
                    <i class="fas fa-circle-check"></i>
                </div>
            </div>
            <div class="kpi-val">{{ number_format($counts['approved']) }}</div>
            <div class="d-flex align-items-center justify-content-between mt-2 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11px; color: var(--ad-text-muted);">
                <span>Marketplace Ready</span>
                <span class="badge-pill badge-success-soft">Verified</span>
            </div>
        </div>

        <!-- Card 4: Rejected Applications -->
        <div class="kpi-card">
            <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="kpi-lbl">Rejected Applications</div>
                <div class="kpi-icon-wrap" style="background: rgba(239, 68, 68, 0.12); color: #EF4444; border: 1px solid rgba(239, 68, 68, 0.25);">
                    <i class="fas fa-ban"></i>
                </div>
            </div>
            <div class="kpi-val">{{ number_format($counts['rejected']) }}</div>
            <div class="d-flex align-items-center justify-content-between mt-2 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11px; color: var(--ad-text-muted);">
                <span>Non-Compliant</span>
                <span class="badge-pill badge-danger-soft">Declined</span>
            </div>
        </div>

        <!-- Card 5: Suspended Stores -->
        <div class="kpi-card">
            <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="kpi-lbl">Suspended Stores</div>
                <div class="kpi-icon-wrap" style="background: rgba(148, 163, 184, 0.12); color: #94A3B8; border: 1px solid rgba(148, 163, 184, 0.25);">
                    <i class="fas fa-lock"></i>
                </div>
            </div>
            <div class="kpi-val">{{ number_format($counts['suspended']) }}</div>
            <div class="d-flex align-items-center justify-content-between mt-2 pt-2" style="border-top: 1px solid var(--ad-border); font-size: 11px; color: var(--ad-text-muted);">
                <span>Access Restricted</span>
                <span class="badge-pill badge-muted-soft">Suspended</span>
            </div>
        </div>
    </div>

    {{-- Main Bento Card --}}
    <div class="card bento-card p-4">
        {{-- Status Filter Tabs --}}
        <div class="filter-tabs">
            <a href="{{ route('admin.vendors.index', array_merge(request()->except('tab', 'page'), ['tab' => 'all'])) }}"
               class="filter-tab {{ $statusTab === 'all' ? 'active' : '' }}">
                <i class="fas fa-list"></i> All Vendors <span class="badge-count">{{ $counts['all'] }}</span>
            </a>
            <a href="{{ route('admin.vendors.index', array_merge(request()->except('tab', 'page'), ['tab' => 'pending'])) }}"
               class="filter-tab {{ $statusTab === 'pending' ? 'active' : '' }}">
                <i class="fas fa-hourglass-half text-warning"></i> Pending Verification <span class="badge-count">{{ $counts['pending'] }}</span>
            </a>
            <a href="{{ route('admin.vendors.index', array_merge(request()->except('tab', 'page'), ['tab' => 'approved'])) }}"
               class="filter-tab {{ $statusTab === 'approved' ? 'active' : '' }}">
                <i class="fas fa-check-circle text-success"></i> Active Verified <span class="badge-count">{{ $counts['approved'] }}</span>
            </a>
            <a href="{{ route('admin.vendors.index', array_merge(request()->except('tab', 'page'), ['tab' => 'rejected'])) }}"
               class="filter-tab {{ $statusTab === 'rejected' ? 'active' : '' }}">
                <i class="fas fa-ban text-danger"></i> Rejected <span class="badge-count">{{ $counts['rejected'] }}</span>
            </a>
            <a href="{{ route('admin.vendors.index', array_merge(request()->except('tab', 'page'), ['tab' => 'suspended'])) }}"
               class="filter-tab {{ $statusTab === 'suspended' ? 'active' : '' }}">
                <i class="fas fa-lock text-muted"></i> Suspended <span class="badge-count">{{ $counts['suspended'] }}</span>
            </a>
        </div>

        {{-- Search & Controls --}}
        <form method="GET" action="{{ route('admin.vendors.index') }}" class="row g-2 align-items-center mb-4">
            <input type="hidden" name="tab" value="{{ $statusTab }}">
            <div class="col-md-3">
                <input type="text" name="shop_name" value="{{ request('shop_name') }}" class="form-control form-control-sm" placeholder="Search by Shop Name...">
            </div>
            <div class="col-md-3">
                <input type="text" name="vendor_name" value="{{ request('vendor_name') }}" class="form-control form-control-sm" placeholder="Search by Vendor Name...">
            </div>
            <div class="col-md-3">
                <input type="text" name="email" value="{{ request('email') }}" class="form-control form-control-sm" placeholder="Search by Email...">
            </div>
            <div class="col-md-3 d-flex gap-2">
                <button type="submit" class="btn btn-primary btn-sm px-3 fw-bold flex-grow-1">
                    <i class="fas fa-filter me-1"></i> Filter
                </button>
                @if(request('shop_name') || request('vendor_name') || request('email') || request('search'))
                <a href="{{ route('admin.vendors.index', ['tab' => $statusTab]) }}" class="btn btn-outline-secondary btn-sm">
                    Reset
                </a>
                @endif
            </div>
        </form>

        {{-- Table --}}
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Store & Merchant</th>
                        <th>Compliance / KYC</th>
                        <th>Catalog</th>
                        <th>Gross Revenue</th>
                        <th>Commission Rate</th>
                        <th>Registered</th>
                        <th class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($vendors as $vendor)
                    @php 
                        $isSuspended = $vendor->user && $vendor->user->suspended_at;
                        $kyc = $vendor->vendorKyc;
                    @endphp
                    <tr @if($isSuspended) style="background: rgba(239,68,68,0.04);" @endif>
                        <td>
                            <div class="d-flex align-items-center gap-3">
                                <div class="brand-avatar">
                                    @if($vendor->profile_image)
                                        <img src="{{ $vendor->profile_image }}" alt="{{ $vendor->brand_name }}">
                                    @else
                                        {{ strtoupper(substr($vendor->brand_name ?? 'V', 0, 1)) }}
                                    @endif
                                </div>
                                <div>
                                    <div class="fw-bold fs-6 d-flex align-items-center gap-2">
                                        <a href="{{ route('admin.vendors.show', $vendor->id) }}" class="text-decoration-none" style="color: var(--ad-text);">
                                            {{ $vendor->brand_name }}
                                        </a>
                                        @if($isSuspended)
                                            <span class="badge bg-danger text-uppercase px-2" style="font-size: 9px;">Suspended</span>
                                        @endif
                                    </div>
                                    <div class="small" style="color: var(--ad-text-muted);">
                                        {{ $vendor->user->name ?? '—' }} &bull; 
                                        <span>{{ $vendor->user->email ?? '—' }}</span>
                                    </div>
                                </div>
                            </div>
                        </td>
                        <td>
                            @switch($vendor->kyc_status)
                                @case('approved')
                                    <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-badge-check me-1"></i> Verified
                                    </span>
                                    @break
                                @case('pending')
                                    <span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-clock me-1"></i> Awaiting Triage
                                    </span>
                                    @break
                                @case('rejected')
                                    <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-times-circle me-1"></i> Rejected
                                    </span>
                                    @break
                                @default
                                    <span class="badge bg-secondary-subtle border border-secondary-subtle px-2 py-1 rounded-pill" style="color: var(--ad-text-muted);">
                                        Not Submitted
                                    </span>
                            @endswitch
                        </td>
                        <td>
                            <div class="fw-bold" style="color: var(--ad-text);">{{ $vendor->products()->count() }} items</div>
                            <div class="small" style="color: var(--ad-text-muted);">{{ $vendor->products()->where('status', 'approved')->count() }} active</div>
                        </td>
                        <td>
                            <div class="fw-bold text-success fs-6">${{ number_format($vendor->wallet->total_earned ?? 0, 2) }}</div>
                            <div class="small" style="color: var(--ad-text-muted);">${{ number_format($vendor->wallet->available_balance ?? 0, 2) }} balance</div>
                        </td>
                        <td>
                            @if($vendor->commission_rate !== null && $vendor->commission_rate !== '')
                                <span class="badge bg-indigo-subtle text-indigo border border-indigo-subtle px-2 py-1">
                                    {{ $vendor->commission_rate }}% (Custom)
                                </span>
                            @else
                                <span class="small" style="color: var(--ad-text-muted);">Default (10%)</span>
                            @endif
                            <button type="button" class="btn btn-link btn-sm p-0 ms-1" style="color: var(--ad-text-muted);"
                                    onclick="openCommissionModal({{ $vendor->id }}, '{{ addslashes($vendor->brand_name) }}', '{{ $vendor->commission_rate ?? 10 }}')"
                                    title="Edit Commission">
                                <i class="fas fa-pencil-alt" style="font-size: 10px;"></i>
                            </button>
                        </td>
                        <td>
                            <div class="small" style="color: var(--ad-text);">{{ $vendor->created_at->format('M d, Y') }}</div>
                            <div style="font-size: 11px; color: var(--ad-text-muted);">{{ $vendor->created_at->diffForHumans() }}</div>
                        </td>
                        <td class="text-end">
                            <div class="d-flex justify-content-end gap-1">
                                <a href="{{ route('admin.vendors.show', $vendor->id) }}" class="action-btn-circle" title="View 360° Profile">
                                    <i class="fas fa-eye"></i>
                                </a>
                                @if($vendor->vendorKyc)
                                <a href="{{ route('admin.vendors.kyc', $vendor->id) }}" class="action-btn-circle {{ $vendor->kyc_status === 'pending' ? 'text-warning border-warning' : '' }}" title="Inspect KYC Compliance Dossier">
                                    <i class="fas fa-id-card"></i>
                                </a>
                                @endif
                                @if($isSuspended)
                                <form method="POST" action="{{ route('admin.vendors.reinstate', $vendor->id) }}" class="d-inline" onsubmit="return confirm('Reinstate vendor store and restore products?')">
                                    @csrf
                                    <button type="submit" class="action-btn-circle text-success" title="Reinstate Store">
                                        <i class="fas fa-undo"></i>
                                    </button>
                                </form>
                                @else
                                <button type="button" class="action-btn-circle text-danger" title="Suspend Store" 
                                        onclick="openSuspendModal({{ $vendor->id }}, '{{ addslashes($vendor->brand_name) }}')">
                                    <i class="fas fa-ban"></i>
                                </button>
                                @endif
                            </div>
                        </td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="7" class="text-center py-5">
                            <div class="mb-2" style="color: var(--ad-text-muted);"><i class="fas fa-store-slash fa-3x opacity-50"></i></div>
                            <div class="fw-bold fs-6" style="color: var(--ad-text);">No vendors matching criteria</div>
                            <div class="small" style="color: var(--ad-text-muted);">Try adjusting your search keywords or status filter tab.</div>
                        </td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($vendors->hasPages())
        <div class="d-flex justify-content-between align-items-center mt-4 pt-3 border-top" style="border-color: var(--ad-border) !important;">
            <div class="small" style="color: var(--ad-text-muted);">
                Showing {{ $vendors->firstItem() }} to {{ $vendors->lastItem() }} of {{ $vendors->total() }} vendors
            </div>
            <div>
                {{ $vendors->links() }}
            </div>
        </div>
        @endif
    </div>
</div>

{{-- Commission Override Modal --}}
<div class="modal fade" id="commissionModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content admin-modal-box">
            <div class="modal-header">
                <h5 class="modal-title fw-bold" style="color: var(--ad-text);"><i class="fas fa-percent text-indigo me-2"></i>Commission Rate Override</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="commissionForm" method="POST" action="">
                @csrf
                <div class="modal-body">
                    <p class="small" style="color: var(--ad-text-muted);">Set custom platform take rate for <strong id="commissionVendorName" style="color: var(--ad-text);"></strong>. If empty or zero, standard commission applies.</p>
                    <div class="mb-3">
                        <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Commission Percentage (%)</label>
                        <div class="input-group">
                            <input type="number" step="0.01" min="0" max="100" name="commission_rate" id="commissionInput" class="form-control" required>
                            <span class="input-group-text" style="background: var(--ad-bg-card); border-color: var(--ad-border); color: var(--ad-text-muted);">%</span>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-primary fw-bold">Update Commission</button>
                </div>
            </form>
        </div>
    </div>
</div>

{{-- Suspend Modal --}}
<div class="modal fade" id="suspendModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content admin-modal-box" style="border-color: rgba(239,68,68,0.3);">
            <div class="modal-header">
                <h5 class="modal-title fw-bold text-danger"><i class="fas fa-ban me-2"></i>Suspend Vendor Merchant</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="suspendForm" method="POST" action="">
                @csrf
                <div class="modal-body">
                    <div class="alert alert-danger bg-danger-subtle border-0 text-danger small mb-3">
                        <i class="fas fa-exclamation-triangle me-1"></i> Suspending <strong id="suspendVendorName"></strong> will invalidate all their active user sessions, de-list their inventory from the storefront, and freeze payout requests.
                    </div>
                    <div class="mb-3">
                        <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Reason for Suspension <span class="text-danger">*</span></label>
                        <textarea name="reason" class="form-control" rows="3" required placeholder="Describe violation (e.g., fraudulent delivery payload, unresponsive to mediation)..."></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-danger fw-bold">Confirm Immediate Suspension</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
function openCommissionModal(id, name, currentRate) {
    document.getElementById('commissionForm').action = "{{ url('admin/vendors') }}/" + id + "/commission";
    document.getElementById('commissionVendorName').innerText = name;
    document.getElementById('commissionInput').value = currentRate;
    new bootstrap.Modal(document.getElementById('commissionModal')).show();
}

function openSuspendModal(id, name) {
    document.getElementById('suspendForm').action = "{{ url('admin/vendors') }}/" + id + "/suspend";
    document.getElementById('suspendVendorName').innerText = name;
    new bootstrap.Modal(document.getElementById('suspendModal')).show();
}
</script>
@endpush
