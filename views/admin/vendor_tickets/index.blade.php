@extends('layouts.admin')
@section('page_title', 'Vendor Premium Support Tickets')

@push('styles')
<style>
    .bento-card {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 20px;
        box-shadow: var(--ad-card-shadow, 0 4px 20px rgba(0,0,0,0.08));
    }
    .neo-table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--ad-text-muted); padding: 14px 16px; font-weight: 700; border-bottom: 1px solid var(--ad-border); }
    .neo-table td { padding: 14px 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
</style>
@endpush

@section('admin_content')
<div class="container-fluid px-0">
    <div class="d-flex align-items-center justify-content-between mb-4">
        <div>
            <h1 class="h3 fw-bold mb-1 d-flex align-items-center gap-2" style="color:var(--ad-text);">
                <i class="fas fa-headset text-primary me-2"></i>Vendor Premium Support Tickets
            </h1>
            <p class="small mb-0" style="color:var(--ad-text-muted);">Manage $2.00 paid vendor support tickets and platform inquiries.</p>
        </div>
    </div>

    <div class="card bento-card p-4">
        <div class="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
            <h5 class="fw-bold mb-0" style="color:var(--ad-text);">All Vendor Tickets</h5>
            <form method="GET" action="{{ route('admin.vendor_tickets.index') }}" class="d-flex gap-2">
                <input type="text" name="search" class="form-control form-control-sm rounded-3" style="background:var(--ad-input-bg); border-color:var(--ad-border); color:var(--ad-text);" placeholder="Search subject or vendor..." value="{{ request('search') }}">
                <select name="status" class="form-select form-select-sm rounded-3" style="background:var(--ad-input-bg); border-color:var(--ad-border); color:var(--ad-text);" onchange="this.form.submit()">
                    <option value="">All Statuses</option>
                    <option value="open" {{ request('status') === 'open' ? 'selected' : '' }}>Open</option>
                    <option value="in_progress" {{ request('status') === 'in_progress' ? 'selected' : '' }}>In Progress</option>
                    <option value="resolved" {{ request('status') === 'resolved' ? 'selected' : '' }}>Resolved</option>
                    <option value="closed" {{ request('status') === 'closed' ? 'selected' : '' }}>Closed</option>
                </select>
            </form>
        </div>

        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Vendor</th>
                        <th>Subject</th>
                        <th>Category</th>
                        <th>Fee Paid</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th class="text-end">Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($tickets as $ticket)
                        <tr>
                            <td class="font-monospace fw-bold" style="color:var(--ad-accent);">#{{ $ticket->id }}</td>
                            <td>
                                <strong style="color:var(--ad-text);">{{ $ticket->vendor->name ?? 'Vendor' }}</strong><br>
                                <span class="small" style="color:var(--ad-text-muted);">{{ $ticket->vendor->vendorProfile->brand_name ?? $ticket->vendor->email }}</span>
                            </td>
                            <td class="fw-semibold" style="color:var(--ad-text);">{{ $ticket->subject }}</td>
                            <td>
                                <span class="badge" style="background:var(--ad-hover-bg); color:var(--ad-text-muted); border:1px solid var(--ad-border);">
                                    {{ ucfirst(str_replace('_', ' ', $ticket->category ?? 'General')) }}
                                </span>
                            </td>
                            <td class="fw-bold text-success">+$2.00</td>
                            <td>
                                <span class="badge bg-{{ $ticket->status === 'open' ? 'warning text-dark' : ($ticket->status === 'in_progress' ? 'info text-white' : 'success') }}">
                                    {{ ucfirst(str_replace('_', ' ', $ticket->status)) }}
                                </span>
                            </td>
                            <td class="small" style="color:var(--ad-text-muted);">{{ $ticket->created_at->diffForHumans() }}</td>
                            <td class="text-end">
                                <a href="{{ route('admin.vendor_tickets.show', $ticket->id) }}" class="btn btn-primary btn-sm rounded-3 fw-bold">
                                    View Thread &rarr;
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="8" class="text-center py-5" style="color:var(--ad-text-muted);">No vendor support tickets found.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($tickets->hasPages())
            <div class="pt-3 mt-3" style="border-top:1px solid var(--ad-border);">
                {{ $tickets->links() }}
            </div>
        @endif
    </div>
</div>
@endsection
