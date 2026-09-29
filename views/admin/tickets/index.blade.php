@extends('layouts.admin')
@section('page_title', 'Support Tickets & Dispute Mediation')

@push('styles')
<style>
    .filter-tabs {
        display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; border-bottom: 1px solid var(--ad-border);
        margin-bottom: 20px;
    }
    .filter-tab {
        padding: 8px 16px; border-radius: 10px; font-size: 12px; font-weight: 700; text-decoration: none;
        color: var(--ad-text-muted); background: transparent; transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px;
        border: 1px solid transparent; white-space: nowrap;
    }
    .filter-tab:hover { color: var(--ad-text); background: var(--ad-hover-bg); }
    .filter-tab.active {
        color: var(--ad-accent); background: rgba(99,102,241,0.12); border-color: rgba(99,102,241,0.3);
        box-shadow: inset 0 1px 0 rgba(99,102,241,0.1);
    }
    .filter-tab .badge-count {
        background: var(--ad-hover-bg); font-size: 10px; padding: 2px 7px; border-radius: 20px; color: var(--ad-text-muted);
    }
    .filter-tab.active .badge-count {
        background: #6366F1; color: #fff;
    }

    .bento-card {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 20px;
        box-shadow: var(--ad-card-shadow, 0 4px 20px rgba(0,0,0,0.08));
    }

    .neo-table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--ad-text-muted); padding: 14px 16px; font-weight: 700; border-bottom: 1px solid var(--ad-border); }
    .neo-table td { padding: 14px 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }

    .action-btn-circle {
        width: 32px; height: 32px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
        background: var(--ad-hover-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border);
        transition: all 0.2s ease; text-decoration: none; font-size: 12px;
    }
    .action-btn-circle:hover { background: var(--ad-border); color: var(--ad-text); }
</style>
@endpush

@section('admin_content')
<div class="container-fluid px-0">
    {{-- Header --}}
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
            <h1 class="h3 fw-bold mb-1 d-flex align-items-center gap-2" style="color:var(--ad-text);">
                <i class="fas fa-headset text-indigo"></i> Support & Dispute Mediation
            </h1>
            <p class="small mb-0" style="color:var(--ad-text-muted);">Oversee customer support requests, step in to mediate vendor disputes, and maintain platform trust.</p>
        </div>
        <div class="d-flex gap-2">
            <a href="{{ route('admin.tickets.index', ['tab' => 'disputed']) }}" class="btn btn-warning btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
                <i class="fas fa-shield-alt"></i> Mediated Disputes ({{ $counts['disputed'] }})
            </a>
        </div>
    </div>

    {{-- Main Bento Card --}}
    <div class="card bento-card p-4">
        {{-- Status Filter Tabs --}}
        <div class="filter-tabs">
            <a href="{{ route('admin.tickets.index', array_merge(request()->except('tab', 'page'), ['tab' => 'all'])) }}"
               class="filter-tab {{ $statusTab === 'all' ? 'active' : '' }}">
                <i class="fas fa-list"></i> All Tickets <span class="badge-count">{{ $counts['all'] }}</span>
            </a>
            <a href="{{ route('admin.tickets.index', array_merge(request()->except('tab', 'page'), ['tab' => 'open'])) }}"
               class="filter-tab {{ $statusTab === 'open' ? 'active' : '' }}">
                <i class="fas fa-envelope-open text-warning"></i> Open <span class="badge-count">{{ $counts['open'] }}</span>
            </a>
            <a href="{{ route('admin.tickets.index', array_merge(request()->except('tab', 'page'), ['tab' => 'in_progress'])) }}"
               class="filter-tab {{ $statusTab === 'in_progress' ? 'active' : '' }}">
                <i class="fas fa-spinner fa-spin text-info"></i> In Progress <span class="badge-count">{{ $counts['in_progress'] }}</span>
            </a>
            <a href="{{ route('admin.tickets.index', array_merge(request()->except('tab', 'page'), ['tab' => 'disputed'])) }}"
               class="filter-tab {{ $statusTab === 'disputed' ? 'active' : '' }}">
                <i class="fas fa-shield-halved text-warning"></i> Admin Mediation <span class="badge-count">{{ $counts['disputed'] }}</span>
            </a>
            <a href="{{ route('admin.tickets.index', array_merge(request()->except('tab', 'page'), ['tab' => 'resolved'])) }}"
               class="filter-tab {{ $statusTab === 'resolved' ? 'active' : '' }}">
                <i class="fas fa-check-circle text-success"></i> Resolved <span class="badge-count">{{ $counts['resolved'] }}</span>
            </a>
            <a href="{{ route('admin.tickets.index', array_merge(request()->except('tab', 'page'), ['tab' => 'closed'])) }}"
               class="filter-tab {{ $statusTab === 'closed' ? 'active' : '' }}">
                <i class="fas fa-lock text-muted"></i> Closed <span class="badge-count">{{ $counts['closed'] }}</span>
            </a>
        </div>

        {{-- Search Controls --}}
        <form method="GET" action="{{ route('admin.tickets.index') }}" class="row g-3 align-items-center mb-4">
            <input type="hidden" name="tab" value="{{ $statusTab }}">
            <div class="col-md-5">
                <div class="input-group">
                    <span class="input-group-text" style="background:var(--ad-input-bg); border-color:var(--ad-border); color:var(--ad-text-muted);"><i class="fas fa-search"></i></span>
                    <input type="text" name="search" value="{{ request('search') }}" class="form-control" style="background:var(--ad-input-bg); border-color:var(--ad-border); color:var(--ad-text);" placeholder="Search by subject, customer, or merchant...">
                </div>
            </div>
            <div class="col-md-3">
                <select name="priority" class="form-select" style="background:var(--ad-input-bg); border-color:var(--ad-border); color:var(--ad-text);">
                    <option value="">All Priorities</option>
                    @foreach(['urgent' => '🔴 Urgent', 'high' => '🟠 High', 'medium' => '🔵 Medium', 'low' => '⚪ Low'] as $val => $lbl)
                        <option value="{{ $val }}" {{ request('priority') === $val ? 'selected' : '' }}>{{ $lbl }}</option>
                    @endforeach
                </select>
            </div>
            <div class="col-auto">
                <button type="submit" class="btn btn-primary px-3 fw-bold">
                    <i class="fas fa-filter me-1"></i> Filter
                </button>
            </div>
            @if(request('search') || request('priority'))
            <div class="col-auto">
                <a href="{{ route('admin.tickets.index', ['tab' => $statusTab]) }}" class="btn btn-outline-secondary">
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
                        <th>Ticket ID & Subject</th>
                        <th>Buyer Customer</th>
                        <th>Vendor Merchant</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Replies</th>
                        <th>Updated</th>
                        <th class="text-end">Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($tickets as $ticket)
                    <tr>
                        <td>
                            <div>
                                <a href="{{ route('admin.tickets.show', $ticket->id) }}" class="fw-bold text-decoration-none hover-indigo" style="color:var(--ad-text);">
                                    {{ Str::limit($ticket->subject, 40) }}
                                </a>
                                @if($ticket->assigned_to)
                                    <span class="badge bg-warning text-dark font-monospace ms-1" style="font-size: 9px;">
                                        <i class="fas fa-shield-alt"></i> Mediate
                                    </span>
                                @endif
                            </div>
                            <div class="text-muted small font-monospace">#{{ $ticket->id }}</div>
                        </td>
                        <td>
                            <div class="fw-bold" style="color:var(--ad-text);">{{ $ticket->customer?->name ?? 'Guest' }}</div>
                            <div class="text-muted small">{{ $ticket->customer?->email }}</div>
                        </td>
                        <td>
                            <div class="text-secondary fw-bold">{{ $ticket->vendor?->vendorProfile?->brand_name ?? $ticket->vendor?->name ?? 'General Support' }}</div>
                        </td>
                        <td>
                            @switch($ticket->priority)
                                @case('urgent')
                                    <span class="badge bg-danger text-white">Urgent</span>
                                    @break
                                @case('high')
                                    <span class="badge bg-warning text-dark">High</span>
                                    @break
                                @case('medium')
                                    <span class="badge bg-primary-subtle text-primary">Medium</span>
                                    @break
                                @default
                                    <span class="badge bg-secondary-subtle text-muted">Low</span>
                            @endswitch
                        </td>
                        <td>
                            @switch($ticket->status)
                                @case('open')
                                    <span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill">Open</span>
                                    @break
                                @case('in_progress')
                                    <span class="badge bg-info-subtle text-info border border-info-subtle px-2 py-1 rounded-pill">In Progress</span>
                                    @break
                                @case('resolved')
                                    <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">Resolved</span>
                                    @break
                                @case('closed')
                                    <span class="badge bg-secondary-subtle text-muted rounded-pill">Closed</span>
                                    @break
                            @endswitch
                        </td>
                        <td>
                            <span class="badge bg-secondary-subtle text-muted">{{ $ticket->replies->count() }} msgs</span>
                        </td>
                        <td>
                            <div class="text-secondary small">{{ $ticket->updated_at->format('M d, Y') }}</div>
                            <div class="text-muted" style="font-size: 11px;">{{ $ticket->updated_at->diffForHumans() }}</div>
                        </td>
                        <td class="text-end">
                            <a href="{{ route('admin.tickets.show', $ticket->id) }}" class="action-btn-circle" title="View & Mediate">
                                <i class="fas fa-arrow-right"></i>
                            </a>
                        </td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="8" class="text-center py-5">
                            <div class="text-muted mb-2"><i class="fas fa-headset fa-3x opacity-50"></i></div>
                            <div class="fw-bold fs-6" style="color:var(--ad-text);">No support tickets found</div>
                            <div class="text-muted small">No tickets matching the current filter.</div>
                        </td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($tickets->hasPages())
        <div class="d-flex justify-content-between align-items-center mt-4 pt-3" style="border-top:1px solid var(--ad-border);">
            <div class="text-muted small">
                Showing {{ $tickets->firstItem() }} to {{ $tickets->lastItem() }} of {{ $tickets->total() }} tickets
            </div>
            <div>
                {{ $tickets->links() }}
            </div>
        </div>
        @endif
    </div>
</div>
@endsection
