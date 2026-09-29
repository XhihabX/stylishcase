@extends('layouts.admin')
@section('page_title', $customer->name . ' - 360 Customer Profile')

@push('styles')
<style>
    .customer-banner {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        box-shadow: var(--ad-card-shadow, 0 4px 20px rgba(0,0,0,0.08));
        border-radius: 20px;
        padding: 28px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }
    .customer-avatar {
        width: 64px; height: 64px; border-radius: 16px; flex-shrink: 0;
        background: linear-gradient(135deg, #6366F1, #8B5CF6);
        border: 2px solid rgba(255,255,255,0.1);
        display: flex; align-items: center; justify-content: center;
        color: #fff; font-size: 24px; font-weight: 800;
        box-shadow: 0 10px 25px -5px rgba(99,102,241,0.4);
    }

    .neo-tabs {
        display: flex; gap: 8px; margin-bottom: 24px; flex-wrap: wrap;
        border-bottom: 1px solid var(--ad-border); padding-bottom: 12px;
    }
    .neo-tab {
        padding: 10px 18px; font-size: 13px; font-weight: 700; color: var(--ad-text-muted); border-radius: 12px; text-decoration: none;
        transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px; border: 1px solid transparent;
    }
    .neo-tab:hover { color: var(--ad-text); background: var(--ad-hover-bg); }
    .neo-tab.active {
        color: var(--ad-accent); background: rgba(99,102,241,0.12); border-color: rgba(99,102,241,0.3);
        box-shadow: inset 0 1px 0 rgba(99,102,241,0.1);
    }

    .bento-card {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 18px;
        color: var(--ad-text);
        box-shadow: var(--ad-card-shadow, 0 4px 16px rgba(0,0,0,0.06));
    }

    .stat-box-inner {
        background: var(--ad-hover-bg);
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        padding: 16px;
    }

    .neo-table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--ad-text-muted); padding: 14px 16px; font-weight: 700; border-bottom: 1px solid var(--ad-border); }
    .neo-table td { padding: 14px 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }

    .spec-group { margin-bottom: 18px; }
    .spec-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 4px; }
    .spec-value { font-size: 14px; font-weight: 600; color: var(--ad-text); word-break: break-all; }
</style>
@endpush

@section('admin_content')
<div class="container-fluid px-0">
    {{-- Customer Hero Banner --}}
    <div class="customer-banner">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-4">
            <div class="d-flex align-items-center gap-4">
                <div class="customer-avatar">
                    {{ strtoupper(substr($customer->name, 0, 1)) }}
                </div>
                <div>
                    <div class="d-flex align-items-center gap-3 flex-wrap">
                        <h1 class="h3 fw-bold mb-0" style="color:var(--ad-text);">{{ $customer->name }}</h1>
                        @if($customer->suspended_at)
                            <span class="badge bg-danger text-uppercase px-2 py-1">
                                <i class="fas fa-ban me-1"></i> Account Suspended
                            </span>
                        @else
                            <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
                                <i class="fas fa-check-circle me-1"></i> Active Customer
                            </span>
                        @endif
                    </div>
                    <div class="text-muted small mt-1 d-flex align-items-center gap-3 flex-wrap">
                        <span><i class="fas fa-envelope me-1 text-secondary"></i> {{ $customer->email }}</span>
                        <span>&bull;</span>
                        <span><i class="fas fa-calendar me-1 text-secondary"></i> Member Since {{ $customer->created_at->format('M d, Y') }}</span>
                    </div>
                </div>
            </div>
            <div class="d-flex align-items-center gap-2">
                <form method="POST" action="{{ route('admin.customers.magic-link', $customer->id) }}" class="d-inline">
                    @csrf
                    <button type="submit" class="btn btn-outline-primary fw-bold d-flex align-items-center gap-2">
                        <i class="fas fa-paper-plane"></i> Send Magic Link
                    </button>
                </form>
                <a href="{{ route('admin.customers.index') }}" class="btn btn-outline-secondary d-flex align-items-center gap-2">
                    <i class="fas fa-arrow-left"></i> Customers Directory
                </a>
            </div>
        </div>
    </div>

    {{-- Tabs --}}
    <div class="neo-tabs">
        <a href="?tab=profile"   class="neo-tab {{ $tab === 'profile'   ? 'active' : '' }}"><i class="fas fa-user"></i> 360° Profile</a>
        <a href="?tab=orders"    class="neo-tab {{ $tab === 'orders'    ? 'active' : '' }}"><i class="fas fa-shopping-bag"></i> Purchases ({{ $orders->total() }})</a>
        <a href="?tab=downloads" class="neo-tab {{ $tab === 'downloads' ? 'active' : '' }}"><i class="fas fa-download"></i> Downloads ({{ $deliveries->total() }})</a>
        <a href="?tab=refunds"   class="neo-tab {{ $tab === 'refunds'   ? 'active' : '' }}"><i class="fas fa-undo"></i> Refunds ({{ $refunds->total() }})</a>
        <a href="?tab=tickets"   class="neo-tab {{ $tab === 'tickets'   ? 'active' : '' }}"><i class="fas fa-headset"></i> Support Tickets ({{ $tickets->total() }})</a>
        <a href="?tab=consent"   class="neo-tab {{ $tab === 'consent'   ? 'active' : '' }}"><i class="fas fa-shield-check"></i> Privacy & Consent ({{ $consentLogs->count() }})</a>
        <a href="?tab=security"  class="neo-tab {{ $tab === 'security'  ? 'active' : '' }}"><i class="fas fa-shield-alt"></i> Security & Access</a>
    </div>

    {{-- ── TAB 1: PROFILE ── --}}
    @if($tab === 'profile')
    <div class="row g-4">
        <div class="col-lg-6">
            <div class="card bento-card p-4 h-100">
                <h5 class="fw-bold text-white mb-4 d-flex align-items-center gap-2">
                    <i class="fas fa-id-card text-indigo"></i> Customer Identity & Sign-in
                </h5>
                <div class="spec-group">
                    <div class="spec-label">Full Name</div>
                    <div class="spec-value text-white">{{ $customer->name }}</div>
                </div>
                <div class="spec-group">
                    <div class="spec-label">Email Address</div>
                    <div class="spec-value text-white">{{ $customer->email }}</div>
                </div>
                <div class="row g-3">
                    <div class="col-6">
                        <div class="spec-group">
                            <div class="spec-label">Customer ID</div>
                            <div class="spec-value font-monospace text-muted">#{{ $customer->id }}</div>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="spec-group">
                            <div class="spec-label">Registered On</div>
                            <div class="spec-value text-secondary">{{ $customer->created_at->format('M d, Y') }}</div>
                        </div>
                    </div>
                </div>
                <div class="row g-3">
                    <div class="col-6">
                        <div class="spec-group">
                            <div class="spec-label">Last Login</div>
                            <div class="spec-value text-secondary">{{ $customer->last_login_at ? $customer->last_login_at->diffForHumans() : 'Never' }}</div>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="spec-group">
                            <div class="spec-label">Last IP Address</div>
                            <div class="spec-value font-monospace text-indigo">{{ $customer->last_login_ip ?? '—' }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="col-lg-6">
            <div class="card bento-card p-4 h-100">
                <h5 class="fw-bold text-white mb-4 d-flex align-items-center gap-2">
                    <i class="fas fa-chart-line text-success"></i> Lifetime Financial & Activity Metrics
                </h5>
                <div class="spec-group mb-4">
                    <div class="spec-label">Lifetime Platform Spend</div>
                    <div class="display-6 fw-bold text-success">${{ number_format($totalSpent, 2) }}</div>
                </div>
                <div class="row g-3">
                    <div class="col-6">
                        <div class="stat-box-inner">
                            <div class="text-muted small fw-bold text-uppercase">Total Orders</div>
                            <div class="fs-4 fw-bold mt-1" style="color:var(--ad-text);">{{ $orders->total() }}</div>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="stat-box-inner">
                            <div class="text-muted small fw-bold text-uppercase">Digital Deliveries</div>
                            <div class="fs-4 fw-bold text-info mt-1">{{ $deliveries->total() }}</div>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="stat-box-inner">
                            <div class="text-muted small fw-bold text-uppercase">Refund Claims</div>
                            <div class="fs-4 fw-bold text-danger mt-1">{{ $refunds->total() }}</div>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="stat-box-inner">
                            <div class="text-muted small fw-bold text-uppercase">Support Tickets</div>
                            <div class="fs-4 fw-bold text-warning mt-1">{{ $tickets->total() }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    @endif

    {{-- ── TAB 2: PURCHASES ── --}}
    @if($tab === 'orders')
    <div class="card bento-card p-4">
        <h5 class="fw-bold text-white mb-4"><i class="fas fa-shopping-bag text-indigo me-2"></i>Customer Purchases ({{ $orders->total() }})</h5>
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Items Count</th>
                        <th>Amount</th>
                        <th>Payment Status</th>
                        <th>Date</th>
                        <th class="text-end">Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($orders as $order)
                    <tr>
                        <td><a href="{{ route('admin.orders.show', $order->id) }}" class="text-indigo font-monospace fw-bold text-decoration-none">#{{ $order->order_number }}</a></td>
                        <td>{{ $order->items->count() }} digital product(s)</td>
                        <td class="text-success fw-bold">${{ number_format($order->total_amount, 2) }}</td>
                        <td>
                            @if($order->status === 'paid')
                                <span class="badge bg-success-subtle text-success">Paid</span>
                            @else
                                <span class="badge bg-warning-subtle text-warning">{{ ucfirst($order->status) }}</span>
                            @endif
                        </td>
                        <td class="text-secondary small">{{ $order->created_at->format('M d, Y H:i') }}</td>
                        <td class="text-end">
                            <a href="{{ route('admin.orders.show', $order->id) }}" class="btn btn-sm btn-outline-secondary">Inspect</a>
                        </td>
                    </tr>
                    @empty
                    <tr><td colspan="6" class="text-center py-5 text-muted">No orders found for this customer.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        @if($orders->hasPages())
        <div class="mt-4 pt-3 border-top border-secondary-subtle">{{ $orders->links() }}</div>
        @endif
    </div>
    @endif

    {{-- ── TAB 3: DOWNLOADS ── --}}
    @if($tab === 'downloads')
    <div class="card bento-card p-4">
        <h5 class="fw-bold text-white mb-4"><i class="fas fa-download text-indigo me-2"></i>Digital Deliveries & Download History</h5>
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Fulfillment Type</th>
                        <th>Delivery Status</th>
                        <th>Downloads Used</th>
                        <th>Delivered At</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($deliveries as $d)
                    <tr>
                        <td class="text-white fw-bold">{{ $d->orderItem?->product?->title ?? 'Product Item' }}</td>
                        <td><span class="badge bg-secondary-subtle text-muted">{{ ucfirst(str_replace('_', ' ', $d->delivery_type)) }}</span></td>
                        <td>
                            @if($d->isDelivered())
                                <span class="badge bg-success-subtle text-success">Delivered</span>
                            @elseif($d->isFailed())
                                <span class="badge bg-danger-subtle text-danger">Failed</span>
                            @else
                                <span class="badge bg-warning-subtle text-warning">Pending</span>
                            @endif
                        </td>
                        <td>{{ $d->download_count ?? 0 }} / {{ $d->download_limit ?? 'Unlimited' }}</td>
                        <td class="text-secondary small">{{ $d->created_at->format('M d, Y H:i') }}</td>
                    </tr>
                    @empty
                    <tr><td colspan="5" class="text-center py-5 text-muted">No digital delivery records found.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        @if($deliveries->hasPages())
        <div class="mt-4 pt-3 border-top border-secondary-subtle">{{ $deliveries->links() }}</div>
        @endif
    </div>
    @endif

    {{-- ── TAB 4: REFUNDS ── --}}
    @if($tab === 'refunds')
    <div class="card bento-card p-4">
        <h5 class="fw-bold text-white mb-4"><i class="fas fa-undo text-danger me-2"></i>Refund Requests</h5>
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Order Ref</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date Requested</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($refunds as $ref)
                    <tr>
                        <td><a href="{{ route('admin.orders.show', $ref->order_id) }}" class="text-indigo font-monospace fw-bold text-decoration-none">#{{ $ref->order?->order_number ?? $ref->order_id }}</a></td>
                        <td class="text-danger fw-bold">${{ number_format($ref->amount, 2) }}</td>
                        <td>
                            @switch($ref->status)
                                @case('approved') <span class="badge bg-success-subtle text-success">Approved</span> @break
                                @case('pending') <span class="badge bg-warning-subtle text-warning">Pending Review</span> @break
                                @case('rejected') <span class="badge bg-danger-subtle text-danger">Rejected</span> @break
                            @endswitch
                        </td>
                        <td class="text-secondary small">{{ $ref->created_at->format('M d, Y H:i') }}</td>
                    </tr>
                    @empty
                    <tr><td colspan="4" class="text-center py-5 text-muted">No refund claims recorded.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
    @endif

    {{-- ── TAB 5: TICKETS ── --}}
    @if($tab === 'tickets')
    <div class="card bento-card p-4">
        <h5 class="fw-bold text-white mb-4"><i class="fas fa-headset text-indigo me-2"></i>Support Tickets & Disputes</h5>
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Ticket ID</th>
                        <th>Subject</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Replies</th>
                        <th>Date</th>
                        <th class="text-end">Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($tickets as $ticket)
                    <tr>
                        <td class="font-monospace text-muted">#{{ $ticket->id }}</td>
                        <td class="text-white fw-bold">{{ $ticket->subject }}</td>
                        <td>
                            @switch($ticket->status)
                                @case('open') <span class="badge bg-warning-subtle text-warning">Open</span> @break
                                @case('resolved') <span class="badge bg-success-subtle text-success">Resolved</span> @break
                                @case('closed') <span class="badge bg-secondary-subtle text-muted">Closed</span> @break
                                @default <span class="badge bg-info-subtle text-info">{{ ucfirst($ticket->status) }}</span>
                            @endswitch
                        </td>
                        <td><span class="badge bg-secondary-subtle text-muted">{{ ucfirst($ticket->priority ?? 'normal') }}</span></td>
                        <td>{{ $ticket->replies->count() }} messages</td>
                        <td class="text-secondary small">{{ $ticket->created_at->format('M d, Y') }}</td>
                        <td class="text-end">
                            <a href="{{ route('admin.tickets.show', $ticket->id) }}" class="btn btn-sm btn-outline-primary">Inspect</a>
                        </td>
                    </tr>
                    @empty
                    <tr><td colspan="7" class="text-center py-5 text-muted">No support tickets submitted.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
    @endif

    {{-- ── TAB 6: PRIVACY & CONSENT AUDIT LOGS ── --}}
    @if($tab === 'consent')
    <div class="card bento-card p-4">
        <h5 class="fw-bold text-white mb-4"><i class="fas fa-shield-check text-success me-2"></i>Regulatory Consent & Privacy Audit Trail</h5>
        @if($consentLogs->count() > 0)
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Policy / Agreement</th>
                        <th>Version</th>
                        <th>Client IP</th>
                        <th>User Agent String</th>
                        <th>Timestamp</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($consentLogs as $consent)
                    <tr>
                        <td class="text-white fw-bold"><i class="fas fa-file-contract text-indigo me-2"></i> {{ ucwords(str_replace('_', ' ', $consent->consent_type ?? $consent->policy_type ?? 'Terms')) }}</td>
                        <td><span class="badge bg-secondary-subtle text-muted">v{{ $consent->version ?? $consent->policy_version ?? '1.0' }}</span></td>
                        <td class="font-monospace text-indigo">{{ $consent->ip_address }}</td>
                        <td class="text-muted small" style="max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                            {{ $consent->user_agent }}
                        </td>
                        <td class="text-secondary small">{{ ($consent->consented_at ?? $consent->created_at)->format('M d, Y H:i:s') }}</td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
        @else
        <div class="text-center py-5 text-muted">No legal consent logs recorded for this account.</div>
        @endif
    </div>
    @endif

    {{-- ── TAB 7: SECURITY & ACCESS ── --}}
    @if($tab === 'security')
    <div class="row g-4">
        <div class="col-lg-6">
            <div class="card bento-card p-4 h-100">
                <h5 class="fw-bold text-white mb-3"><i class="fas fa-paper-plane text-indigo me-2"></i>Dispatch Passwordless Magic Link</h5>
                <p class="text-muted small mb-4">Generate and email a single-use authentication token directly to {{ $customer->email }}. The token automatically expires in 15 minutes.</p>
                <form method="POST" action="{{ route('admin.customers.magic-link', $customer->id) }}">
                    @csrf
                    <button type="submit" class="btn btn-primary fw-bold">
                        <i class="fas fa-paper-plane me-1"></i> Send Magic Link Email
                    </button>
                </form>
            </div>
        </div>

        <div class="col-lg-6">
            <div class="card bento-card p-4 h-100" style="border-color: {{ $customer->suspended_at ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.06)' }};">
                <h5 class="fw-bold {{ $customer->suspended_at ? 'text-danger' : 'text-white' }} mb-3">
                    <i class="fas fa-ban me-2"></i>Account Status & Suspension Control
                </h5>
                @if($customer->suspended_at)
                    <div class="alert alert-danger bg-danger-subtle border-0 text-danger small mb-4">
                        <div class="fw-bold mb-1"><i class="fas fa-exclamation-triangle me-1"></i> Suspended on {{ $customer->suspended_at->format('M d, Y H:i') }}</div>
                        <div>Reason: {{ $customer->suspended_reason }}</div>
                    </div>
                    <form method="POST" action="{{ route('admin.customers.unsuspend', $customer->id) }}">
                        @csrf
                        <button type="submit" class="btn btn-success fw-bold w-100">
                            <i class="fas fa-undo me-1"></i> Reinstate Customer Account
                        </button>
                    </form>
                @else
                    <p class="text-muted small mb-4">Suspending this account will immediately revoke all user sessions and prevent new storefront purchases.</p>
                    <button type="button" class="btn btn-danger fw-bold w-100" data-bs-toggle="modal" data-bs-target="#suspendCustomerModal">
                        <i class="fas fa-ban me-1"></i> Suspend Account
                    </button>
                @endif
            </div>
        </div>
    </div>
    @endif
</div>

{{-- Customer Suspend Modal --}}
<div class="modal fade" id="suspendCustomerModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content admin-modal-box border border-danger">
            <div class="modal-header" style="border-bottom: 1px solid var(--ad-border);">
                <h5 class="modal-title fw-bold text-danger"><i class="fas fa-ban me-2"></i>Suspend Customer</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form method="POST" action="{{ route('admin.customers.suspend', $customer->id) }}">
                @csrf
                <div class="modal-body">
                    <p class="small" style="color:var(--ad-text-muted);">All active sessions for <strong style="color:var(--ad-text);">{{ $customer->name }}</strong> will be terminated immediately.</p>
                    <div class="mb-3">
                        <label class="form-label small fw-bold text-uppercase" style="color:var(--ad-text-muted);">Reason for Suspension <span class="text-danger">*</span></label>
                        <textarea name="reason" class="form-control" style="background:var(--ad-input-bg); border:1px solid var(--ad-border); color:var(--ad-text);" rows="3" required placeholder="Describe reason for suspension..."></textarea>
                    </div>
                </div>
                <div class="modal-footer" style="border-top: 1px solid var(--ad-border);">
                    <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-danger fw-bold">Confirm Immediate Suspension</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection
