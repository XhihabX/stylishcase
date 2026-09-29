@extends('layouts.admin')
@section('page_title', 'Finance Overview')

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
    .bento-header {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border);
    }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── KPI CARDS ── */
    .fin-kpi { background: var(--ad-hover-bg); border-radius: 14px; border: 1px solid var(--ad-border); padding: 16px 20px; display: flex; flex-direction: column; gap: 4px; transition: all 0.2s; height: 100%; position: relative; overflow: hidden; }
    .fin-kpi:hover { background: var(--ad-border); transform: translateY(-2px); }
    .fin-kpi__icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0; margin-bottom: 6px; }
    .fin-kpi__label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: var(--ad-text-muted); }
    .fin-kpi__value { font-size: 22px; font-weight: 800; color: var(--ad-text); line-height: 1.1; font-feature-settings: "tnum"; }
    .fin-kpi__sub { font-size: 11.5px; color: var(--ad-text-muted); margin-top: auto; padding-top: 6px; }

    /* ── BUTTONS ── */
    .neo-btn-primary { background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline { background: var(--ad-hover-bg); color: var(--ad-text); font-size: 13px; font-weight: 600; padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }
    .neo-btn-outline:hover { background: var(--ad-border); color: var(--ad-text); }
    
    .neo-btn-sm { padding: 6px 12px; font-size: 11px; border-radius: 8px; }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -24px; padding: 0 24px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 900px; }
    .neo-table th { font-size: 10px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; padding: 0 16px 16px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap; }
    .neo-table td { padding: 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    /* ── CHECKBOX ── */
    .neo-check { appearance: none; width: 18px; height: 18px; border-radius: 6px; border: 1px solid var(--ad-border); background: var(--ad-input-bg); cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .neo-check:checked { background: #6366F1; border-color: #6366F1; }
    .neo-check:checked::after { content: '\f00c'; font-family: 'Font Awesome 6 Free'; font-weight: 900; color: #fff; font-size: 10px; }

    /* ── BADGES & ELEMENTS ── */
    .neo-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .neo-badge.amber { background: rgba(245,158,11,0.15); color: #F59E0B; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }

    .vendor-mini { display: flex; align-items: center; gap: 12px; }
    .vendor-avatar { width: 36px; height: 36px; border-radius: 10px; background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2); display: flex; align-items: center; justify-content: center; color: #818CF8; font-size: 14px; font-weight: 800; flex-shrink: 0; }
    
    .reveal-btn { background: none; border: none; padding: 4px 8px; border-radius: 6px; color: #818CF8; font-size: 11px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; transition: all 0.2s; margin-top: 4px; }
    .reveal-btn:hover { background: rgba(99,102,241,0.1); }

    /* ── MODALS (Neo-Bento overriding BS5) ── */
    .modal-content { background: var(--ad-bg-card); border: 1px solid var(--ad-border); border-radius: 20px; box-shadow: 0 20px 40px rgba(0,0,0,0.3); color: var(--ad-text); }
    .modal-header { border-bottom: 1px solid var(--ad-border); padding: 20px 24px; }
    .modal-title { font-size: 18px; font-weight: 800; color: var(--ad-text); display: flex; align-items: center; }
    .modal-body { padding: 24px; color: var(--ad-text); }
    .modal-footer { border-top: 1px solid var(--ad-border); padding: 16px 24px; }
    
    .neo-textarea { width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 12px; padding: 12px 16px; color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif; transition: all 0.2s; resize: vertical; }
    .neo-textarea:focus { outline: none; border-color: rgba(239,68,68,0.5); background: var(--ad-bg-card); box-shadow: 0 0 0 3px rgba(239,68,68,0.1); }

    /* ── FILTER TABS ── */
    .filter-tabs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px; border-bottom: 1px solid var(--ad-border); margin-bottom: 24px; }
    .filter-tab { padding: 8px 16px; border-radius: 10px; font-size: 12.5px; font-weight: 700; text-decoration: none; color: var(--ad-text-muted); background: var(--ad-hover-bg); transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--ad-border); white-space: nowrap; }
    .filter-tab:hover { color: var(--ad-text); border-color: var(--ad-accent); }
    .filter-tab.active { color: #fff; background: var(--ad-accent); border-color: var(--ad-accent); box-shadow: 0 2px 8px rgba(99,102,241,0.25); }
    .filter-tab .badge-count { background: rgba(0,0,0,0.15); font-size: 10px; padding: 2px 7px; border-radius: 20px; }
    .filter-tab.active .badge-count { background: rgba(255,255,255,0.25); color: #fff; }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-chart-line" style="color:#34D399;"></i> Finance Overview</h1>
        <p class="page-subtitle">Platform-wide financial health dashboard</p>
    </div>
    <a href="{{ route('admin.financials.ledger') }}" class="neo-btn-outline">
        <i class="fas fa-table-list"></i> Commission Ledger
    </a>
</div>

{{-- ─── 4 KPI Cards (Titles on top, icons on right) ──────────────────────────── --}}
<div class="row g-3 mb-4">
    <div class="col-6 col-md-3">
        <div class="fin-kpi">
            <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="fin-kpi__label">Gross Wallet Balance</div>
                <div class="fin-kpi__icon" style="background:rgba(99,102,241,0.15);color:#818CF8;box-shadow:inset 0 0 0 1px rgba(99,102,241,0.3);"><i class="fas fa-wallet"></i></div>
            </div>
            <div class="fin-kpi__value">${{ number_format($grossWalletBalance, 2) }}</div>
            <div class="fin-kpi__sub">Total vendor available funds</div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="fin-kpi" @if($pendingRefunds > 0) style="border-color:rgba(239,68,68,0.3); box-shadow:inset 0 0 20px rgba(239,68,68,0.05);" @endif>
            <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="fin-kpi__label">Pending Refunds</div>
                <div class="fin-kpi__icon" style="background:rgba(239,68,68,0.15);color:#F87171;box-shadow:inset 0 0 0 1px rgba(239,68,68,0.3);"><i class="fas fa-rotate-left"></i></div>
            </div>
            <div class="fin-kpi__value" @if($pendingRefunds > 0) style="color:#FCA5A5;" @endif>${{ number_format($pendingRefunds, 2) }}</div>
            <div class="fin-kpi__sub">Customer refund requests</div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="fin-kpi">
            <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="fin-kpi__label">Settled Commissions</div>
                <div class="fin-kpi__icon" style="background:rgba(16,185,129,0.15);color:#34D399;box-shadow:inset 0 0 0 1px rgba(16,185,129,0.3);"><i class="fas fa-coins"></i></div>
            </div>
            <div class="fin-kpi__value">${{ number_format($totalCommissions, 2) }}</div>
            <div class="fin-kpi__sub">Total platform revenue</div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="fin-kpi" @if($lockedFunds > 0) style="border-color:rgba(245,158,11,0.3); box-shadow:inset 0 0 20px rgba(245,158,11,0.05);" @endif>
            <div class="d-flex align-items-center justify-content-between mb-2">
                <div class="fin-kpi__label">Vendor Locked Funds</div>
                <div class="fin-kpi__icon" style="background:rgba(245,158,11,0.15);color:#FBBF24;box-shadow:inset 0 0 0 1px rgba(245,158,11,0.3);"><i class="fas fa-lock"></i></div>
            </div>
            <div class="fin-kpi__value">${{ number_format($lockedFunds, 2) }}</div>
            <div class="fin-kpi__sub">Pending withdrawal requests</div>
        </div>
    </div>
</div>

{{-- ─── Comprehensive Financial Hub Navigation ─────────────────────────────── --}}
<div class="filter-tabs">
    <a href="{{ route('admin.financials.index', ['tab' => 'withdrawals']) }}"
       class="filter-tab {{ $activeTab === 'withdrawals' ? 'active' : '' }}">
        <i class="fas fa-money-bill-transfer"></i> Withdrawal Requests 
        <span class="badge-count">{{ $withdrawals->total() }}</span>
    </a>
    <a href="{{ route('admin.financials.index', ['tab' => 'wallets']) }}"
       class="filter-tab {{ $activeTab === 'wallets' ? 'active' : '' }}">
        <i class="fas fa-wallet"></i> Vendor Wallets Directory 
        <span class="badge-count">{{ $vendorWallets->total() }}</span>
    </a>
    <a href="{{ route('admin.financials.index', ['tab' => 'ledger']) }}"
       class="filter-tab {{ $activeTab === 'ledger' ? 'active' : '' }}">
        <i class="fas fa-table-list"></i> Platform Overview & Ledger
    </a>
</div>

@if($activeTab === 'withdrawals')
{{-- ─── Withdrawal Queue ──────────────────────────────────────────────────────── --}}
<div class="bento-box" style="padding-bottom: 0;">
    <div class="bento-header">
        <div class="bento-title"><i class="fas fa-money-bill-transfer" style="color:#FBBF24;"></i> Withdrawal Request Queue</div>
        <div style="display:flex;gap:12px;align-items:center;">
            @if($withdrawals->total() > 0)
            <button type="button" class="neo-btn-outline neo-btn-sm" id="selectAllBtn" onclick="toggleSelectAll()">
                <i class="fas fa-check-square"></i> Select All
            </button>
            <button type="button" class="neo-btn-primary neo-btn-sm" id="bulkApproveBtn"
                    style="background:rgba(16,185,129,0.15);color:#34D399;box-shadow:inset 0 0 0 1px rgba(16,185,129,0.3);display:none;"
                    onclick="openBulkModal()">
                <i class="fas fa-check-double"></i> Bulk Approve (<span id="selectedCount">0</span>)
            </button>
            @endif
            <span class="neo-badge amber">{{ $withdrawals->total() }} pending</span>
        </div>
    </div>

    @if($withdrawals->isEmpty())
    <div style="text-align:center;padding:64px 24px;">
        <div style="width:72px;height:72px;border-radius:20px;background:rgba(16,185,129,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:#34D399;font-size:32px;">
            <i class="fas fa-check-circle"></i>
        </div>
        <div style="font-weight:800;color:var(--ad-text);font-size:18px;margin-bottom:6px;">All caught up!</div>
        <div style="color:var(--ad-text-muted);font-size:14px;">No pending withdrawal requests to process.</div>
    </div>
    @else
    <form id="bulkForm" method="POST" action="{{ route('admin.withdrawals.bulk-approve') }}">
        @csrf
        <div class="table-responsive">
            <table class="neo-table">
                <thead>
                    <tr>
                        <th style="width: 40px;"></th>
                        <th>Vendor</th>
                        <th>Amount</th>
                        <th>Payout Method</th>
                        <th>Account Details</th>
                        <th>Requested</th>
                        <th style="text-align:right;">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($withdrawals as $w)
                    <tr id="row-{{ $w->id }}">
                        <td>
                            <input type="checkbox" name="ids[]" value="{{ $w->id }}" class="neo-check row-checkbox"
                                   onchange="updateBulkState()">
                        </td>
                        <td>
                            <div class="vendor-mini">
                                <div class="vendor-avatar">
                                    {{ strtoupper(substr($w->vendor?->vendorProfile?->brand_name ?? ($w->vendor?->name ?? 'V'), 0, 1)) }}
                                </div>
                                <div>
                                    <div style="font-size:14px;font-weight:700;color:var(--ad-text);">{{ $w->vendor?->vendorProfile?->brand_name ?? ($w->vendor?->name ?? 'Vendor') }}</div>
                                    <div style="font-size:12px;color:var(--ad-text-muted);">{{ $w->vendor?->email ?? 'No email' }}</div>
                                </div>
                            </div>
                        </td>
                        <td><span style="font-weight:800;font-size:16px;color:#34D399;">${{ number_format($w->amount, 2) }}</span></td>
                        <td>
                            @php 
                                $bd = is_array($w->bank_details) ? $w->bank_details : json_decode($w->bank_details, true); 
                            @endphp
                            @if($bd)
                                <div style="font-size:13px;font-weight:700;color:var(--ad-text);">{{ $bd['bank_name'] ?? 'Bank' }}</div>
                                <div style="font-size:12px;color:var(--ad-text-muted);">Acc: {{ $bd['account_number'] ?? 'N/A' }}</div>
                                <div style="font-size:11px;color:var(--ad-text-muted);">Name: {{ $bd['account_name'] ?? 'N/A' }}</div>
                                <button type="button" class="reveal-btn mt-2" onclick="alert('Branch: {{ $bd['branch_name'] ?? 'N/A' }}\nRouting: {{ $bd['routing_number'] ?? 'N/A' }}')">
                                    <i class="fas fa-eye me-1"></i> More Info
                                </button>
                            @else
                                <span style="font-size:12px;color:var(--ad-text-muted);background:var(--ad-hover-bg);padding:4px 8px;border-radius:6px;">Not provided</span>
                            @endif
                        </td>
                        <td>
                            @if($w->vendor?->vendorKyc && $w->vendor->vendorKyc->bank_statement_path)
                                <a href="{{ xsite_asset($w->vendor->vendorKyc->bank_statement_path) }}" target="_blank" class="neo-btn-outline neo-btn-sm" style="color:#EF4444;border-color:rgba(239,68,68,0.2);">
                                    <i class="fas fa-file-pdf"></i> KYC Statement
                                </a>
                            @else
                                <span style="font-size:11px;color:var(--ad-text-muted);"><i class="fas fa-times-circle me-1"></i>No KYC Doc</span>
                            @endif
                        </td>
                        <td>
                            @php $balance = $w->vendor?->wallet?->available_balance ?? 0; @endphp
                            <div style="font-size:14px;font-weight:700;color:{{ $balance >= $w->amount ? '#34D399' : '#EF4444' }};">
                                ${{ number_format($balance, 2) }}
                            </div>
                            @if($balance < $w->amount)
                                <div style="font-size:10px;color:#EF4444;margin-top:4px;background:rgba(239,68,68,0.1);display:inline-block;padding:2px 6px;border-radius:4px;"><i class="fas fa-exclamation-circle me-1"></i>Insufficient</div>
                            @endif
                        </td>
                        <td><span style="font-size:12px;color:var(--ad-text-muted);">{{ $w->created_at->format('M d Y') }}</span></td>
                        <td>
                            <div style="display:inline-flex;gap:8px;">
                                <button type="button" class="neo-btn-primary neo-btn-sm" style="background:rgba(16,185,129,0.15);color:#34D399;box-shadow:inset 0 0 0 1px rgba(16,185,129,0.3);"
                                        onclick="openApproveModal({{ $w->id }}, '{{ addslashes($w->vendor?->vendorProfile?->brand_name ?? ($w->vendor?->name ?? 'Vendor')) }}', {{ $w->amount }}, {{ $balance }})">
                                    <i class="fas fa-check"></i>
                                </button>
                                <button type="button" class="neo-btn-primary neo-btn-sm" style="background:rgba(239,68,68,0.15);color:#EF4444;box-shadow:inset 0 0 0 1px rgba(239,68,68,0.3);"
                                        onclick="openRejectModal({{ $w->id }})">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </form>
    @if($withdrawals->hasPages())
    <div style="padding: 16px 24px; border-top: 1px solid var(--ad-border); display:flex; justify-content:flex-end;">
        {{ $withdrawals->links() }}
    </div>
    @else
    <div style="height: 16px;"></div>
    @endif
    @endif
</div>

@elseif($activeTab === 'wallets')
{{-- ─── Vendor Wallets Directory ─────────────────────────────────────────────── --}}
<div class="bento-box" style="padding-bottom: 0;">
    <div class="bento-header">
        <div class="bento-title"><i class="fas fa-wallet" style="color:#818CF8;"></i> Vendor Wallet Balances & Reserve Accounts</div>
        <span class="neo-badge" style="background:rgba(99,102,241,0.12);color:#818CF8;">{{ $vendorWallets->total() }} Stores Listed</span>
    </div>

    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Vendor Store</th>
                    <th>Available Balance</th>
                    <th>Total Earned (Gross)</th>
                    <th>Total Withdrawn</th>
                    <th>Platform Commission Paid</th>
                    <th style="text-align:right;">Actions</th>
                </tr>
            </thead>
            <tbody>
                @forelse($vendorWallets as $wallet)
                <tr>
                    <td>
                        <div class="vendor-mini">
                            <div class="vendor-avatar">
                                {{ strtoupper(substr($wallet->vendor?->vendorProfile?->brand_name ?? ($wallet->vendor?->name ?? 'V'), 0, 1)) }}
                            </div>
                            <div>
                                <a href="{{ route('admin.vendors.show', $wallet->vendor_id) }}" style="font-weight:700;color:var(--ad-text);text-decoration:none;font-size:13px;">
                                    {{ $wallet->vendor?->vendorProfile?->brand_name ?? ($wallet->vendor?->name ?? 'Vendor #'.$wallet->vendor_id) }}
                                </a>
                                <div style="font-size:11px;color:var(--ad-text-muted);">{{ $wallet->vendor?->email ?? 'No email' }}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <strong class="fs-6" style="color:var(--ad-accent);">${{ number_format($wallet->available_balance, 2) }}</strong>
                    </td>
                    <td>
                        <span class="text-success fw-bold">${{ number_format($wallet->total_earned, 2) }}</span>
                    </td>
                    <td>
                        <span class="text-muted fw-bold">${{ number_format($wallet->total_withdrawn, 2) }}</span>
                    </td>
                    <td>
                        <span style="color:#818CF8;font-weight:700;">${{ number_format($wallet->total_commission, 2) }}</span>
                    </td>
                    <td style="text-align:right;">
                        <a href="{{ route('admin.vendors.show', $wallet->vendor_id) }}" class="neo-btn-outline neo-btn-sm">
                            <i class="fas fa-eye me-1"></i> Inspect Vendor 360
                        </a>
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="6" class="text-center py-5 text-muted">No vendor wallets found.</td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>
    @if($vendorWallets->hasPages())
    <div style="padding: 16px 24px; border-top: 1px solid var(--ad-border); display:flex; justify-content:flex-end;">
        {{ $vendorWallets->links() }}
    </div>
    @else
    <div style="height: 16px;"></div>
    @endif
</div>

@elseif($activeTab === 'ledger')
{{-- ─── Platform Overview & Commission Ledger ────────────────────────────────── --}}
<div class="bento-box" style="padding-bottom: 0;">
    <div class="bento-header">
        <div class="bento-title"><i class="fas fa-table-list" style="color:#34D399;"></i> Real-Time Platform Commission Stream</div>
        <a href="{{ route('admin.financials.ledger') }}" class="neo-btn-primary neo-btn-sm">
            <i class="fas fa-arrow-up-right-from-square"></i> Open Full Filterable Ledger
        </a>
    </div>

    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Order Number</th>
                    <th>Customer Buyer</th>
                    <th>Product & Merchant</th>
                    <th>Gross Order Amount</th>
                    <th>Platform Commission</th>
                    <th>Net Vendor Payout</th>
                    <th>Settlement Date</th>
                </tr>
            </thead>
            <tbody>
                @forelse($recentLedger as $item)
                <tr>
                    <td>
                        <a href="{{ route('admin.orders.show', $item->order_id) }}" style="font-weight:800;font-family:monospace;color:var(--ad-accent);text-decoration:none;">
                            #{{ $item->order?->order_number ?? $item->order_id }}
                        </a>
                    </td>
                    <td>
                        <div class="fw-bold" style="font-size:13px;color:var(--ad-text);">{{ $item->order?->customer?->name ?? 'Guest Buyer' }}</div>
                        <div style="font-size:11px;color:var(--ad-text-muted);">{{ $item->order?->customer?->email ?? $item->order?->guest_email }}</div>
                    </td>
                    <td>
                        <div class="fw-bold text-truncate" style="max-width:200px;font-size:13px;color:var(--ad-text);">{{ $item->product?->title ?? 'Digital Asset' }}</div>
                        <div style="font-size:11px;color:var(--ad-text-muted);">Store: {{ $item->vendor?->vendorProfile?->brand_name ?? ($item->vendor?->name ?? 'Vendor') }}</div>
                    </td>
                    <td>
                        <strong style="color:var(--ad-text);">${{ number_format($item->subtotal, 2) }}</strong>
                    </td>
                    <td>
                        <strong class="text-success">+${{ number_format($item->commission_amount, 2) }}</strong>
                    </td>
                    <td>
                        <strong style="color:#818CF8;">${{ number_format($item->vendor_earnings, 2) }}</strong>
                    </td>
                    <td>
                        <div style="font-size:12px;color:var(--ad-text-muted);">{{ $item->created_at->format('M d, Y H:i') }}</div>
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="7" class="text-center py-5 text-muted">No settled order ledger records available.</td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>
    <div style="padding: 16px 24px; border-top: 1px solid var(--ad-border); display:flex; justify-content:space-between; align-items:center;">
        <span class="text-muted" style="font-size:12px;">Displaying the 15 most recent real-time marketplace settlements</span>
        <a href="{{ route('admin.financials.ledger') }}" class="neo-btn-outline neo-btn-sm">
            View All Historical Records &rarr;
        </a>
    </div>
</div>
@endif

{{-- ─── Individual Approve Modal ─────────────────────────────────────────────── --}}
<div class="modal fade" id="approveModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title"><i class="fas fa-check-circle me-2" style="color:#34D399;"></i> Approve Withdrawal</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                {{-- Wallet State Preview --}}
                <div class="p-4 rounded-3 mb-4" style="background:rgba(16,185,129,0.05); border:1px solid rgba(16,185,129,0.2);" id="walletPreview">
                    <div style="font-size:12px;font-weight:700;color:#34D399;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.5px;"><i class="fas fa-wallet me-2"></i>Wallet State for <span id="previewVendorName"></span></div>
                    <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span style="font-size:13px;color:var(--ad-text-muted);">Current Balance</span>
                        <strong id="previewBalance" style="color:var(--ad-text);"></strong>
                    </div>
                    <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
                        <span style="font-size:13px;color:var(--ad-text-muted);">Withdrawal Amount</span>
                        <strong id="previewAmount" style="color:#EF4444;"></strong>
                    </div>
                    <div style="border-top:1px solid rgba(16,185,129,0.2);padding-top:12px;display:flex;justify-content:space-between;">
                        <span style="font-size:13px;font-weight:700;color:var(--ad-text);">Remaining After</span>
                        <strong id="previewRemaining" style="font-size:18px;color:#34D399;"></strong>
                    </div>
                </div>
                <p style="font-size:13px;color:var(--ad-text-muted);line-height:1.5;">Confirm you have processed the payment to the vendor's account before approving.</p>
            </div>
            <form id="approveForm" method="POST">
                @csrf
                <div class="modal-footer">
                    <button type="button" class="neo-btn-outline" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="neo-btn-primary" style="background:rgba(16,185,129,0.15);color:#34D399;box-shadow:inset 0 0 0 1px rgba(16,185,129,0.3);">
                        <i class="fas fa-check"></i> Confirm Approval
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

{{-- ─── Reject Modal ──────────────────────────────────────────────────────────── --}}
<div class="modal fade" id="rejectModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title"><i class="fas fa-times-circle me-2" style="color:#F87171;"></i> Reject Withdrawal</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="rejectForm" method="POST">
                @csrf
                <div class="modal-body">
                    <label style="font-size:11px;font-weight:700;color:#FCA5A5;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;display:block;">Reason <span class="text-danger">*</span></label>
                    <textarea name="admin_notes" class="neo-textarea" rows="3" required placeholder="Reason for rejection..."></textarea>
                </div>
                <div class="modal-footer">
                    <button type="button" class="neo-btn-outline" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="neo-btn-primary" style="background:rgba(239,68,68,0.15);color:#F87171;box-shadow:inset 0 0 0 1px rgba(239,68,68,0.3);">Reject</button>
                </div>
            </form>
        </div>
    </div>
</div>

{{-- ─── Bulk Approve Confirm Modal ─────────────────────────────────────────────── --}}
<div class="modal fade" id="bulkModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title"><i class="fas fa-check-double me-2" style="color:#34D399;"></i> Bulk Approve</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div style="background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.2); padding:16px; border-radius:12px; margin-bottom:16px;">
                    <i class="fas fa-triangle-exclamation me-2" style="color:#FBBF24;"></i>
                    <span style="font-size:14px;color:#FDE68A;">You are about to approve <strong id="bulkCountDisplay" style="color:#FBBF24;">0</strong> withdrawal(s). This action will be logged.</span>
                </div>
                <p style="font-size:13px;color:#9CA3AF;line-height:1.5;">Ensure you have processed all payments before bulk-approving.</p>
            </div>
            <div class="modal-footer">
                <button type="button" class="neo-btn-outline" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="neo-btn-primary" style="background:rgba(16,185,129,0.15);color:#34D399;box-shadow:inset 0 0 0 1px rgba(16,185,129,0.3);" onclick="submitBulk()">
                    <i class="fas fa-check-double"></i> Confirm Bulk Approve
                </button>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
const APPROVE_BASE = '/admin/withdrawals/';
const REJECT_BASE  = '/admin/withdrawals/';

function openApproveModal(id, vendor, amount, balance) {
    document.getElementById('previewVendorName').textContent = vendor;
    document.getElementById('previewBalance').textContent   = '$' + balance.toFixed(2);
    document.getElementById('previewAmount').textContent    = '-$' + amount.toFixed(2);
    const remaining = (balance - amount);
    const remEl = document.getElementById('previewRemaining');
    remEl.textContent = '$' + remaining.toFixed(2);
    remEl.style.color = remaining >= 0 ? '#34D399' : '#F87171';
    
    const wp = document.getElementById('walletPreview');
    if (remaining >= 0) {
        wp.style.background = 'rgba(16,185,129,0.05)';
        wp.style.borderColor = 'rgba(16,185,129,0.2)';
    } else {
        wp.style.background = 'rgba(239,68,68,0.05)';
        wp.style.borderColor = 'rgba(239,68,68,0.2)';
    }
    
    document.getElementById('approveForm').action = APPROVE_BASE + id + '/approve';
    new bootstrap.Modal(document.getElementById('approveModal')).show();
}

function openRejectModal(id) {
    document.getElementById('rejectForm').action = REJECT_BASE + id + '/reject';
    new bootstrap.Modal(document.getElementById('rejectModal')).show();
}

function syncBulk() {
    const checks  = document.querySelectorAll('.row-check:checked');
    const countEl = document.getElementById('selectedCount');
    const btn     = document.getElementById('bulkApproveBtn');
    countEl.textContent = checks.length;
    btn.style.display   = checks.length > 0 ? 'inline-flex' : 'none';
}

function toggleSelectAll() {
    const master = document.getElementById('masterCheck');
    // It's a standard checkbox now, but the visual state is handled by CSS
    master.checked = !master.checked;
    document.querySelectorAll('.row-check').forEach(c => c.checked = master.checked);
    syncBulk();
}

function openBulkModal() {
    const count = document.querySelectorAll('.row-check:checked').length;
    document.getElementById('bulkCountDisplay').textContent = count;
    new bootstrap.Modal(document.getElementById('bulkModal')).show();
}

function submitBulk() {
    document.getElementById('bulkForm').submit();
}

// Reveal masked account via AJAX
function revealAccount(id, btn) {
    fetch(`/admin/withdrawals/${id}/reveal-account`, {
        headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]').content }
    })
    .then(r => r.json())
    .then(data => {
        document.getElementById(`acct-${id}`).textContent = `${data.payment_method}: ${data.account_number}`;
        btn.style.display = 'none';
    })
    .catch(() => alert('Failed to reveal. You may lack the required permission.'));
}
</script>
@endpush
