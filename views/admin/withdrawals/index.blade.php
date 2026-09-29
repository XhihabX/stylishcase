@extends('layouts.admin')
@section('page_title', 'Withdrawal Requests & Payout Disbursals')

@push('styles')
<style>
    .kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; margin-bottom: 20px; }
    @media(min-width: 992px) {
        .kpi-row { grid-template-columns: repeat(5, minmax(0, 1fr)); }
    }
    .kpi-card {
        background: var(--ad-bg-card); border-radius: 12px; padding: 12px 14px;
        border: 1px solid var(--ad-border); position: relative; overflow: hidden;
        transition: transform 0.2s ease, border-color 0.2s ease;
        display: flex; flex-direction: column; justify-content: space-between;
    }
    .kpi-card:hover { transform: translateY(-2px); border-color: var(--ad-accent); }
    .kpi-icon {
        width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center;
        font-size: 13px; flex-shrink: 0;
    }
    .kpi-val { font-size: 18px; font-weight: 800; color: var(--ad-text); line-height: 1.1; letter-spacing: -0.3px; margin: 4px 0 2px 0; }
    .kpi-lbl { font-size: 10.5px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 0.6px; margin: 0; }

    /* Filter tabs */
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
        width: 38px; height: 38px; border-radius: 8px; flex-shrink: 0;
        background: rgba(99,102,241,0.12); border: 1px solid rgba(99,102,241,0.25);
        color: var(--ad-accent); font-weight: 800; font-size: 14px;
        display: flex; align-items: center; justify-content: center;
    }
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
    {{-- Header --}}
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
            <h1 class="h3 fw-bold mb-1 d-flex align-items-center gap-2" style="color: var(--ad-text);">
                <i class="fas fa-money-bill-transfer text-success"></i> Vendor Payout Operations
            </h1>
            <p class="small mb-0" style="color: var(--ad-text-muted);">Review seller withdrawal requests, disburse payout batches, and record banking transaction proofs.</p>
        </div>
        <div class="d-flex gap-2">
            <a href="{{ route('admin.financials.index') }}" class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
                <i class="fas fa-landmark"></i> Financial Overview
            </a>
            <a href="{{ route('admin.financials.ledger') }}" class="btn btn-outline-info btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
                <i class="fas fa-list-alt"></i> Commission Ledger
            </a>
        </div>
    </div>

    {{-- Sleek Compact 5-Card KPI Row (Fits Single Line) --}}
    <div class="kpi-row">
        <!-- Card 1: Total Disbursed -->
        <div class="kpi-card" style="border-top: 3px solid #10B981;">
            <div class="d-flex align-items-center justify-content-between mb-1">
                <div class="kpi-lbl">Total Disbursed</div>
                <div class="kpi-icon" style="background: rgba(16,185,129,0.12); color: #10B981;">
                    <i class="fas fa-hand-holding-dollar"></i>
                </div>
            </div>
            <div class="kpi-val">${{ number_format($kpis['total_disbursed'], 2) }}</div>
            <div class="text-muted" style="font-size: 10.5px;">Completed payouts</div>
        </div>

        <!-- Card 2: Pending Review -->
        <div class="kpi-card" style="border-top: 3px solid #F59E0B;">
            <div class="d-flex align-items-center justify-content-between mb-1">
                <div class="kpi-lbl">Pending Review</div>
                <div class="kpi-icon" style="background: rgba(245,158,11,0.12); color: #F59E0B;">
                    <i class="fas fa-hourglass-half"></i>
                </div>
            </div>
            <div class="kpi-val">${{ number_format($kpis['pending_amount'], 2) }}</div>
            <div class="text-muted" style="font-size: 10.5px;">{{ $counts['pending'] }} requests awaiting</div>
        </div>

        <!-- Card 3: Approved Batches -->
        <div class="kpi-card" style="border-top: 3px solid var(--ad-accent);">
            <div class="d-flex align-items-center justify-content-between mb-1">
                <div class="kpi-lbl">Approved Batches</div>
                <div class="kpi-icon" style="background: rgba(99,102,241,0.12); color: var(--ad-accent);">
                    <i class="fas fa-circle-check"></i>
                </div>
            </div>
            <div class="kpi-val">{{ number_format($kpis['approved_count']) }}</div>
            <div class="text-muted" style="font-size: 10.5px;">Settled to date</div>
        </div>

        <!-- Card 4: Rejected / Returned -->
        <div class="kpi-card" style="border-top: 3px solid #EF4444;">
            <div class="d-flex align-items-center justify-content-between mb-1">
                <div class="kpi-lbl">Rejected / Returned</div>
                <div class="kpi-icon" style="background: rgba(239,68,68,0.12); color: #EF4444;">
                    <i class="fas fa-ban"></i>
                </div>
            </div>
            <div class="kpi-val">${{ number_format($kpis['rejected_amount'], 2) }}</div>
            <div class="text-muted" style="font-size: 10.5px;">Reversed funds</div>
        </div>

        <!-- Card 5: Escrow Liability -->
        <div class="kpi-card" style="border-top: 3px solid #06B6D4;">
            <div class="d-flex align-items-center justify-content-between mb-1">
                <div class="kpi-lbl">Escrow Liability</div>
                <div class="kpi-icon" style="background: rgba(6,182,212,0.12); color: #06B6D4;">
                    <i class="fas fa-vault"></i>
                </div>
            </div>
            <div class="kpi-val">${{ number_format($kpis['escrow_balance'], 2) }}</div>
            <div class="text-muted" style="font-size: 10.5px;">Held in seller wallets</div>
        </div>
    </div>

    {{-- Main Bento Card --}}
    <div class="card bento-card p-4">
        {{-- Status Filter Tabs --}}
        <div class="filter-tabs">
            <a href="{{ route('admin.withdrawals', array_merge(request()->except('tab', 'page'), ['tab' => 'all'])) }}"
               class="filter-tab {{ $statusTab === 'all' ? 'active' : '' }}">
                <i class="fas fa-list"></i> All Requests <span class="badge-count">{{ $counts['all'] }}</span>
            </a>
            <a href="{{ route('admin.withdrawals', array_merge(request()->except('tab', 'page'), ['tab' => 'pending'])) }}"
               class="filter-tab {{ $statusTab === 'pending' ? 'active' : '' }}">
                <i class="fas fa-clock text-warning"></i> Pending Payouts <span class="badge-count">{{ $counts['pending'] }}</span>
            </a>
            <a href="{{ route('admin.withdrawals', array_merge(request()->except('tab', 'page'), ['tab' => 'approved'])) }}"
               class="filter-tab {{ $statusTab === 'approved' ? 'active' : '' }}">
                <i class="fas fa-check-circle text-success"></i> Approved & Disbursed <span class="badge-count">{{ $counts['approved'] }}</span>
            </a>
            <a href="{{ route('admin.withdrawals', array_merge(request()->except('tab', 'page'), ['tab' => 'rejected'])) }}"
               class="filter-tab {{ $statusTab === 'rejected' ? 'active' : '' }}">
                <i class="fas fa-times-circle text-danger"></i> Rejected Requests <span class="badge-count">{{ $counts['rejected'] }}</span>
            </a>
        </div>

        {{-- Search Controls --}}
        <form method="GET" action="{{ route('admin.withdrawals') }}" class="row g-3 align-items-center mb-4">
            <input type="hidden" name="tab" value="{{ $statusTab }}">
            <div class="col-md-6 col-lg-5">
                <div class="input-group">
                    <span class="input-group-text" style="background: var(--ad-bg-card); border-color: var(--ad-border); color: var(--ad-text-muted);"><i class="fas fa-search"></i></span>
                    <input type="text" name="search" value="{{ request('search') }}" class="form-control" placeholder="Search by merchant brand name or email...">
                </div>
            </div>
            <div class="col-auto">
                <button type="submit" class="btn btn-primary px-3 fw-bold">
                    <i class="fas fa-filter me-1"></i> Filter
                </button>
            </div>
            @if(request('search'))
            <div class="col-auto">
                <a href="{{ route('admin.withdrawals', ['tab' => $statusTab]) }}" class="btn btn-outline-secondary">
                    Clear
                </a>
            </div>
            @endif
        </form>

        {{-- Table --}}
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Date Requested</th>
                        <th>Vendor Merchant</th>
                        <th>Payout Amount</th>
                        <th>Method / Banking</th>
                        <th>Status</th>
                        <th>Payment Proof</th>
                        <th class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($withdrawals as $w)
                    <tr>
                        <td>
                            <div class="small fw-semibold" style="color: var(--ad-text);">{{ $w->created_at->format('M d, Y') }}</div>
                            <div style="font-size: 11px; color: var(--ad-text-muted);">{{ $w->created_at->format('H:i') }} ({{ $w->created_at->diffForHumans() }})</div>
                        </td>
                        <td>
                            <div class="d-flex align-items-center gap-3">
                                <div class="brand-avatar">
                                    {{ strtoupper(substr($w->vendor?->vendorProfile?->brand_name ?? ($w->vendor?->name ?? 'V'), 0, 1)) }}
                                </div>
                                <div>
                                    <div class="fw-bold fs-6">
                                        @if($w->vendor?->vendorProfile)
                                            <a href="{{ route('admin.vendors.show', $w->vendor->vendorProfile->id) }}" class="text-decoration-none" style="color: var(--ad-text);">
                                                {{ $w->vendor->vendorProfile->brand_name ?? $w->vendor->name }}
                                            </a>
                                        @else
                                            <span style="color: var(--ad-text);">{{ $w->vendor?->name ?? 'Vendor' }}</span>
                                        @endif
                                    </div>
                                    <div class="small" style="color: var(--ad-text-muted);">{{ $w->vendor?->email ?? 'No email' }}</div>
                                </div>
                            </div>
                        </td>
                        <td>
                            <div class="fw-bold text-success fs-5">${{ number_format($w->amount, 2) }}</div>
                        </td>
                        <td>
                            <div class="small fw-bold" style="color: var(--ad-text);">{{ ucfirst($w->payment_method ?? 'Bank Transfer') }}</div>
                            @if($w->account_number)
                                <div class="font-monospace small" style="color: var(--ad-text-muted);">{{ substr($w->account_number, 0, 4) . '••••' . substr($w->account_number, -4) }}</div>
                            @endif
                        </td>
                        <td>
                            @switch($w->status)
                                @case('approved')
                                    <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-check-circle me-1"></i> Disbursed
                                    </span>
                                    @break
                                @case('pending')
                                    <span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-clock me-1"></i> Awaiting Approval
                                    </span>
                                    @break
                                @case('rejected')
                                    <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-times-circle me-1"></i> Rejected
                                    </span>
                                    @break
                                @default
                                    <span class="badge bg-secondary-subtle rounded-pill" style="color: var(--ad-text-muted);">{{ ucfirst($w->status) }}</span>
                            @endswitch
                        </td>
                        <td>
                            @if($w->payment_proof)
                                <span class="badge bg-info-subtle text-info font-monospace">{{ $w->payment_proof }}</span>
                            @else
                                <span class="small" style="color: var(--ad-text-muted);">—</span>
                            @endif
                        </td>
                        <td class="text-end">
                            @if($w->status === 'pending')
                                <div class="d-flex justify-content-end gap-2">
                                    <button type="button" class="btn btn-sm btn-success fw-bold" data-bs-toggle="modal" data-bs-target="#approveModal{{ $w->id }}">
                                        Approve
                                    </button>
                                    <button type="button" class="btn btn-sm btn-outline-danger" data-bs-toggle="modal" data-bs-target="#rejectModal{{ $w->id }}">
                                        Reject
                                    </button>
                                </div>

                                {{-- Approve Modal --}}
                                <div class="modal fade text-start" id="approveModal{{ $w->id }}" tabindex="-1">
                                    <div class="modal-dialog modal-dialog-centered">
                                        <div class="modal-content admin-modal-box">
                                            <form action="{{ url('admin/withdrawals/' . $w->id . '/approve') }}" method="POST">
                                                @csrf
                                                <div class="modal-header">
                                                    <h5 class="modal-title fw-bold text-success"><i class="fas fa-check-circle me-2"></i>Approve Withdrawal</h5>
                                                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                                </div>
                                                <div class="modal-body">
                                                    <p class="small" style="color: var(--ad-text-muted);">Authorize payout disbursal of <strong style="color: var(--ad-text);">${{ number_format($w->amount, 2) }}</strong> to <strong style="color: var(--ad-text);">{{ $w->vendor?->vendorProfile?->brand_name ?? ($w->vendor?->name ?? 'Vendor') }}</strong>.</p>
                                                    <div class="mb-3">
                                                        <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Payment Proof / Bank Reference (Optional)</label>
                                                        <input type="text" name="payment_proof" class="form-control" placeholder="e.g. TXN-98472910, Wire Ref #">
                                                    </div>
                                                    <div class="mb-3">
                                                        <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Admin Disbursal Note (Optional)</label>
                                                        <textarea name="admin_notes" class="form-control" rows="2" placeholder="Internal memo regarding disbursal..."></textarea>
                                                    </div>
                                                </div>
                                                <div class="modal-footer">
                                                    <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
                                                    <button type="submit" class="btn btn-success fw-bold">Confirm Disbursal</button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                </div>

                                {{-- Reject Modal --}}
                                <div class="modal fade text-start" id="rejectModal{{ $w->id }}" tabindex="-1">
                                    <div class="modal-dialog modal-dialog-centered">
                                        <div class="modal-content admin-modal-box">
                                            <form action="{{ url('admin/withdrawals/' . $w->id . '/reject') }}" method="POST">
                                                @csrf
                                                <div class="modal-header">
                                                    <h5 class="modal-title fw-bold text-danger"><i class="fas fa-times-circle me-2"></i>Reject Withdrawal Request</h5>
                                                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                                </div>
                                                <div class="modal-body">
                                                    <p class="small" style="color: var(--ad-text-muted);">The amount of <strong style="color: var(--ad-text);">${{ number_format($w->amount, 2) }}</strong> will be immediately refunded back to the vendor's available wallet balance.</p>
                                                    <div class="mb-3">
                                                        <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Reason for Rejection <span class="text-danger">*</span></label>
                                                        <textarea name="admin_notes" class="form-control" rows="3" required placeholder="Explain why this request is rejected..."></textarea>
                                                    </div>
                                                </div>
                                                <div class="modal-footer">
                                                    <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
                                                    <button type="submit" class="btn btn-danger fw-bold">Confirm Rejection & Refund</button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            @else
                                <span class="small" style="color: var(--ad-text-muted);">Processed</span>
                            @endif
                        </td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="7" class="text-center py-5">
                            <div class="mb-2" style="color: var(--ad-text-muted);"><i class="fas fa-money-bill-wave fa-3x opacity-50"></i></div>
                            <div class="fw-bold fs-6" style="color: var(--ad-text);">No withdrawal requests found</div>
                            <div class="small" style="color: var(--ad-text-muted);">No payout records matching the current filter.</div>
                        </td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($withdrawals->hasPages())
        <div class="d-flex justify-content-between align-items-center mt-4 pt-3 border-top" style="border-color: var(--ad-border) !important;">
            <div class="small" style="color: var(--ad-text-muted);">
                Showing {{ $withdrawals->firstItem() }} to {{ $withdrawals->lastItem() }} of {{ $withdrawals->total() }} requests
            </div>
            <div>
                {{ $withdrawals->links() }}
            </div>
        </div>
        @endif
    </div>
</div>
@endsection

