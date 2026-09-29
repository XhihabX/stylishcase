@extends('customer.portal.layout')

@section('title', 'Messages — XSITE Customer Portal')

@section('portal-content')

<div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
  <div>
    <h2 class="m-0 fw-bold" style="font-size:20px; color:var(--portal-text-primary);">Messages</h2>
    <div style="font-size:13px; color:var(--portal-text-secondary); margin-top:2px;">Direct conversations with your verified product vendors.</div>
  </div>
  <div>
    <button type="button" class="btn-portal-primary" data-bs-toggle="modal" data-bs-target="#startNewChatModal">
      <i class="fas fa-plus me-1"></i> New Message
    </button>
  </div>
</div>

<div id="ticketsContainer">
  @forelse($tickets as $ticket)
    @php
      $isActive   = in_array($ticket->status, ['open', 'in_progress']);
      $vendorObj  = $ticket->vendor;
      $vendorName = $vendorObj?->vendorProfile?->brand_name ?? ($vendorObj?->name ?? 'Vendor');
      $vendorInitials = strtoupper(substr($vendorName, 0, 2));
      $productTitle = $ticket->orderItem?->product?->title
                    ?? ($ticket->order?->orderItems?->first()?->product?->title ?? 'Digital Asset');
      
      $lastReply = $ticket->replies->first();
      $hasUnreadVendorReply = $lastReply && ($lastReply->user_id !== Auth::id() || $lastReply->is_staff);
      $hasReadAt = \Illuminate\Support\Facades\Schema::hasColumn('ticket_replies', 'read_at');
      $unreadCountVal = $hasReadAt ? $ticket->replies->where('is_staff', true)->whereNull('read_at')->count() : 0;
    @endphp

    <a href="{{ route('customer.portal.tickets.detail', $ticket->id) }}" class="text-decoration-none" style="color:inherit;">
      <div class="portal-card portal-card-hover p-3 mb-3"
           data-ticket-id="{{ $ticket->id }}"
           style="{{ $hasUnreadVendorReply || $unreadCountVal > 0 ? 'border-left:3px solid var(--portal-accent); background:#FEFEFF;' : 'border-left:3px solid transparent;' }}">
        
        <div class="d-flex align-items-start gap-3">
          
          {{-- Avatar / Initials --}}
          <div style="position:relative; flex-shrink:0;">
            <div style="width:44px; height:44px; border-radius:50%; background:linear-gradient(135deg, #4F46E5, #7C3AED); color:#FFFFFF; font-size:15px; font-weight:700; display:flex; align-items:center; justify-content:center;">
              {{ $vendorInitials }}
            </div>
            @if($unreadCountVal > 0)
              <span class="unread-badge" style="position:absolute; top:-4px; right:-4px; background:var(--portal-error); color:#FFFFFF; font-size:10px; font-weight:700; padding:2px 6px; border-radius:var(--radius-full); min-width:18px; text-align:center; border:2px solid #FFFFFF;">
                {{ $unreadCountVal }}
              </span>
            @endif
          </div>

          {{-- Content Meta --}}
          <div style="flex:1; min-width:0;">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
              <div style="font-size:14px; font-weight:{{ $hasUnreadVendorReply || $unreadCountVal > 0 ? '700' : '600' }}; color:var(--portal-text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                {{ $vendorName }}
              </div>
              <div style="font-size:11px; color:var(--portal-text-muted); flex-shrink:0;">
                {{ $ticket->updated_at->diffForHumans() }}
              </div>
            </div>

            <div style="font-size:12px; font-weight:500; color:var(--portal-text-secondary); margin-bottom:4px;">
              Re: {{ $productTitle }}
            </div>

            <div style="font-size:13px; color:var(--portal-text-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              {{ $ticket->subject }} &bull; {{ $lastReply ? \Illuminate\Support\Str::limit($lastReply->body, 60) : 'No replies yet' }}
            </div>

            <div class="d-flex align-items-center gap-2 mt-2">
              <span class="order-status-badge {{ $isActive ? 'badge-delivered' : 'badge-cancelled' }}" style="font-size:10px; padding:2px 8px;">
                {{ $isActive ? '● Active' : '○ Resolved' }}
              </span>
              <span style="font-size:11px; color:var(--portal-text-muted);">Thread #{{ $ticket->id }}</span>
            </div>
          </div>

        </div>

      </div>
    </a>
  @empty
    <div class="portal-empty-state">
      <div class="empty-circle">
        <i class="fas fa-comment-dots"></i>
      </div>
      <h3 class="empty-title">No conversations yet</h3>
      <p class="empty-subtitle">Start a conversation with any vendor for your purchased digital products. All messages will appear here.</p>
      <button type="button" class="btn-portal-primary" data-bs-toggle="modal" data-bs-target="#startNewChatModal">
        <i class="fas fa-plus me-1"></i> Start New Vendor Chat
      </button>
    </div>
  @endforelse
</div>

<div class="mt-4">{{ $tickets->links() }}</div>

{{-- Start New Vendor Chat Modal --}}
<div class="modal fade" id="startNewChatModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
      <div class="p-3 border-bottom d-flex align-items-center justify-content-between" style="background:#F8FAFC;">
        <h5 class="m-0 fw-bold" style="font-size:16px; color:var(--portal-text-primary);">
          <i class="far fa-comment-dots text-primary me-2"></i>Start a Conversation
        </h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      
      <form method="POST" action="{{ route('customer.portal.tickets.store') }}" enctype="multipart/form-data">
        @csrf
        <input type="hidden" name="category" value="general">
        
        <div class="p-4">
          <div class="mb-3">
            <label class="form-label fw-semibold" style="font-size:13px;">Select Purchased Product</label>
            <select name="order_item_id" class="form-select" style="font-size:13px; border-radius:var(--radius-sm);" required>
              <option value="">-- Choose Purchased Product --</option>
              @if(isset($userOrders) && $userOrders->count() > 0)
                @foreach($userOrders as $order)
                  @foreach($order->orderItems as $item)
                    @php
                      $pTitle = $item->product?->title ?? 'Digital Asset';
                      $vName = $item->product?->vendor?->vendorProfile?->brand_name ?? ($item->product?->vendor?->name ?? 'Vendor');
                    @endphp
                    <option value="{{ $item->id }}">
                      {{ $pTitle }} (Order #{{ $order->order_number }} - Vendor: {{ $vName }})
                    </option>
                  @endforeach
                @endforeach
              @endif
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label fw-semibold" style="font-size:13px;">Subject / Topic</label>
            <input type="text" name="subject" class="form-control" placeholder="e.g. Key activation assistance or setup question" style="font-size:13px; border-radius:var(--radius-sm);" required maxlength="255">
          </div>

          <div class="mb-3">
            <label class="form-label fw-semibold" style="font-size:13px;">Message</label>
            <textarea name="body" class="form-control" rows="4" placeholder="Type your message to the vendor..." style="font-size:13px; border-radius:var(--radius-sm);" required></textarea>
          </div>

          <div class="mb-3">
            <label class="form-label fw-semibold" style="font-size:13px;">Attachment (Optional)</label>
            <input type="file" name="attachment" class="form-control" style="font-size:13px; border-radius:var(--radius-sm);" accept=".jpg,.jpeg,.png,.webp,.pdf,.zip">
          </div>
        </div>

        <div class="p-3 bg-light border-top d-flex align-items-center justify-content-end gap-2">
          <button type="button" class="btn-portal-ghost" data-bs-dismiss="modal">Cancel</button>
          <button type="submit" class="btn-portal-primary">
            Send Message <i class="fas fa-paper-plane ms-1"></i>
          </button>
        </div>
      </form>
    </div>
  </div>
</div>

@push('scripts')
<script>
(function() {
  function pollUnreadBadges() {
    fetch('/customer/portal/tickets/unread-count', {
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
      }
    })
    .then(r => r.json())
    .then(data => {
      // Update ticket list unread badges
      if (data.threads) {
        data.threads.forEach(function(thread) {
          var badge = document.querySelector(
            '[data-ticket-id="' + thread.id + '"] .unread-badge'
          );
          if (badge) {
            badge.textContent = thread.unread;
            badge.style.display = thread.unread > 0 ? 'inline-flex' : 'none';
          }
        });
      }
      // Update global navbar support badge
      var navBadge = document.getElementById('navbar-support-badge');
      if (navBadge) {
        navBadge.style.display = data.total_unread > 0 ? 'block' : 'none';
      }
    })
    .catch(function() {});
  }

  // Poll every 15 seconds
  setInterval(pollUnreadBadges, 15000);
  // Also run immediately on page load
  pollUnreadBadges();
})();
</script>
@endpush

@endsection
