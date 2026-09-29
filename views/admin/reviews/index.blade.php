@extends('layouts.admin')
@section('page_title', 'Review Moderation')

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
    .bento-header {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border);
    }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── FORM ELEMENTS ── */
    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input, .neo-select, .neo-textarea {
        width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 12px;
        padding: 10px 16px; color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif; transition: all 0.2s;
    }
    .neo-select option { background: var(--ad-bg-card); color: var(--ad-text); }
    .neo-input:focus, .neo-select:focus, .neo-textarea:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-input-bg); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
    
    /* ── BUTTONS ── */
    .neo-btn-primary { background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 13px; font-weight: 600; padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; }
    .neo-btn-outline:hover { background: var(--ad-hover-bg); color: var(--ad-text); }
    
    .neo-btn-danger { background: linear-gradient(135deg, #EF4444, #B91C1C); color: #fff; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(239,68,68,0.3); text-decoration: none; }
    .neo-btn-danger:hover { box-shadow: 0 6px 16px rgba(239,68,68,0.4); transform: translateY(-1px); color: #fff; }

    .neo-btn-sm { padding: 6px 12px; font-size: 11px; border-radius: 8px; }

    /* ── BADGES & STARS ── */
    .neo-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .neo-badge.green   { background: rgba(16,185,129,0.15); color: #34D399; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .neo-badge.amber   { background: rgba(245,158,11,0.15); color: #FBBF24; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }
    .neo-badge.red     { background: rgba(239,68,68,0.15); color: #F87171; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }
    
    .verified-badge { display:inline-flex; align-items:center; gap:5px; background:rgba(16,185,129,0.15); color:#34D399; font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px; padding:4px 10px; border-radius:12px; box-shadow:inset 0 0 0 1px rgba(16,185,129,0.3); }
    .star-row { display:flex; gap:2px; }
    .star-row i { font-size:12px; color:#FBBF24; }
    .star-row i.empty { color: var(--ad-border); }

    /* ── PAGINATION ── */
    .pagination { margin: 0; display: flex; gap: 4px; }
    .page-item .page-link { background: var(--ad-input-bg); border: 1px solid var(--ad-border); color: var(--ad-text-muted); border-radius: 8px; font-size: 13px; font-weight: 600; }
    .page-item.active .page-link { background: linear-gradient(135deg, #6366F1, #8B5CF6); border-color: transparent; color: #fff; }
    .page-item.disabled .page-link { opacity: 0.5; background: transparent; }
    .page-item .page-link:hover:not(.active) { background: var(--ad-hover-bg); color: var(--ad-text); }

    /* ── MODAL OVERRIDES ── */
    .modal-content { background: var(--ad-bg-card); color: var(--ad-text); border: 1px solid var(--ad-border); border-radius: 20px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); }
    .modal-header { border-bottom: 1px solid var(--ad-border); }
    .modal-footer { border-top: 1px solid var(--ad-border); }
    .btn-close { filter: invert(var(--ad-btn-close-inv, 1)); opacity: 0.5; }
    .btn-close:hover { opacity: 1; }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-star" style="color:#FBBF24;"></i> Review Moderation</h1>
        <p class="page-subtitle">{{ $reviews->total() }} total reviews</p>
    </div>
    <div style="display:flex;gap:8px;">
        <a href="?status=pending"  class="neo-btn-sm {{ request('status') === 'pending'  ? 'neo-btn-primary' : 'neo-btn-outline' }}">
            <i class="fas fa-clock me-1"></i> Pending
        </a>
        <a href="?status=approved" class="neo-btn-sm {{ request('status') === 'approved' ? 'neo-btn-primary' : 'neo-btn-outline' }}">Approved</a>
        <a href="?status=rejected" class="neo-btn-sm {{ request('status') === 'rejected' ? 'neo-btn-primary' : 'neo-btn-outline' }}">Rejected</a>
        <a href="{{ route('admin.reviews.index') }}" class="neo-btn-sm neo-btn-outline">All</a>
    </div>
</div>

{{-- Search --}}
<div class="bento-box mb-4">
    <form method="GET" action="{{ route('admin.reviews.index') }}" class="row g-3 align-items-end">
        <div class="col-md-7">
            <div style="position:relative;">
                <i class="fas fa-search" style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--ad-text-muted);font-size:13px;"></i>
                <input type="text" name="search" value="{{ request('search') }}" placeholder="Product name or customer name..."
                       class="neo-input" style="padding-left:38px;">
            </div>
        </div>
        @if(request('status'))<input type="hidden" name="status" value="{{ request('status') }}">@endif
        <div class="col-md-2"><button type="submit" class="neo-btn-primary w-100"><i class="fas fa-search"></i> Search</button></div>
        <div class="col-md-3"><a href="{{ route('admin.reviews.index') }}" class="neo-btn-outline w-100">Clear All Filters</a></div>
    </form>
</div>

@if($reviews->isEmpty())
<div class="bento-box text-center py-5">
    <div style="width:80px;height:80px;border-radius:24px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 24px;color:var(--ad-text-muted);font-size:40px;box-shadow:inset 0 0 0 1px var(--ad-border);">
        <i class="fas fa-star"></i>
    </div>
    <div style="font-size:20px;font-weight:800;color:var(--ad-text);margin-bottom:8px;">No reviews found</div>
    <p style="font-size:14px;color:var(--ad-text-muted);">Adjust filters to see more results.</p>
</div>
@else

<div style="display:flex;flex-direction:column;gap:16px;">
    @foreach($reviews as $review)
    @php
        $isPending  = $review->status === 'pending';
        $isApproved = $review->status === 'approved';
        $isRejected = $review->status === 'rejected';
    @endphp

    <div class="bento-box" style="margin-bottom:0;padding:24px; @if($isPending) border-color:rgba(245,158,11,0.4);background:var(--ad-bg-card); @elseif($isRejected) border-color:rgba(239,68,68,0.4);background:var(--ad-bg-card); @else border-color:rgba(16,185,129,0.4);background:var(--ad-bg-card); @endif">
        <div class="row g-4">

            {{-- Review Content --}}
            <div class="col-lg-7">
                <div style="display:flex;align-items:flex-start;gap:16px;">
                    <div style="width:48px;height:48px;border-radius:12px;background:linear-gradient(135deg,#6366F1,#8B5CF6);display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;font-weight:700;flex-shrink:0;box-shadow:0 4px 12px rgba(99,102,241,0.3);">
                        {{ strtoupper(substr($review->customer?->name ?? 'U', 0, 1)) }}
                    </div>
                    <div style="flex:1;">
                        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:6px;">
                            <span style="font-weight:800;font-size:15px;color:var(--ad-text);">{{ $review->customer?->name ?? 'Unknown' }}</span>
                            @if($review->verified_purchaser ?? false)
                                <span class="verified-badge">
                                    <i class="fas fa-check-circle"></i> Verified Purchaser
                                </span>
                            @endif
                            <div class="star-row">
                                @for($s = 1; $s <= 5; $s++)
                                    <i class="fas fa-star {{ $s <= $review->rating ? '' : 'empty' }}"></i>
                                @endfor
                            </div>
                            <span style="font-size:12px;color:var(--ad-text-muted);"><i class="fas fa-clock me-1"></i>{{ $review->created_at->diffForHumans() }}</span>
                        </div>

                        <div style="font-size:13px;color:var(--ad-text-muted);margin-bottom:12px;">
                            On: <a href="{{ route('product.show', $review->product?->slug ?? $review->product_id) }}" target="_blank" style="color:#818CF8;font-weight:600;text-decoration:none;">{{ $review->product?->title ?? '—' }}</a>
                            <span style="margin:0 8px;color:var(--ad-text-muted);">•</span> 
                            Vendor: <span style="color:var(--ad-text);">{{ $review->product?->vendor?->vendorProfile?->brand_name ?? '—' }}</span>
                        </div>

                        <div style="background:var(--ad-input-bg);border-radius:12px;padding:16px;font-size:14px;color:var(--ad-text);line-height:1.6;font-style:italic;border-left:4px solid #6366F1;border:1px solid var(--ad-border);border-left-width:4px;">
                            "{{ $review->body }}"
                        </div>

                        @if($isRejected && $review->rejection_reason)
                        <div class="mt-3 p-3 rounded-3" style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.2);">
                            <div style="font-size:11px;font-weight:700;color:#F87171;margin-bottom:4px;letter-spacing:1px;text-transform:uppercase;">Rejection Reason (Vendor-visible only)</div>
                            <div style="font-size:13px;color:#EF4444;">{{ $review->rejection_reason }}</div>
                        </div>
                        @endif
                    </div>
                </div>
            </div>

            {{-- Status & Actions --}}
            <div class="col-lg-5">
                <div style="display:flex;justify-content:flex-end;align-items:flex-start;gap:12px;flex-wrap:wrap;">

                    {{-- Current Status Badge --}}
                    @if($isApproved)  <span class="neo-badge green"><i class="fas fa-check me-1"></i>Published</span>
                    @elseif($isPending) <span class="neo-badge amber"><i class="fas fa-clock me-1"></i>Awaiting Review</span>
                    @elseif($isRejected) <span class="neo-badge red"><i class="fas fa-times me-1"></i>Rejected</span>
                    @endif

                    @if(!$isApproved)
                    {{-- APPROVE BUTTON --}}
                    <form method="POST" action="{{ route('admin.reviews.approve', $review->id) }}" style="display:inline;margin:0;">
                        @csrf
                        <button type="submit" class="neo-btn-primary neo-btn-sm" style="background:rgba(16,185,129,0.15);color:#34D399;box-shadow:none;border:1px solid rgba(16,185,129,0.3);">
                            <i class="fas fa-check"></i> Approve
                        </button>
                    </form>
                    @endif

                    @if(!$isRejected)
                    {{-- REJECT TRIGGER --}}
                    <button type="button" class="neo-btn-outline neo-btn-sm" style="border-color:rgba(239,68,68,0.3);color:#F87171;background:rgba(239,68,68,0.05);"
                            onclick="openRejectModal({{ $review->id }})">
                        <i class="fas fa-times"></i> Reject
                    </button>
                    @endif

                    @if($isApproved)
                    {{-- Unpublish back to pending --}}
                    <form method="POST" action="{{ route('admin.reviews.reject', $review->id) }}" style="display:inline;margin:0;">
                        @csrf
                        <input type="hidden" name="rejection_reason" value="Unpublished by admin.">
                        <button type="submit" class="neo-btn-outline neo-btn-sm" style="color:var(--ad-text-muted);">
                            <i class="fas fa-eye-slash"></i> Unpublish
                        </button>
                    </form>
                    @endif

                    {{-- PERMANENT DELETE --}}
                    <form method="POST" action="{{ route('admin.reviews.destroy', $review->id) }}" style="display:inline;margin:0;" onsubmit="return confirm('Are you sure you want to completely delete this review? This action cannot be undone.');">
                        @csrf
                        @method('DELETE')
                        <button type="submit" class="neo-btn-outline neo-btn-sm" style="padding:6px 10px;border-color:var(--ad-border);color:var(--ad-text-muted);" title="Permanently Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </div>
    @endforeach
</div>

@if($reviews->hasPages())
<div style="display:flex; justify-content:center; margin-top:24px;">
    {{ $reviews->links() }}
</div>
@endif
@endif

{{-- Reject Modal --}}
<div class="modal fade" id="rejectModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" style="font-weight:700;color:var(--ad-text);"><i class="fas fa-times-circle text-danger me-2"></i>Reject Review</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="rejectForm" method="POST">
                @csrf
                <div class="modal-body">
                    <div class="p-3 rounded-3 mb-4" style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.2);">
                        <span style="font-size:13px;color:#EF4444;"><i class="fas fa-eye-slash me-2"></i>This reason is <strong>visible only to vendors</strong>, not to the customer.</span>
                    </div>
                    <label class="neo-label">Rejection Reason <span class="text-danger">*</span></label>
                    <textarea name="rejection_reason" class="neo-textarea" rows="3" required
                              placeholder="e.g. Violates community guidelines — contains profanity..."></textarea>
                </div>
                <div class="modal-footer">
                    <button type="button" class="neo-btn-outline" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="neo-btn-danger">Reject Review</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
function openRejectModal(id) {
    document.getElementById('rejectForm').action = `/admin/reviews/${id}/reject`;
    new bootstrap.Modal(document.getElementById('rejectModal')).show();
}
</script>
@endpush
