@extends('layouts.admin')
@section('page_title', 'Vendor Ticket #' . $ticket->id)

@push('styles')
<style>
    .bento-card {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 20px;
        box-shadow: var(--ad-card-shadow, 0 4px 20px rgba(0,0,0,0.08));
    }
</style>
@endpush

@section('admin_content')
<div class="container-fluid px-0">
    
    <div class="card bento-card p-4 mb-4">
        <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div>
                <a href="{{ route('admin.vendor_tickets.index') }}" class="text-decoration-none small fw-bold mb-2 d-inline-block" style="color:var(--ad-accent);">
                    &larr; Back to Vendor Support Tickets
                </a>
                <h4 class="fw-bold mb-1 d-flex align-items-center gap-2" style="color:var(--ad-text);">
                    Vendor Ticket #{{ $ticket->id }} &bull; {{ $ticket->subject }}
                    <span class="badge bg-{{ $ticket->status === 'open' ? 'warning text-dark' : ($ticket->status === 'in_progress' ? 'info text-white' : 'success') }} px-3 py-1 fs-6">
                        {{ ucfirst(str_replace('_', ' ', $ticket->status)) }}
                    </span>
                </h4>
                <div class="small" style="color:var(--ad-text-muted);">
                    Vendor: <strong style="color:var(--ad-text);">{{ $ticket->vendor->name ?? 'Vendor' }}</strong> ({{ $ticket->vendor->vendorProfile->brand_name ?? $ticket->vendor->email }}) &bull;
                    Category: <strong>{{ ucfirst(str_replace('_', ' ', $ticket->category ?? 'General')) }}</strong> &bull;
                    Fee Collected: <strong class="text-success">+$2.00</strong> &bull;
                    Opened {{ $ticket->created_at->format('d M Y, h:i A') }}
                </div>
            </div>
        </div>
    </div>

    <div class="card bento-card p-4 mb-4">
        <h5 class="fw-bold mb-4" style="color:var(--ad-text);">Conversation Thread</h5>
        
        <div>
            @foreach($ticket->replies as $reply)
                <div class="p-3 mb-3 rounded-4 {{ $reply->is_staff ? 'ms-md-4 border-start border-4 border-primary' : 'me-md-4 border' }}"
                     style="background: {{ $reply->is_staff ? 'rgba(99,102,241,0.1)' : 'var(--ad-hover-bg)' }}; border-color: var(--ad-border) !important; color: var(--ad-text);">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <strong style="color:var(--ad-text);">
                            <i class="fas {{ $reply->is_staff ? 'fa-headset text-primary me-1' : 'fa-store me-1' }}"></i>
                            {{ $reply->user->name ?? ($reply->is_staff ? 'Super Admin' : 'Vendor') }}
                            @if($reply->is_staff)
                                <span class="badge bg-primary text-white ms-1">Staff</span>
                            @endif
                            @if($reply->is_internal)
                                <span class="badge bg-danger text-white ms-1">Internal Note</span>
                            @endif
                        </strong>
                        <span class="small" style="color:var(--ad-text-muted);">{{ $reply->created_at->diffForHumans() }}</span>
                    </div>
                    <div class="mb-2" style="white-space: pre-wrap; color:var(--ad-text);">{!! e($reply->body) !!}</div>

                    @if($reply->attachment_path)
                        <div class="mt-2 pt-2" style="border-top: 1px solid var(--ad-border);">
                            <a href="{{ Storage::url($reply->attachment_path) }}" target="_blank" class="btn btn-sm btn-outline-secondary rounded-3">
                                <i class="fas fa-paperclip me-1"></i> View Attachment
                            </a>
                        </div>
                    @endif
                </div>
            @endforeach

            <form method="POST" action="{{ route('admin.vendor_tickets.reply', $ticket->id) }}" enctype="multipart/form-data" class="mt-4 pt-3" style="border-top: 1px solid var(--ad-border);">
                @csrf
                <div class="mb-3">
                    <label class="form-label fw-bold small text-uppercase" style="color:var(--ad-text-muted);">Post Admin Response</label>
                    <textarea name="body" class="form-control rounded-3" style="background:var(--ad-input-bg); border-color:var(--ad-border); color:var(--ad-text);" rows="4" placeholder="Type response..." required minlength="2"></textarea>
                </div>

                <div class="row g-3 mb-3">
                    <div class="col-md-6">
                        <label class="form-label fw-bold small text-uppercase" style="color:var(--ad-text-muted);">Update Ticket Status</label>
                        <select name="status" class="form-select rounded-3" style="background:var(--ad-input-bg); border-color:var(--ad-border); color:var(--ad-text);">
                            <option value="in_progress" {{ $ticket->status === 'in_progress' ? 'selected' : '' }}>In Progress</option>
                            <option value="resolved" {{ $ticket->status === 'resolved' ? 'selected' : '' }}>Resolved</option>
                            <option value="closed" {{ $ticket->status === 'closed' ? 'selected' : '' }}>Closed</option>
                        </select>
                    </div>

                    <div class="col-md-6">
                        <label class="form-label fw-bold small text-uppercase" style="color:var(--ad-text-muted);">Attachment (Optional)</label>
                        <input type="file" name="attachment" class="form-control rounded-3" style="background:var(--ad-input-bg); border-color:var(--ad-border); color:var(--ad-text);" accept=".jpg,.jpeg,.png,.webp,.pdf,.zip">
                    </div>
                </div>

                <div class="form-check mb-3">
                    <input class="form-check-input" type="checkbox" name="is_internal" value="1" id="internalCheck">
                    <label class="form-check-label fw-bold text-warning small" for="internalCheck">
                        Internal Note Only (Hidden from Vendor)
                    </label>
                </div>

                <button type="submit" class="btn btn-primary fw-bold rounded-3 px-4 py-2">
                    Send Reply &rarr;
                </button>
            </form>

        </div>
    </div>
</div>
@endsection
