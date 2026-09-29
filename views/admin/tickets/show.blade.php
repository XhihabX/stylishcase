@extends('layouts.admin')
@section('page_title', 'Ticket #' . $ticket->id . ' - Dispute Mediation')

@push('styles')
<style>
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; flex-wrap: wrap; gap: 16px; }

    /* ─── CHAT WORKSTATION TOKENS ─── */
    .chat-card {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 20px;
        box-shadow: var(--ad-shadow);
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }
    .chat-header {
        padding: 16px 20px;
        border-bottom: 1px solid var(--ad-border);
        background: var(--ad-input-bg);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }
    .chat-thread {
        height: 540px;
        max-height: 540px;
        overflow-y: auto;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        background: var(--ad-bg);
    }
    .chat-bubble {
        max-width: 80%;
        padding: 14px 18px;
        font-size: 13.5px;
        line-height: 1.6;
        position: relative;
        word-break: break-word;
    }
    .chat-bubble.admin-me {
        background: linear-gradient(135deg, #6366F1, #4F46E5);
        color: #FFFFFF;
        border-radius: 18px 18px 4px 18px;
        box-shadow: 0 4px 14px rgba(99, 102, 241, 0.25);
    }
    .chat-bubble.admin-internal {
        background: linear-gradient(135deg, #F59E0B, #D97706);
        color: #FFFFFF;
        border-radius: 18px 18px 4px 18px;
        box-shadow: 0 4px 14px rgba(245, 158, 11, 0.25);
    }
    .chat-bubble.customer-msg {
        background: var(--ad-bg-card);
        color: var(--ad-text);
        border: 1px solid var(--ad-border);
        border-radius: 18px 18px 18px 4px;
        box-shadow: var(--ad-shadow);
    }
    .chat-bubble.vendor-msg {
        background: var(--ad-bg-card);
        color: var(--ad-text);
        border: 1px solid rgba(139, 92, 246, 0.3);
        border-left: 3px solid #8B5CF6;
        border-radius: 18px 18px 18px 4px;
        box-shadow: var(--ad-shadow);
    }

    .bubble-meta {
        font-size: 11px;
        color: var(--ad-text-muted);
        margin-bottom: 4px;
        display: flex;
        align-items: center;
        gap: 6px;
    }
    .bubble-meta.right {
        justify-content: flex-end;
    }

    .chat-footer {
        padding: 16px 20px;
        border-top: 1px solid var(--ad-border);
        background: var(--ad-bg-card);
    }

    /* ─── SIDEBAR METADATA CARDS ─── */
    .meta-card {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 16px;
        padding: 18px 20px;
        margin-bottom: 16px;
        box-shadow: var(--ad-shadow);
    }
    .meta-card:last-child { margin-bottom: 0; }
    .meta-card-title {
        font-size: 13px;
        font-weight: 700;
        color: var(--ad-text);
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--ad-border);
    }
</style>
@endpush

@section('admin_content')
<div class="container-fluid px-0">

    {{-- ─── HEADER & MEDIATION CONTROLS ─── --}}
    <div class="page-header">
        <div>
            <div class="d-flex align-items-center gap-2 mb-2">
                <span class="badge font-monospace px-2.5 py-1" style="background:rgba(99,102,241,0.12); color:var(--ad-accent); border:1px solid rgba(99,102,241,0.25);">
                    TICKET #{{ $ticket->id }}
                </span>
                @if($ticket->status === 'open')
                    <span class="badge bg-warning text-dark px-2 py-1"><i class="fas fa-clock me-1"></i> Open</span>
                @elseif($ticket->status === 'in_progress')
                    <span class="badge bg-info text-dark px-2 py-1"><i class="fas fa-spinner fa-spin me-1"></i> In Progress</span>
                @elseif($ticket->status === 'resolved')
                    <span class="badge bg-success px-2 py-1"><i class="fas fa-check me-1"></i> Resolved</span>
                @else
                    <span class="badge bg-secondary px-2 py-1">{{ ucfirst($ticket->status) }}</span>
                @endif

                @if($ticket->assigned_to)
                    <span class="badge bg-warning text-dark px-2 py-1 fw-bold">
                        <i class="fas fa-shield-halved me-1"></i> Super Admin Mediated
                    </span>
                @endif
            </div>
            <h1 class="h4 fw-extrabold mb-1" style="color:var(--ad-text);">{{ $ticket->subject }}</h1>
            <p class="text-muted small mb-0">
                Dispute mediation workstation &bull; 3-way administrative channel
            </p>
        </div>

        <div class="d-flex align-items-center gap-2">
            @if($ticket->assigned_to)
                <form method="POST" action="{{ route('admin.tickets.release', $ticket->id) }}" onsubmit="return confirm('Release ticket dispute mediation back to the vendor?')">
                    @csrf
                    <button type="submit" class="btn btn-outline-warning btn-sm fw-bold d-flex align-items-center gap-2">
                        <i class="fas fa-unlock"></i> Release Takeover
                    </button>
                </form>
            @else
                <form method="POST" action="{{ route('admin.tickets.takeover', $ticket->id) }}" onsubmit="return confirm('Take over this dispute as Super Admin? A mediation notice will be posted.')">
                    @csrf
                    <button type="submit" class="btn btn-warning btn-sm fw-bold d-flex align-items-center gap-2">
                        <i class="fas fa-shield-halved"></i> 1-Click Take Over
                    </button>
                </form>
            @endif
            <a href="{{ route('admin.tickets.index') }}" class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2">
                <i class="fas fa-arrow-left"></i> All Tickets
            </a>
        </div>
    </div>

    {{-- Takeover Active Notice --}}
    @if($ticket->assigned_to)
    <div class="alert alert-warning border border-warning d-flex align-items-center justify-content-between p-3 rounded-4 mb-4" style="background:rgba(245,158,11,0.08);">
        <div class="d-flex align-items-center gap-3">
            <i class="fas fa-shield-halved fa-2x text-warning"></i>
            <div>
                <div class="fw-bold text-warning">Super Admin Active Mediation Channel</div>
                <div class="small text-muted">Platform administration is moderating all communication between the buyer and merchant.</div>
            </div>
        </div>
        <span class="badge bg-warning text-dark font-monospace">AGENT #{{ $ticket->assigned_to }}</span>
    </div>
    @endif

    <div class="row g-4">
        
        {{-- ─── LEFT COLUMN: CONVERSATIONAL MESSENGER (8 COLS) ─── --}}
        <div class="col-lg-8">
            <div class="chat-card h-100">
                
                {{-- Chat Header --}}
                <div class="chat-header">
                    <div class="d-flex align-items-center gap-3 min-w-0">
                        <div style="width:38px;height:38px;border-radius:10px;background:rgba(99,102,241,0.12);display:flex;align-items:center;justify-content:center;color:var(--ad-accent);font-size:16px;">
                            <i class="fas fa-comments"></i>
                        </div>
                        <div class="min-w-0">
                            <div class="fw-bold text-truncate" style="font-size:14px;color:var(--ad-text);">
                                {{ $ticket->subject }}
                            </div>
                            <div class="text-muted" style="font-size:11.5px;">
                                Started {{ $ticket->created_at->diffForHumans() }} &bull; {{ $ticket->replies->count() }} messages logged
                            </div>
                        </div>
                    </div>
                    <div class="d-flex align-items-center gap-2">
                        <span class="badge font-monospace" style="background:var(--ad-hover-bg);color:var(--ad-text-muted);border:1px solid var(--ad-border);font-size:11px;">
                            <i class="fas fa-shield-alt text-success me-1"></i> Monitored
                        </span>
                    </div>
                </div>

                {{-- Chat Body: Slack/iMessage Threads with Left/Right Alignment --}}
                <div id="adminChatThread" class="chat-thread">
                    @forelse($ticket->replies->sortBy('created_at') as $reply)
                        @php
                            $isStaff = $reply->is_staff || ($reply->user_id == auth()->id());
                            $isInternal = $reply->is_internal;
                            $isVendor = ($ticket->vendor_id && $reply->user_id == $ticket->vendor_id);
                            $isCustomer = (!$isStaff && !$isVendor);
                            
                            $authorName = $reply->user?->name ?? 'User';
                            if ($isStaff) {
                                $authorName = 'Platform Admin (' . $authorName . ')';
                            } elseif ($isVendor) {
                                $authorName = 'Vendor (' . ($ticket->vendor->vendorProfile?->brand_name ?? $authorName) . ')';
                            } else {
                                $authorName = 'Buyer (' . ($ticket->customer?->name ?? $authorName) . ')';
                            }

                            $ext = $reply->attachment_path ? strtolower(pathinfo($reply->attachment_path, PATHINFO_EXTENSION)) : null;
                            $isImg = in_array($ext, ['jpg', 'jpeg', 'png', 'webp']);
                            $attachmentUrl = $reply->attachment_path ? xsite_asset($reply->attachment_path) : null;
                        @endphp

                        @if($isStaff)
                            {{-- Admin Reply (Self / Mediator) -> RIGHT ALIGNED --}}
                            <div class="d-flex flex-column align-items-end">
                                <div class="bubble-meta right">
                                    @if($isInternal)
                                        <span class="badge bg-warning text-dark px-1.5 py-0" style="font-size:9px;">INTERNAL NOTE</span>
                                    @else
                                        <span class="badge px-1.5 py-0" style="background:rgba(99,102,241,0.2);color:#818CF8;font-size:9px;">SUPER ADMIN</span>
                                    @endif
                                    <span>{{ $authorName }} &bull; {{ $reply->created_at->format('M d, h:i A') }}</span>
                                </div>
                                <div class="chat-bubble {{ $isInternal ? 'admin-internal' : 'admin-me' }}">
                                    <div>{!! nl2br(e(trim($reply->body))) !!}</div>

                                    @if($attachmentUrl)
                                    <div class="mt-2 pt-2 border-top" style="border-color:rgba(255,255,255,0.25)!important;">
                                        @if($isImg)
                                            <a href="{{ $attachmentUrl }}" target="_blank" class="d-block">
                                                <img src="{{ $attachmentUrl }}" alt="Proof" style="max-width:100%;max-height:220px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);">
                                            </a>
                                        @else
                                            <a href="{{ $attachmentUrl }}" target="_blank" class="btn btn-sm btn-light py-1 px-2" style="font-size:11.5px;">
                                                <i class="fas fa-paperclip me-1"></i> Attachment ({{ strtoupper($ext) }})
                                            </a>
                                        @endif
                                    </div>
                                    @endif
                                </div>
                            </div>
                        @else
                            {{-- Incoming Participant Message (Customer or Vendor) -> LEFT ALIGNED --}}
                            <div class="d-flex flex-column align-items-start">
                                <div class="bubble-meta">
                                    @if($isVendor)
                                        <span class="badge text-white px-1.5 py-0" style="background:#8B5CF6;font-size:9px;">MERCHANT</span>
                                    @else
                                        <span class="badge bg-secondary px-1.5 py-0" style="font-size:9px;">BUYER</span>
                                    @endif
                                    <span>{{ $authorName }} &bull; {{ $reply->created_at->format('M d, h:i A') }}</span>
                                </div>
                                <div class="chat-bubble {{ $isVendor ? 'vendor-msg' : 'customer-msg' }}">
                                    <div>{!! nl2br(e(trim($reply->body))) !!}</div>

                                    @if($attachmentUrl)
                                    <div class="mt-2 pt-2 border-top" style="border-color:var(--ad-border)!important;">
                                        @if($isImg)
                                            <a href="{{ $attachmentUrl }}" target="_blank" class="d-block">
                                                <img src="{{ $attachmentUrl }}" alt="Attachment" style="max-width:100%;max-height:220px;border-radius:8px;border:1px solid var(--ad-border);">
                                            </a>
                                        @else
                                            <a href="{{ $attachmentUrl }}" target="_blank" class="btn btn-sm btn-outline-secondary py-1 px-2" style="font-size:11.5px;">
                                                <i class="fas fa-paperclip me-1"></i> Attachment ({{ strtoupper($ext) }})
                                            </a>
                                        @endif
                                    </div>
                                    @endif
                                </div>
                            </div>
                        @endif
                    @empty
                        <div class="text-center py-5 text-muted">
                            <i class="fas fa-comment-slash fa-3x mb-2 opacity-50"></i>
                            <div>No messages recorded in this dispute thread.</div>
                        </div>
                    @endforelse
                </div>

                {{-- Chat Footer: Reply Station with Audience Selector & Quick Templates --}}
                <div class="chat-footer">
                    <form id="adminTicketReplyForm" method="POST" action="{{ route('admin.tickets.reply', $ticket->id) }}" enctype="multipart/form-data">
                        @csrf

                        {{-- Quick Responses & Audience Bar --}}
                        <div class="row g-2 mb-2">
                            <div class="col-md-6">
                                <select class="form-select form-select-sm" style="background:var(--ad-input-bg);border-color:var(--ad-border);color:var(--ad-text);font-size:12px;"
                                        onchange="if(this.value){ document.getElementById('adminReplyText').value = this.value; }">
                                    <option value="">-- Quick Mediation Template --</option>
                                    <option value="Mediation Notice: Platform administration has reviewed this case. Vendor is requested to provide replacement credentials or issue a refund within 24 hours.">Demand Vendor Resolution (24h)</option>
                                    <option value="Refund Authorisation: We have approved a full refund for this transaction. Funds will credit back to your original payment method in 3-5 business days.">Refund Approved Notice</option>
                                    <option value="Evidence Request: Please provide full uncropped screenshots of the error code and order receipt so compliance can verify your claim.">Request Proof from Buyer</option>
                                    <option value="Dispute Closed: After reviewing the transaction logs and delivery proofs, this dispute has been evaluated and concluded.">Dispute Concluded</option>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <select name="audience" class="form-select form-select-sm fw-semibold" style="background:var(--ad-input-bg);border-color:var(--ad-border);color:var(--ad-text);font-size:12px;">
                                    <option value="all">📢 All Parties (Customer & Vendor)</option>
                                    <option value="vendor_only">🏪 Vendor Only (Private Memo to Merchant)</option>
                                    <option value="customer_only">👤 Customer Only (Private Memo to Buyer)</option>
                                    <option value="internal">🔒 Internal Staff Memo (Hidden from Both)</option>
                                </select>
                            </div>
                        </div>

                        {{-- Message Input --}}
                        <div class="mb-2">
                            <textarea id="adminReplyText" name="body" class="form-control" rows="3" required placeholder="Type your mediation response or private staff note..." style="background:var(--ad-input-bg);border-color:var(--ad-border);color:var(--ad-text);font-size:13.5px;resize:none;"></textarea>
                        </div>

                        {{-- Actions bar --}}
                        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                            <div class="d-flex align-items-center gap-2">
                                <label class="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1.5 mb-0" style="font-size:12px;cursor:pointer;">
                                    <i class="fas fa-paperclip"></i>
                                    <span id="attachLabel">Attach Proof</span>
                                    <input type="file" name="attachment" id="attachFile" class="d-none" accept=".jpg,.jpeg,.png,.webp,.pdf,.zip"
                                           onchange="document.getElementById('attachLabel').textContent = this.files[0] ? this.files[0].name.substring(0,18) + '...' : 'Attach Proof';">
                                </label>
                                <span class="text-muted d-none d-sm-inline" style="font-size:11px;">Max 10MB (JPG, PNG, PDF, ZIP)</span>
                            </div>

                            <div class="d-flex align-items-center gap-2">
                                <span class="text-muted d-none d-md-inline" style="font-size:11px;">
                                    Press <kbd style="background:var(--ad-input-bg);color:var(--ad-text-muted);border:1px solid var(--ad-border);">Ctrl</kbd> + <kbd style="background:var(--ad-input-bg);color:var(--ad-text-muted);border:1px solid var(--ad-border);">Enter</kbd>
                                </span>
                                <button type="submit" class="btn btn-primary btn-sm px-3 fw-bold d-flex align-items-center gap-1.5">
                                    <i class="fas fa-paper-plane"></i> Send Reply
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

            </div>
        </div>

        {{-- ─── RIGHT COLUMN: PARTICIPANTS & QUICK CONTROLS (4 COLS) ─── --}}
        <div class="col-lg-4">

            {{-- 1. Status & Priority Quick Controls --}}
            <div class="meta-card">
                <div class="meta-card-title">
                    <i class="fas fa-sliders text-indigo"></i> Ticket Moderation Controls
                </div>

                {{-- Status --}}
                <form method="POST" action="{{ route('admin.tickets.status', $ticket->id) }}" class="mb-3">
                    @csrf
                    @method('PATCH')
                    <label class="form-label text-muted small fw-bold text-uppercase mb-1" style="font-size:10.5px;">Ticket Status</label>
                    <div class="input-group input-group-sm">
                        <select name="status" class="form-select" style="background:var(--ad-input-bg);border-color:var(--ad-border);color:var(--ad-text);font-size:12.5px;">
                            @foreach(['open' => 'Open', 'in_progress' => 'In Progress', 'resolved' => 'Resolved', 'closed' => 'Closed'] as $val => $label)
                                <option value="{{ $val }}" {{ $ticket->status === $val ? 'selected' : '' }}>{{ $label }}</option>
                            @endforeach
                        </select>
                        <button type="submit" class="btn btn-outline-secondary fw-semibold">Save</button>
                    </div>
                </form>

                {{-- Priority --}}
                <form method="POST" action="{{ route('admin.tickets.priority', $ticket->id) }}">
                    @csrf
                    @method('PATCH')
                    <label class="form-label text-muted small fw-bold text-uppercase mb-1" style="font-size:10.5px;">Priority Urgency</label>
                    <div class="input-group input-group-sm">
                        <select name="priority" class="form-select" style="background:var(--ad-input-bg);border-color:var(--ad-border);color:var(--ad-text);font-size:12.5px;">
                            <option value="urgent" {{ ($ticket->priority ?? '') === 'urgent' ? 'selected' : '' }}>🔴 Urgent</option>
                            <option value="high"   {{ ($ticket->priority ?? '') === 'high'   ? 'selected' : '' }}>🟠 High</option>
                            <option value="medium" {{ ($ticket->priority ?? '') === 'medium' ? 'selected' : '' }}>🔵 Medium</option>
                            <option value="low"    {{ ($ticket->priority ?? '') === 'low'    ? 'selected' : '' }}>⚪ Low</option>
                        </select>
                        <button type="submit" class="btn btn-outline-secondary fw-semibold">Save</button>
                    </div>
                </form>
            </div>

            {{-- 2. Customer 360 Card --}}
            <div class="meta-card">
                <div class="meta-card-title">
                    <i class="fas fa-user text-primary"></i> Buyer Profile
                </div>
                <div class="d-flex align-items-center gap-3 mb-2">
                    <div class="ad-topbar-avatar" style="width:38px;height:38px;font-size:14px;border-radius:10px;">
                        {{ strtoupper(substr($ticket->customer?->name ?? 'C', 0, 1)) }}
                    </div>
                    <div class="min-w-0">
                        <div class="fw-bold text-truncate" style="font-size:13.5px;color:var(--ad-text);">
                            {{ $ticket->customer?->name ?? 'Guest Buyer' }}
                        </div>
                        <div class="text-muted text-truncate" style="font-size:11.5px;">
                            {{ $ticket->customer?->email ?? 'No email' }}
                        </div>
                    </div>
                </div>
                @if($ticket->customer)
                    <a href="{{ route('admin.customers.show', $ticket->customer_id) }}" class="btn btn-sm btn-outline-secondary w-100 mt-2" style="font-size:12px;">
                        <i class="fas fa-eye me-1"></i> Customer 360° Dossier
                    </a>
                @endif
            </div>

            {{-- 3. Vendor Merchant Card --}}
            @if($ticket->vendor)
            <div class="meta-card">
                <div class="meta-card-title">
                    <i class="fas fa-store text-purple"></i> Merchant Store
                </div>
                <div class="d-flex align-items-center gap-3 mb-2">
                    <div class="ad-topbar-avatar" style="width:38px;height:38px;font-size:14px;border-radius:10px;background:rgba(139,92,246,0.12);color:#A78BFA;">
                        {{ strtoupper(substr($ticket->vendor->vendorProfile?->brand_name ?? ($ticket->vendor->name ?? 'V'), 0, 1)) }}
                    </div>
                    <div class="min-w-0">
                        <div class="fw-bold text-truncate" style="font-size:13.5px;color:var(--ad-text);">
                            {{ $ticket->vendor->vendorProfile?->brand_name ?? $ticket->vendor->name }}
                        </div>
                        <div class="text-muted text-truncate" style="font-size:11.5px;">
                            {{ $ticket->vendor->email }}
                        </div>
                    </div>
                </div>
                <a href="{{ route('admin.vendors.show', $ticket->vendor->vendorProfile?->id ?? 1) }}" class="btn btn-sm btn-outline-secondary w-100 mt-2" style="font-size:12px;">
                    <i class="fas fa-store-alt me-1"></i> View Vendor Record
                </a>
            </div>
            @endif

            {{-- 4. Order Information (if attached) --}}
            @if($ticket->order || $ticket->orderItem)
            <div class="meta-card">
                <div class="meta-card-title">
                    <i class="fas fa-receipt text-success"></i> Transaction Context
                </div>
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <span class="text-muted" style="font-size:12px;">Order Number</span>
                    <a href="{{ route('admin.orders.show', $ticket->order_id ?? $ticket->orderItem->order_id) }}" class="fw-bold font-monospace text-decoration-none" style="color:var(--ad-accent);font-size:12.5px;">
                        #{{ $ticket->order?->order_number ?? ($ticket->orderItem->order->order_number ?? $ticket->order_id) }}
                    </a>
                </div>
                @if($ticket->orderItem)
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <span class="text-muted" style="font-size:12px;">Product</span>
                    <span class="fw-semibold text-truncate" style="font-size:12.5px;color:var(--ad-text);max-width:160px;">
                        {{ $ticket->orderItem->product?->title ?? 'Digital Product' }}
                    </span>
                </div>
                <div class="d-flex justify-content-between align-items-center">
                    <span class="text-muted" style="font-size:12px;">Amount</span>
                    <span class="fw-bold text-success" style="font-size:13px;">
                        ${{ number_format($ticket->orderItem->subtotal ?? ($ticket->order->total_amount ?? 0), 2) }}
                    </span>
                </div>
                @endif
            </div>
            @endif

        </div>

    </div>

</div>
@endsection

@push('scripts')
<script>
    document.addEventListener('DOMContentLoaded', function() {
        // Auto-scroll chat thread to bottom on page load
        const thread = document.getElementById('adminChatThread');
        if (thread) {
            thread.scrollTop = thread.scrollHeight;
        }

        // Ctrl+Enter to submit reply form
        const replyText = document.getElementById('adminReplyText');
        const replyForm = document.getElementById('adminTicketReplyForm');
        if (replyText && replyForm) {
            replyText.addEventListener('keydown', function(e) {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    replyForm.submit();
                }
            });
        }

        // 15-Second Auto-Polling for New Mediation Messages
        setInterval(function() {
            fetch(window.location.href, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
                .then(res => res.text())
                .then(html => {
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(html, 'text/html');
                    const newThread = doc.getElementById('adminChatThread');
                    if (newThread && thread && newThread.innerHTML !== thread.innerHTML) {
                        const isAtBottom = (thread.scrollHeight - thread.scrollTop <= thread.clientHeight + 80);
                        thread.innerHTML = newThread.innerHTML;
                        if (isAtBottom) {
                            thread.scrollTop = thread.scrollHeight;
                        }
                    }
                })
                .catch(() => {});
        }, 15000);
    });
</script>
@endpush
