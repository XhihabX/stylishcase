@extends('layouts.admin')
@section('page_title', $vendorProfile?->brand_name ?? ($vendorProfile?->user?->name ?? 'Vendor Dossier'))

@push('styles')
<style>
    .vendor-banner {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 16px;
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }
    .vendor-avatar {
        width: 68px; height: 68px; border-radius: 16px; flex-shrink: 0;
        background: linear-gradient(135deg, var(--ad-accent), #8B5CF6);
        border: 2px solid rgba(255,255,255,0.15);
        display: flex; align-items: center; justify-content: center;
        color: #fff; font-size: 26px; font-weight: 800;
        box-shadow: 0 8px 20px -4px rgba(99,102,241,0.35);
    }
    .vendor-avatar img { width: 100%; height: 100%; object-fit: cover; border-radius: 14px; }

    /* Neo Tabs */
    .neo-tabs {
        display: flex; gap: 8px; margin-bottom: 24px; flex-wrap: wrap;
        border-bottom: 1px solid var(--ad-border); padding-bottom: 10px;
    }
    .neo-tab {
        padding: 8px 16px; font-size: 13px; font-weight: 700; color: var(--ad-text-muted); border-radius: 10px; text-decoration: none;
        transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px; border: 1px solid transparent;
    }
    .neo-tab:hover { color: var(--ad-text); background: var(--ad-hover-bg); }
    .neo-tab.active {
        color: #fff; background: var(--ad-accent); border-color: var(--ad-accent);
        box-shadow: 0 2px 8px rgba(99,102,241,0.25);
    }

    .spec-group { margin-bottom: 18px; }
    .spec-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 4px; }
    .spec-value { font-size: 14px; font-weight: 600; color: var(--ad-text); word-break: break-all; }

    .doc-mini-card {
        background: var(--ad-hover-bg); border: 1px solid var(--ad-border); border-radius: 10px;
        padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
        margin-bottom: 8px;
    }

    .neo-table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--ad-table-th); padding: 12px 14px; font-weight: 700; border-bottom: 1px solid var(--ad-border); }
    .neo-table td { padding: 12px 14px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }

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
    {{-- Vendor Hero Banner --}}
    <div class="vendor-banner">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-4">
            <div class="d-flex align-items-center gap-4">
                <div class="vendor-avatar">
                    @if($vendorProfile->profile_image)
                        <img src="{{ $vendorProfile->profile_image }}" alt="{{ $vendorProfile->brand_name }}">
                    @else
                        {{ strtoupper(substr($vendorProfile->brand_name ?? 'V', 0, 1)) }}
                    @endif
                </div>
                <div>
                    <div class="d-flex align-items-center gap-3 flex-wrap">
                        <h1 class="h3 fw-bold text-white mb-0">{{ $vendorProfile->brand_name }}</h1>
                        @switch($vendorProfile->kyc_status)
                            @case('approved')
                                <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
                                    <i class="fas fa-badge-check me-1"></i> KYC Verified
                                </span>
                                @break
                            @case('pending')
                                <span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill">
                                    <i class="fas fa-clock me-1"></i> KYC Awaiting Review
                                </span>
                                @break
                            @case('rejected')
                                <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill">
                                    <i class="fas fa-times-circle me-1"></i> KYC Rejected
                                </span>
                                @break
                            @default
                                <span class="badge bg-secondary-subtle text-muted border border-secondary-subtle px-2 py-1 rounded-pill">
                                    KYC Not Submitted
                                </span>
                        @endswitch
                        @if($vendor->suspended_at)
                            <span class="badge bg-danger text-uppercase px-2 py-1">
                                <i class="fas fa-ban me-1"></i> Suspended
                            </span>
                        @endif
                    </div>
                    <div class="text-muted small mt-1 d-flex align-items-center gap-3 flex-wrap">
                        <span><i class="fas fa-user me-1 text-secondary"></i> {{ $vendor->name }}</span>
                        <span>&bull;</span>
                        <span><i class="fas fa-envelope me-1 text-secondary"></i> {{ $vendor->email }}</span>
                        <span>&bull;</span>
                        <span><i class="fas fa-calendar me-1 text-secondary"></i> Joined {{ $vendor->created_at->format('M d, Y') }}</span>
                    </div>
                </div>
            </div>
            <div class="d-flex align-items-center gap-2">
                @if($vendorProfile->vendorKyc)
                <a href="{{ route('admin.vendors.kyc', $vendorProfile->id) }}" class="btn btn-warning fw-bold d-flex align-items-center gap-2">
                    <i class="fas fa-id-card"></i> Compliance Dossier
                </a>
                @endif
                <a href="{{ route('admin.vendors.index') }}" class="btn btn-outline-secondary d-flex align-items-center gap-2">
                    <i class="fas fa-arrow-left"></i> Back to Directory
                </a>
            </div>
        </div>
    </div>

    {{-- Tabs Bar --}}
    <div class="neo-tabs">
        <a href="?tab=profile" class="neo-tab {{ $tab === 'profile' ? 'active' : '' }}">
            <i class="fas fa-store"></i> Overview & Compliance
        </a>
        <a href="?tab=products" class="neo-tab {{ $tab === 'products' ? 'active' : '' }}">
            <i class="fas fa-box"></i> Products Catalog ({{ $products->total() }})
        </a>
        <a href="?tab=orders" class="neo-tab {{ $tab === 'orders' ? 'active' : '' }}">
            <i class="fas fa-shopping-cart"></i> Sales & Orders ({{ $orders->total() }})
        </a>
        <a href="?tab=wallet" class="neo-tab {{ $tab === 'wallet' ? 'active' : '' }}">
            <i class="fas fa-wallet"></i> Financial Ledger
        </a>
        <a href="?tab=tickets" class="neo-tab {{ $tab === 'tickets' ? 'active' : '' }}">
            <i class="fas fa-headset"></i> Support & Disputes ({{ $tickets->total() }})
        </a>
        <a href="?tab=settings" class="neo-tab {{ $tab === 'settings' ? 'active' : '' }}">
            <i class="fas fa-cog"></i> Settings & Overrides
        </a>
        <a href="?tab=activity" class="neo-tab {{ $tab === 'activity' ? 'active' : '' }}">
            <i class="fas fa-shield-alt"></i> Security Audit Trail
        </a>
    </div>

    {{-- ── TAB 1: OVERVIEW & COMPLIANCE ── --}}
    @if($tab === 'profile')
    <div class="row g-4">
        {{-- Store & Owner Specs --}}
        <div class="col-lg-6">
            <div class="card bento-card p-4 h-100">
                <h5 class="fw-bold text-white mb-4 d-flex align-items-center gap-2">
                    <i class="fas fa-building text-indigo"></i> Merchant Identification
                </h5>
                <div class="spec-group">
                    <div class="spec-label">Brand / Store Display Name</div>
                    <div class="spec-value text-white">{{ $vendorProfile->brand_name }}</div>
                </div>
                <div class="spec-group">
                    <div class="spec-label">Storefront Handle (Slug)</div>
                    <div class="spec-value text-indigo font-monospace">/store/{{ $vendorProfile->slug }}</div>
                </div>
                <div class="spec-group">
                    <div class="spec-label">Store Description</div>
                    <div class="spec-value text-secondary">{{ $vendorProfile->about ?: 'No store biography provided.' }}</div>
                </div>
                <div class="row g-3 mt-1">
                    <div class="col-6">
                        <div class="spec-group">
                            <div class="spec-label">Account Role</div>
                            <div class="spec-value"><span class="badge bg-indigo-subtle text-indigo">Verified Vendor</span></div>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="spec-group">
                            <div class="spec-label">Commission Override</div>
                            <div class="spec-value text-white">
                                {{ $vendorProfile->commission_rate ? $vendorProfile->commission_rate . '%' : 'Default Platform Rate' }}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="row g-3">
                    <div class="col-6">
                        <div class="spec-group">
                            <div class="spec-label">Last Sign-in</div>
                            <div class="spec-value text-secondary">{{ $vendor->last_login_at ? $vendor->last_login_at->diffForHumans() : 'Never' }}</div>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="spec-group">
                            <div class="spec-label">Member Since</div>
                            <div class="spec-value text-secondary">{{ $vendor->created_at->format('M d, Y') }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {{-- KYC & Banking Specs --}}
        <div class="col-lg-6">
            <div class="card bento-card p-4 h-100">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h5 class="fw-bold text-white mb-0 d-flex align-items-center gap-2">
                        <i class="fas fa-id-card text-warning"></i> KYC & Payout Compliance
                    </h5>
                    @if($vendorProfile->vendorKyc)
                    <a href="{{ route('admin.vendors.kyc', $vendorProfile->id) }}" class="btn btn-sm btn-outline-warning">
                        Full Dossier <i class="fas fa-arrow-right ms-1"></i>
                    </a>
                    @endif
                </div>

                @if($vendorProfile->vendorKyc)
                @php 
                    $rawDoc = $vendorProfile->vendorKyc->nid_number ?? '';
                    $parts = explode('::', $rawDoc);
                    $docType = count($parts) > 1 ? ucwords(str_replace('_', ' ', $parts[0])) : 'National ID';
                    $docNum = count($parts) > 1 ? $parts[1] : $parts[0];
                @endphp
                <div class="spec-group">
                    <div class="spec-label">Submitted Document Type</div>
                    <div class="spec-value text-white">{{ $docType }}</div>
                </div>
                <div class="spec-group">
                    <div class="spec-label">Decrypted Document ID</div>
                    <div class="spec-value font-monospace text-warning">{{ $docNum ? substr($docNum, 0, 4) . '••••' . substr($docNum, -4) : '—' }}</div>
                </div>

                <div class="spec-group mb-4">
                    <div class="spec-label mb-2">Uploaded Verification Artifacts</div>
                    <div class="doc-mini-card">
                        <span class="text-white small"><i class="fas fa-file-image text-indigo me-2"></i> ID Document Front</span>
                        <span class="badge {{ $vendorProfile->vendorKyc->nid_front_path ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-muted' }}">
                            {{ $vendorProfile->vendorKyc->nid_front_path ? 'Uploaded' : 'Missing' }}
                        </span>
                    </div>
                    <div class="doc-mini-card">
                        <span class="text-white small"><i class="fas fa-file-image text-indigo me-2"></i> ID Document Back</span>
                        <span class="badge {{ $vendorProfile->vendorKyc->nid_back_path ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-muted' }}">
                            {{ $vendorProfile->vendorKyc->nid_back_path ? 'Uploaded' : 'Missing' }}
                        </span>
                    </div>
                    <div class="doc-mini-card">
                        <span class="text-white small"><i class="fas fa-user-circle text-indigo me-2"></i> Liveness Selfie</span>
                        <span class="badge {{ $vendorProfile->vendorKyc->selfie_path ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-muted' }}">
                            {{ $vendorProfile->vendorKyc->selfie_path ? 'Uploaded' : 'Missing' }}
                        </span>
                    </div>
                    <div class="doc-mini-card">
                        <span class="text-white small"><i class="fas fa-file-invoice text-indigo me-2"></i> Utility Bill / Proof of Address</span>
                        <span class="badge {{ $vendorProfile->vendorKyc->utility_bill_path ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-muted' }}">
                            {{ $vendorProfile->vendorKyc->utility_bill_path ? 'Uploaded' : 'Missing' }}
                        </span>
                    </div>
                    <div class="doc-mini-card">
                        <span class="text-white small"><i class="fas fa-university text-indigo me-2"></i> Bank Statement / Void Check</span>
                        <span class="badge {{ $vendorProfile->vendorKyc->bank_statement_path ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-muted' }}">
                            {{ $vendorProfile->vendorKyc->bank_statement_path ? 'Uploaded' : 'Missing' }}
                        </span>
                    </div>
                </div>

                {{-- Bank Account Payout Info --}}
                <div class="p-3 rounded-3 border" style="background: var(--ad-hover-bg); border-color: var(--ad-border) !important;">
                    <div class="spec-label mb-2"><i class="fas fa-landmark text-primary me-1"></i> Registered Payout Method</div>
                    @if($bankAccount)
                        <div class="fw-bold" style="color: var(--ad-text);">{{ $bankAccount->bank_name ?? 'Mobile Banking' }}</div>
                        <div class="small" style="color: var(--ad-text-muted);">Account: <span class="font-monospace" style="color: var(--ad-text);">{{ $bankAccount->account_number }}</span> ({{ $bankAccount->account_name }})</div>
                        @if($bankAccount->branch_name)
                            <div class="small" style="color: var(--ad-text-muted);">Branch: {{ $bankAccount->branch_name }} | Routing: {{ $bankAccount->routing_number ?? 'N/A' }}</div>
                        @endif
                    @else
                        <div class="small" style="color: var(--ad-text-muted);">No payout banking destination registered yet.</div>
                    @endif
                </div>

                @else
                <div class="text-center py-5">
                    <i class="fas fa-id-card text-muted fa-3x mb-3 opacity-50"></i>
                    <div class="text-white fw-bold">No KYC Dossier Submitted</div>
                    <div class="text-muted small">This vendor has not initiated their identity verification process.</div>
                </div>
                @endif
            </div>
        </div>

        {{-- GDPR / Consent Audit Trail --}}
        <div class="col-12">
            <div class="card bento-card p-4">
                <h5 class="fw-bold text-white mb-3 d-flex align-items-center gap-2">
                    <i class="fas fa-shield-check text-success"></i> Regulatory Consent & Legal Acknowledgements
                </h5>
                @if($consentLogs->count() > 0)
                <div class="table-responsive">
                    <table class="table neo-table align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Agreement Policy</th>
                                <th>Version</th>
                                <th>Client IP Address</th>
                                <th>User Agent & Platform</th>
                                <th>Timestamp</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach($consentLogs as $consent)
                            <tr>
                                <td class="text-white fw-bold"><i class="fas fa-file-contract text-indigo me-2"></i> {{ ucwords(str_replace('_', ' ', $consent->policy_type)) }}</td>
                                <td><span class="badge bg-secondary-subtle text-muted">v{{ $consent->policy_version ?? '1.0' }}</span></td>
                                <td class="font-monospace text-indigo">{{ $consent->ip_address }}</td>
                                <td class="text-muted small" style="max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                                    {{ $consent->user_agent }}
                                </td>
                                <td class="text-secondary small">{{ $consent->created_at->format('M d, Y H:i:s') }}</td>
                            </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
                @else
                <div class="text-muted small py-3">No explicit consent logs recorded for this account.</div>
                @endif
            </div>
        </div>
    </div>
    @endif

    {{-- ── TAB 2: PRODUCTS ── --}}
    @if($tab === 'products')
    <div class="card bento-card p-4">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h5 class="fw-bold text-white mb-0"><i class="fas fa-box text-indigo me-2"></i>Digital Products Catalog</h5>
            <span class="badge bg-indigo-subtle text-indigo">{{ $products->total() }} Total Products</span>
        </div>
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Delivery Type</th>
                        <th>Price</th>
                        <th>Sales</th>
                        <th>Status</th>
                        <th class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($products as $product)
                    <tr>
                        <td>
                            <div class="fw-bold text-white">{{ $product->title }}</div>
                            <div class="text-muted small font-monospace">SKU: #{{ $product->id }}</div>
                        </td>
                        <td>{{ $product->category?->name ?? 'Uncategorized' }}</td>
                        <td>
                            @switch($product->delivery_type)
                                @case('license_key')
                                    <span class="badge bg-primary-subtle text-primary"><i class="fas fa-key me-1"></i> License Key</span>
                                    @break
                                @case('downloadable_file')
                                    <span class="badge bg-info-subtle text-info"><i class="fas fa-cloud-download me-1"></i> File</span>
                                    @break
                                @case('account')
                                    <span class="badge bg-purple-subtle text-purple"><i class="fas fa-user-lock me-1"></i> Account</span>
                                    @break
                                @case('subscription')
                                    <span class="badge bg-success-subtle text-success"><i class="fas fa-repeat me-1"></i> Subscription</span>
                                    @break
                                @default
                                    <span class="badge bg-secondary-subtle text-muted">{{ ucfirst($product->delivery_type ?? 'digital') }}</span>
                            @endswitch
                        </td>
                        <td class="text-success fw-bold">${{ number_format($product->price, 2) }}</td>
                        <td class="text-white fw-bold">{{ $product->total_sales ?? 0 }}</td>
                        <td>
                            @switch($product->status)
                                @case('approved')
                                    <span class="badge bg-success-subtle text-success">Approved</span>
                                    @break
                                @case('pending_review')
                                    <span class="badge bg-warning-subtle text-warning">Pending Review</span>
                                    @break
                                @case('rejected')
                                    <span class="badge bg-danger-subtle text-danger">Rejected</span>
                                    @break
                                @default
                                    <span class="badge bg-secondary-subtle text-muted">{{ ucfirst($product->status) }}</span>
                            @endswitch
                        </td>
                        <td class="text-end">
                            <a href="{{ route('admin.products.show', $product->id) }}" class="btn btn-sm btn-outline-secondary">
                                Inspect
                            </a>
                        </td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="7" class="text-center py-5 text-muted">No products found in this vendor's catalog.</td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        @if($products->hasPages())
        <div class="mt-4 pt-3 border-top border-secondary-subtle">
            {{ $products->links() }}
        </div>
        @endif
    </div>
    @endif

    {{-- ── TAB 3: ORDERS ── --}}
    @if($tab === 'orders')
    <div class="card bento-card p-4">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h5 class="fw-bold text-white mb-0"><i class="fas fa-shopping-cart text-indigo me-2"></i>Sales & Order Items</h5>
            <span class="badge bg-indigo-subtle text-indigo">{{ $orders->total() }} Total Order Items</span>
        </div>
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Product Item</th>
                        <th>Buyer</th>
                        <th>Subtotal</th>
                        <th>Payment Status</th>
                        <th>Fulfillment</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($orders as $item)
                    <tr>
                        <td>
                            <a href="{{ route('admin.orders.show', $item->order_id) }}" class="text-indigo font-monospace fw-bold text-decoration-none">
                                #{{ $item->order?->order_number ?? $item->order_id }}
                            </a>
                        </td>
                        <td class="text-white fw-bold">{{ Str::limit($item->product?->title ?? 'Item #' . $item->product_id, 35) }}</td>
                        <td>{{ $item->order?->customer?->name ?? ($item->order?->guest_email ?? 'Guest') }}</td>
                        <td class="text-success fw-bold">${{ number_format($item->subtotal, 2) }}</td>
                        <td>
                            @if($item->order?->status === 'paid')
                                <span class="badge bg-success-subtle text-success">Paid</span>
                            @else
                                <span class="badge bg-warning-subtle text-warning">{{ ucfirst($item->order?->status ?? 'pending') }}</span>
                            @endif
                        </td>
                        <td>
                            <span class="badge bg-secondary-subtle text-muted">{{ ucfirst($item->status ?? 'delivered') }}</span>
                        </td>
                        <td class="text-secondary small">{{ $item->created_at->format('M d, Y H:i') }}</td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="7" class="text-center py-5 text-muted">No sales orders found for this vendor.</td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        @if($orders->hasPages())
        <div class="mt-4 pt-3 border-top border-secondary-subtle">
            {{ $orders->links() }}
        </div>
        @endif
    </div>
    @endif

    {{-- ── TAB 4: WALLET & FINANCIAL LEDGER ── --}}
    @if($tab === 'wallet')
    <div class="row g-4 mb-4">
        @php $wallet = $vendorProfile->wallet; @endphp
        <div class="col-md-3">
            <div class="card bento-card p-4 text-center">
                <div class="text-muted small fw-bold text-uppercase mb-2">Lifetime Earned</div>
                <div class="fs-3 fw-bold text-white">${{ number_format($wallet?->total_earned ?? 0, 2) }}</div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card bento-card p-4 text-center" style="border-color: rgba(52,211,153,0.3); background: rgba(52,211,153,0.02);">
                <div class="text-muted small fw-bold text-uppercase mb-2">Available Balance</div>
                <div class="fs-3 fw-bold text-success">${{ number_format($wallet?->available_balance ?? 0, 2) }}</div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card bento-card p-4 text-center">
                <div class="text-muted small fw-bold text-uppercase mb-2">Platform Take (Fees)</div>
                <div class="fs-3 fw-bold text-danger">${{ number_format($wallet?->total_commission ?? 0, 2) }}</div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card bento-card p-4 text-center">
                <div class="text-muted small fw-bold text-uppercase mb-2">Disbursed Withdrawals</div>
                <div class="fs-3 fw-bold text-secondary">${{ number_format($wallet?->total_withdrawn ?? 0, 2) }}</div>
            </div>
        </div>
    </div>

    <div class="card bento-card p-4">
        <h5 class="fw-bold text-white mb-4"><i class="fas fa-list-alt text-indigo me-2"></i>Wallet Transaction Ledger</h5>
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Txn Ref</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Notes / Description</th>
                        <th>Date & Time</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($walletTransactions as $txn)
                    <tr>
                        <td class="font-monospace text-muted">#{{ $txn->id }}</td>
                        <td>
                            @switch($txn->type)
                                @case('sale')
                                    <span class="badge bg-success-subtle text-success"><i class="fas fa-arrow-down me-1"></i> Sale Credit</span>
                                    @break
                                @case('withdrawal')
                                    <span class="badge bg-danger-subtle text-danger"><i class="fas fa-arrow-up me-1"></i> Payout Debit</span>
                                    @break
                                @case('refund')
                                    <span class="badge bg-warning-subtle text-warning"><i class="fas fa-undo me-1"></i> Customer Refund</span>
                                    @break
                                @default
                                    <span class="badge bg-secondary-subtle text-muted">{{ ucfirst($txn->type) }}</span>
                            @endswitch
                        </td>
                        <td class="fw-bold {{ in_array($txn->type, ['withdrawal', 'refund']) ? 'text-danger' : 'text-success' }}">
                            {{ in_array($txn->type, ['withdrawal', 'refund']) ? '-' : '+' }}${{ number_format($txn->amount, 2) }}
                        </td>
                        <td class="text-secondary small">{{ $txn->notes ?? 'Ledger transaction' }}</td>
                        <td class="text-muted small">{{ $txn->created_at->format('M d, Y H:i:s') }}</td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="5" class="text-center py-5 text-muted">No wallet transactions logged.</td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        @if($walletTransactions->hasPages())
        <div class="mt-4 pt-3 border-top border-secondary-subtle">
            {{ $walletTransactions->links() }}
        </div>
        @endif
    </div>
    @endif

    {{-- ── TAB 5: SUPPORT TICKETS ── --}}
    @if($tab === 'tickets')
    <div class="card bento-card p-4">
        <h5 class="fw-bold text-white mb-4"><i class="fas fa-headset text-indigo me-2"></i>Support Tickets & Buyer Disputes</h5>
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Ticket ID</th>
                        <th>Subject</th>
                        <th>Buyer</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th class="text-end">Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($tickets as $ticket)
                    <tr>
                        <td class="font-monospace text-muted">#{{ $ticket->id }}</td>
                        <td class="text-white fw-bold">{{ $ticket->subject }}</td>
                        <td>{{ $ticket->customer?->name ?? 'Guest Buyer' }}</td>
                        <td>
                            @if($ticket->priority === 'urgent')
                                <span class="badge bg-danger text-white">Urgent</span>
                            @else
                                <span class="badge bg-secondary-subtle text-muted">{{ ucfirst($ticket->priority ?? 'normal') }}</span>
                            @endif
                        </td>
                        <td>
                            @switch($ticket->status)
                                @case('open')
                                    <span class="badge bg-warning-subtle text-warning">Open</span>
                                    @break
                                @case('resolved')
                                    <span class="badge bg-success-subtle text-success">Resolved</span>
                                    @break
                                @case('closed')
                                    <span class="badge bg-secondary-subtle text-muted">Closed</span>
                                    @break
                                @default
                                    <span class="badge bg-info-subtle text-info">{{ ucfirst($ticket->status) }}</span>
                            @endswitch
                        </td>
                        <td class="text-secondary small">{{ $ticket->created_at->format('M d, Y') }}</td>
                        <td class="text-end">
                            <a href="{{ route('admin.tickets.show', $ticket->id) }}" class="btn btn-sm btn-outline-primary">
                                View / Mediate
                            </a>
                        </td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="7" class="text-center py-5 text-muted">No support tickets found for this vendor.</td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        @if($tickets->hasPages())
        <div class="mt-4 pt-3 border-top border-secondary-subtle">
            {{ $tickets->links() }}
        </div>
        @endif
    </div>
    @endif

    {{-- ── TAB 6: SETTINGS & CONTROLS ── --}}
    @if($tab === 'settings')
    <div class="row g-4">
        <div class="col-lg-6">
            <div class="card bento-card p-4 h-100">
                <h5 class="fw-bold mb-3" style="color: var(--ad-text);"><i class="fas fa-percent text-indigo me-2"></i>Commission Rate Override</h5>
                <p class="small mb-4" style="color: var(--ad-text-muted);">Assign a custom platform take rate specifically for {{ $vendorProfile->brand_name }}. Leave blank or enter 10 to use platform standard rate.</p>
                <form method="POST" action="{{ route('admin.vendors.commission', $vendorProfile->id) }}">
                    @csrf
                    <div class="mb-3">
                        <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Commission Percentage</label>
                        <div class="input-group">
                            <input type="number" step="0.01" min="0" max="100" name="commission_rate" value="{{ $vendorProfile->commission_rate }}" class="form-control" required>
                            <span class="input-group-text" style="background: var(--ad-bg-card); border-color: var(--ad-border); color: var(--ad-text-muted);">%</span>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary fw-bold">
                        <i class="fas fa-save me-1"></i> Save Custom Commission
                    </button>
                </form>
            </div>
        </div>

        <div class="col-lg-6">
            <div class="card bento-card p-4 h-100" style="border-color: {{ $vendor->suspended_at ? 'rgba(239,68,68,0.4)' : 'var(--ad-border)' }};">
                <h5 class="fw-bold {{ $vendor->suspended_at ? 'text-danger' : '' }} mb-3" style="{{ !$vendor->suspended_at ? 'color: var(--ad-text);' : '' }}">
                    <i class="fas fa-ban me-2"></i>Account Status & Suspension Control
                </h5>
                @if($vendor->suspended_at)
                    <div class="alert alert-danger bg-danger-subtle border-0 text-danger small mb-4">
                        <div class="fw-bold mb-1"><i class="fas fa-exclamation-triangle me-1"></i> Suspended on {{ $vendor->suspended_at->format('M d, Y H:i') }}</div>
                        <div>Reason: {{ $vendor->suspended_reason }}</div>
                    </div>
                    <form method="POST" action="{{ route('admin.vendors.reinstate', $vendorProfile->id) }}" onsubmit="return confirm('Reinstate vendor and unfreeze catalog?')">
                        @csrf
                        <button type="submit" class="btn btn-success fw-bold w-100">
                            <i class="fas fa-undo me-1"></i> Reinstate Vendor Store
                        </button>
                    </form>
                @else
                    <p class="small mb-4" style="color: var(--ad-text-muted);">Suspending this store will immediately revoke all user sessions, de-list products from search/catalog, and freeze pending withdrawal payouts.</p>
                    <button type="button" class="btn btn-danger fw-bold w-100" data-bs-toggle="modal" data-bs-target="#suspendModal">
                        <i class="fas fa-ban me-1"></i> Suspend Store
                    </button>
                @endif
            </div>
        </div>
    </div>
    @endif

    {{-- ── TAB 7: SECURITY AUDIT TRAIL ── --}}
    @if($tab === 'activity')
    <div class="card bento-card p-4">
        <h5 class="fw-bold mb-4" style="color: var(--ad-text);"><i class="fas fa-shield-alt text-indigo me-2"></i>Vendor Activity & Security Audit Logs</h5>
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Timestamp</th>
                        <th>Action Performed</th>
                        <th>Target Model</th>
                        <th>Record ID</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($activityLogs as $log)
                    <tr>
                        <td class="small font-monospace" style="color: var(--ad-text-muted);">{{ $log->created_at->format('M d, Y H:i:s') }}</td>
                        <td><span class="badge bg-indigo-subtle text-indigo font-monospace">{{ $log->action }}</span></td>
                        <td class="font-monospace small" style="color: var(--ad-text-muted);">{{ class_basename($log->model_type) }}</td>
                        <td class="font-monospace small" style="color: var(--ad-text-muted);">#{{ $log->model_id }}</td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="4" class="text-center py-5" style="color: var(--ad-text-muted);">No security audit logs recorded.</td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        @if($activityLogs->hasPages())
        <div class="mt-4 pt-3 border-top" style="border-color: var(--ad-border) !important;">
            {{ $activityLogs->links() }}
        </div>
        @endif
    </div>
    @endif
</div>

{{-- Suspend Modal --}}
<div class="modal fade" id="suspendModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content admin-modal-box" style="border-color: rgba(239,68,68,0.3);">
            <div class="modal-header">
                <h5 class="modal-title fw-bold text-danger"><i class="fas fa-ban me-2"></i>Suspend Vendor Merchant</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form method="POST" action="{{ route('admin.vendors.suspend', $vendorProfile->id) }}">
                @csrf
                <div class="modal-body">
                    <p class="small" style="color: var(--ad-text-muted);">All active sessions for <strong style="color: var(--ad-text);">{{ $vendorProfile->brand_name }}</strong> will be terminated immediately.</p>
                    <div class="mb-3">
                        <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Reason for Suspension <span class="text-danger">*</span></label>
                        <textarea name="reason" class="form-control" rows="3" required placeholder="Provide clear compliance violation reason..."></textarea>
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
