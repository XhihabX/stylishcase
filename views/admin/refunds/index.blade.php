@extends('layouts.admin')
@section('page_title', 'Refund Requests')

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

    /* ── FORM & FILTERS ── */
    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input, .neo-select, .neo-textarea {
        width: 100%;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        padding: 10px 16px;
        color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif;
        transition: all 0.2s;
    }
    .neo-textarea { resize: vertical; }
    .neo-input:focus, .neo-select:focus, .neo-textarea:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-bg-card); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }

    /* ── BUTTONS ── */
    .neo-btn-primary {
        background: linear-gradient(135deg, #6366F1, #8B5CF6);
        color: #fff; font-size: 13px; font-weight: 700;
        padding: 10px 20px; border-radius: 12px; border: none;
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none;
    }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline {
        background: var(--ad-hover-bg); color: var(--ad-text); font-size: 13px; font-weight: 600;
        padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border);
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; text-decoration: none;
    }
    .neo-btn-outline:hover { background: var(--ad-border); color: var(--ad-text); }
    .neo-btn-outline.active { background: rgba(99,102,241,0.15); color: var(--ad-accent); border-color: rgba(99,102,241,0.3); }
    
    .neo-btn-sm { padding: 6px 12px; font-size: 11px; border-radius: 8px; }

    /* ── BADGES ── */
    .neo-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .neo-badge.green   { background: rgba(16,185,129,0.15); color: #10B981; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .neo-badge.amber   { background: rgba(245,158,11,0.15); color: #F59E0B; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }
    .neo-badge.red     { background: rgba(239,68,68,0.15); color: #EF4444; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }
    .neo-badge.gray    { background: var(--ad-hover-bg); color: var(--ad-text-muted); box-shadow: inset 0 0 0 1px var(--ad-border); }

    /* ── REFUND IMPACT BOX ── */
    .impact-row { display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--ad-border); }
    .impact-row:last-child { border:none; }
    .impact-label { font-size:12px; color:var(--ad-text-muted); }
    .impact-val   { font-weight:700; font-size:13px; }
    .impact-credit { color:#10B981; }
    .impact-debit  { color:#EF4444; }
    .impact-neutral { color:var(--ad-text); }
    .impact-platform { color:var(--ad-accent); }
    
    /* ── CHECKBOX ── */
    .form-check-input { background-color: var(--ad-input-bg); border-color: var(--ad-border); }
    .form-check-input:checked { background-color: #6366F1; border-color: #6366F1; }
    .form-check-label { color: var(--ad-text); }
    
    /* ── PAGINATION ── */
    .pagination { margin: 0; display: flex; gap: 4px; }
    .page-item .page-link { background: var(--ad-hover-bg); border: 1px solid var(--ad-border); color: var(--ad-text-muted); border-radius: 8px; font-size: 13px; font-weight: 600; }
    .page-item.active .page-link { background: linear-gradient(135deg, #6366F1, #8B5CF6); border-color: transparent; color: #fff; }
    .page-item.disabled .page-link { opacity: 0.5; background: transparent; }
    .page-item .page-link:hover:not(.active) { background: var(--ad-border); color: var(--ad-text); }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-undo-alt" style="color:#F87171;"></i> Refund Requests</h1>
        <p class="page-subtitle">{{ $refunds->total() }} total request(s) processed or pending.</p>
    </div>
    <div style="display:flex;gap:8px;">
        <a href="?status=pending"   class="neo-btn-outline neo-btn-sm {{ request('status') === 'pending'  ? 'active' : '' }}">Pending</a>
        <a href="?status=approved"  class="neo-btn-outline neo-btn-sm {{ request('status') === 'approved' ? 'active' : '' }}">Approved</a>
        <a href="?status=rejected"  class="neo-btn-outline neo-btn-sm {{ request('status') === 'rejected' ? 'active' : '' }}">Rejected</a>
        <a href="{{ route('admin.refunds.index') }}" class="neo-btn-outline neo-btn-sm {{ !request()->has('status') ? 'active' : '' }}">All</a>
    </div>
</div>

@if($refunds->isEmpty())
<div class="bento-box" style="text-align:center;padding:64px 24px;">
    <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-hover-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:#10B981;font-size:24px;box-shadow:inset 0 0 0 1px rgba(16,185,129,0.2);">
        <i class="fas fa-check-circle"></i>
    </div>
    <div style="font-weight:700;color:var(--ad-text);font-size:16px;margin-bottom:4px;">No Refund Requests</div>
    <div style="color:var(--ad-text-muted);font-size:13px;">Everything is settled up right now.</div>
</div>
@else

<div class="row g-4 mb-4">
    @foreach($refunds as $refund)
    @php
        $impact = $refund->walletImpact();
        $isPending = $refund->status === 'pending';
        $customerName = $refund->customer?->name ?? 'Guest';
        $orderNum = $refund->order?->order_number ?? '—';
        $productTitle = $refund->orderItem?->product?->title ?? ($refund->order?->items?->first()?->product?->title ?? '—');
    @endphp

    <div class="col-12">
        <div class="bento-box" @if($isPending) style="border-color:rgba(245,158,11,0.3);box-shadow:inset 0 0 20px rgba(245,158,11,0.05);" @endif>
            <div class="bento-header">
                <div>
                    <span class="bento-title">
                        Order <span style="font-family:monospace;color:#818CF8;margin:0 6px;">#{{ $orderNum }}</span>
                        <span style="color:var(--ad-text-muted);font-weight:400;">&bull;</span> <span style="margin-left:6px;">{{ $customerName }}</span>
                    </span>
                    <div style="font-size:12px;color:var(--ad-text-muted);margin-top:4px;">
                        Requested {{ $refund->created_at->diffForHumans() }}
                        @if($refund->reviewed_at) &bull; Reviewed {{ $refund->reviewed_at->format('d M Y') }} by <span style="color:var(--ad-text);">{{ $refund->reviewer?->name ?? '—' }}</span> @endif
                    </div>
                </div>
                <div style="display:flex;gap:12px;align-items:center;">
                    <span style="font-weight:800;font-size:18px;color:#EF4444;">-${{ number_format($refund->amount, 2) }}</span>
                    @switch($refund->status)
                        @case('pending')  <span class="neo-badge amber">Pending</span>  @break
                        @case('approved') <span class="neo-badge green">Approved</span> @break
                        @case('rejected') <span class="neo-badge red">Rejected</span>   @break
                    @endswitch
                </div>
            </div>

            <div class="row g-4">
                {{-- LEFT: Request Details --}}
                <div class="col-lg-5">
                    <div class="neo-label"><i class="fas fa-file-invoice me-1"></i> Request Details</div>
                    <div class="impact-row">
                        <span class="impact-label">Product</span>
                        <span class="impact-val impact-neutral" style="max-width:200px;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{{ $productTitle }}</span>
                    </div>
                    <div class="impact-row">
                        <span class="impact-label">Customer</span>
                        <span class="impact-val impact-neutral">{{ $customerName }}</span>
                    </div>
                    <div class="impact-row">
                        <span class="impact-label">Refund Amount</span>
                        <span class="impact-val impact-debit">${{ number_format($refund->amount, 2) }}</span>
                    </div>
                    @if($refund->customer_reason)
                    <div class="impact-row" style="flex-direction:column;align-items:flex-start;gap:6px;background:var(--ad-hover-bg);border:1px solid var(--ad-border);padding:12px;border-radius:10px;margin-top:8px;">
                        <span class="impact-label" style="font-size:11px;color:var(--ad-text);">Customer Reason</span>
                        <span style="font-size:13px;color:var(--ad-text-muted);font-style:italic;">"{{ $refund->customer_reason }}"</span>
                    </div>
                    @endif
                    @if($refund->admin_notes && !$isPending)
                    <div class="impact-row" style="flex-direction:column;align-items:flex-start;gap:6px;background:var(--ad-hover-bg);border:1px solid var(--ad-border);padding:12px;border-radius:10px;margin-top:8px;">
                        <span class="impact-label" style="font-size:11px;color:var(--ad-text);">Admin Notes</span>
                        <span style="font-size:13px;color:var(--ad-text-muted);">{{ $refund->admin_notes }}</span>
                    </div>
                    @endif
                </div>

                {{-- CENTER: Wallet Impact Preview --}}
                <div class="col-lg-4">
                    <div style="background:var(--ad-hover-bg);border-radius:16px;border:1px solid var(--ad-border);padding:20px;height:100%;">
                        <div class="neo-label mb-3">
                            <i class="fas fa-scale-balanced me-1"></i> Financial Impact Preview
                        </div>

                        {{-- Customer receives --}}
                        <div class="impact-row" style="padding-top:0;">
                            <span class="impact-label">
                                <i class="fas fa-arrow-down me-1" style="color:#10B981;"></i>Customer receives
                            </span>
                            <span class="impact-val impact-credit">+${{ number_format($impact['customer_credit'], 2) }}</span>
                        </div>

                        {{-- Vendor deducted --}}
                        <div class="impact-row">
                            <span class="impact-label">
                                <i class="fas fa-arrow-up me-1" style="color:#EF4444;"></i>Vendor deducted
                            </span>
                            @if($impact['vendor_debit'] > 0)
                                <span class="impact-val impact-debit">-${{ number_format($impact['vendor_debit'], 2) }}</span>
                            @else
                                <span class="impact-val impact-neutral">$0.00 <span style="font-size:10px;color:var(--ad-text-muted);">(kept)</span></span>
                            @endif
                        </div>

                        {{-- Platform commission --}}
                        <div class="impact-row" style="border-top:1px dashed var(--ad-border);padding-top:12px;margin-top:4px;">
                            <span class="impact-label">
                                <i class="fas fa-coins me-1" style="color:#818CF8;"></i>Platform commission
                            </span>
                            @if($impact['commission_debit'] > 0)
                                <span class="impact-val impact-debit">-${{ number_format($impact['commission_debit'], 2) }}</span>
                            @else
                                <div style="text-align:right;">
                                    <span class="impact-val impact-platform">Kept ✓</span>
                                    <div style="font-size:10px;color:var(--ad-text-muted);">Untouched</div>
                                </div>
                            @endif
                        </div>

                        {{-- Indicator --}}
                        <div style="margin-top:16px;padding:10px;border-radius:10px;background:rgba(99,102,241,0.1);border:1px solid rgba(99,102,241,0.2);">
                            <span style="font-size:11px;color:#818CF8;font-weight:600;display:block;text-align:center;">
                                <i class="fas fa-info-circle me-1"></i>
                                Platform keeps commission unless "Refund Commission" is checked
                            </span>
                        </div>
                    </div>
                </div>

                {{-- RIGHT: Actions --}}
                <div class="col-lg-3">
                    @if($isPending)
                    {{-- APPROVE FORM --}}
                    <form method="POST" action="{{ route('admin.refunds.approve', $refund->id) }}" class="mb-4">
                        @csrf
                        <div class="neo-label mb-2" style="color:var(--ad-text);">Approve Options</div>

                        <div class="form-check mb-2">
                            <input class="form-check-input" type="checkbox" name="refund_vendor" value="1"
                                   id="rv_{{ $refund->id }}" checked>
                            <label class="form-check-label" for="rv_{{ $refund->id }}" style="font-size:12px;">
                                Deduct from vendor wallet
                            </label>
                        </div>
                        <div class="form-check mb-3">
                            <input class="form-check-input" type="checkbox" name="refund_commission" value="1"
                                   id="rc_{{ $refund->id }}">
                            <label class="form-check-label" for="rc_{{ $refund->id }}" style="font-size:12px;">
                                Refund platform commission
                            </label>
                        </div>

                        <label class="neo-label" style="font-size:10px;color:var(--ad-text);">Admin Note <span class="text-danger">*</span></label>
                        <textarea name="admin_notes" class="neo-textarea mb-3" rows="2" required
                                  placeholder="Approval notes..."></textarea>

                        <button type="submit" class="neo-btn-primary w-100" style="background:rgba(16,185,129,0.15);color:#10B981;box-shadow:inset 0 0 0 1px rgba(16,185,129,0.3);">
                            <i class="fas fa-check"></i> Approve Refund
                        </button>
                    </form>

                    {{-- REJECT FORM --}}
                    <form method="POST" action="{{ route('admin.refunds.reject', $refund->id) }}">
                        @csrf
                        <textarea name="admin_notes" class="neo-textarea mb-2" rows="2" required
                                  placeholder="Rejection reason (required)..."></textarea>
                        <button type="submit" class="neo-btn-primary w-100" style="background:rgba(239,68,68,0.15);color:#EF4444;box-shadow:inset 0 0 0 1px rgba(239,68,68,0.3);">
                            <i class="fas fa-times"></i> Reject Request
                        </button>
                    </form>

                    @else
                    <div style="background:var(--ad-hover-bg);border-radius:16px;border:1px solid var(--ad-border);padding:20px;height:100%;display:flex;flex-direction:column;justify-content:center;">
                        <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--ad-text-muted);margin-bottom:8px;letter-spacing:1px;"><i class="fas fa-gavel me-1"></i> Decision Log</div>
                        <div style="font-size:13px;color:var(--ad-text);font-style:italic;line-height:1.5;">"{{ $refund->admin_notes }}"</div>
                        <div style="font-size:11px;color:var(--ad-text-muted);margin-top:12px;padding-top:12px;border-top:1px solid var(--ad-border);">Resolved by <strong style="color:var(--ad-text);">{{ $refund->reviewer?->name ?? '—' }}</strong></div>
                    </div>
                    @endif
                </div>
            </div>
        </div>
    </div>
    @endforeach
</div>

@if($refunds->hasPages())
<div style="display:flex; justify-content:flex-end;">
    {{ $refunds->links() }}
</div>
@endif
@endif
@endsection
