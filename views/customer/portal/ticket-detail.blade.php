@extends('customer.portal.layout')

@section('title', 'Chat #' . $ticket->id . ' — XSITE Customer Portal')

@section('portal-content')

@php
  $isActive   = in_array($ticket->status, ['open', 'in_progress']);
  $vendorObj  = $ticket->vendor;
  $vendorName = $vendorObj?->vendorProfile?->brand_name ?? ($vendorObj?->name ?? 'Vendor Support');
  $vendorInitials = strtoupper(substr($vendorName, 0, 2));
  $productTitle = $ticket->orderItem?->product?->title
                ?? ($ticket->order?->orderItems?->first()?->product?->title ?? 'Digital Asset');
  $orderNum   = $ticket->order?->order_number ?? ($ticket->orderItem?->order?->order_number ?? null);
@endphp

{{-- Top Back Navigation Bar --}}
<div class="d-flex align-items-center justify-content-between mb-3">
  <a href="{{ route('customer.portal.tickets') }}" class="btn-back-link">
    <i class="fas fa-arrow-left"></i> Back to Messages
  </a>
  <span class="text-muted small">Ticket #{{ $ticket->id }}</span>
</div>

<div class="chat-portal-card mb-4">
  
  {{-- Modern Deep Navy Header Banner --}}
  <div class="chat-portal-header">
    <div class="d-flex align-items-center gap-3">
      <div class="chat-vendor-avatar">
        {{ $vendorInitials }}
        <span class="chat-status-pulse"></span>
      </div>
      <div>
        <div class="d-flex align-items-center gap-2">
          <h3 class="chat-vendor-title">{{ $vendorName }}</h3>
          <i class="fas fa-check-circle text-primary ms-1" style="font-size:14px;" title="Verified Vendor"></i>
        </div>
        <div class="chat-vendor-sub">
          <span class="text-truncate d-inline-block" style="max-width:220px;">Re: {{ $productTitle }}</span>
          @if($orderNum)
            &bull; <span class="badge bg-white bg-opacity-10 text-white font-monospace" style="font-size:11px;">Order #{{ $orderNum }}</span>
          @endif
        </div>
      </div>
    </div>

    <div class="d-flex align-items-center gap-2 mt-2 mt-sm-0">
      <span class="chat-status-badge {{ $isActive ? 'status-active' : 'status-resolved' }}">
        {{ $isActive ? '● Live Support Chat' : '✓ Resolved' }}
      </span>
    </div>
  </div>

  {{-- Message Thread Canvas --}}
  <div class="chat-thread-canvas" id="chatThreadContainer">
    
    {{-- Subject Header Notice --}}
    <div class="text-center my-3">
      <span class="chat-date-divider">
        Subject: {{ $ticket->subject }} &bull; Opened {{ $ticket->created_at->format('M d, Y') }}
      </span>
    </div>

    {{-- Initial Ticket Message (Customer) --}}
    <div class="chat-msg-row msg-customer">
      <div class="chat-msg-meta">You</div>
      <div class="bubble-customer">
        {!! nl2br(e(trim($ticket->body))) !!}

        @if($ticket->attachment_path)
          <div class="chat-attachment-pill mt-2">
            <i class="fas fa-paperclip"></i>
            <span class="text-truncate" style="max-width:180px;">Attachment</span>
            <a href="{{ xsite_asset($ticket->attachment_path) }}" target="_blank" class="ms-auto btn-attach-download">
              View <i class="fas fa-external-link-alt ms-1"></i>
            </a>
          </div>
        @endif

        <div class="chat-time-tag customer-time">
          {{ $ticket->created_at->format('h:i A') }} &bull; Delivered
        </div>
      </div>
    </div>

    {{-- Thread Replies Loop --}}
    @foreach($ticket->replies as $reply)
      @continue($reply->is_internal) {{-- Strictly hide internal staff notes from customers --}}

      @php
        $isCustomerSender = ((int)$reply->user_id === (int)Auth::id()) && !$reply->is_staff;
      @endphp

      <div class="chat-msg-row {{ $isCustomerSender ? 'msg-customer' : 'msg-vendor' }}">
        <div class="chat-msg-meta">
          {{ $isCustomerSender ? 'You' : $vendorName }}
        </div>

        <div class="{{ $isCustomerSender ? 'bubble-customer' : 'bubble-vendor' }}">
          {!! nl2br(e(trim($reply->body))) !!}

          @if($reply->attachment_path)
            <div class="chat-attachment-pill {{ $isCustomerSender ? 'attach-customer' : 'attach-vendor' }} mt-2">
              <i class="fas fa-paperclip"></i>
              <span class="text-truncate" style="max-width:180px;">Attached Document</span>
              <a href="{{ xsite_asset($reply->attachment_path) }}" target="_blank" class="ms-auto btn-attach-download">
                Open <i class="fas fa-external-link-alt ms-1"></i>
              </a>
            </div>
          @endif

          <div class="chat-time-tag {{ $isCustomerSender ? 'customer-time' : 'vendor-time' }}">
            {{ $reply->created_at->format('h:i A') }}
          </div>
        </div>
      </div>
    @endforeach

  </div>

  {{-- Floating Chat Input Form --}}
  <form method="POST" action="{{ route('customer.portal.tickets.reply', $ticket->id) }}" enctype="multipart/form-data" id="chatReplyForm">
    @csrf
    
    {{-- Selected Attachment Preview Pill --}}
    <div id="attachmentPreviewPill" class="px-4 py-2 bg-light border-top d-none align-items-center justify-content-between">
      <span class="badge bg-indigo-subtle text-indigo border border-indigo-subtle" style="font-size:12px;" id="attachmentFileName">
        <i class="fas fa-paperclip me-1"></i> File selected
      </span>
      <button type="button" class="btn-close" style="font-size:10px;" onclick="removeAttachment()"></button>
    </div>

    <div class="chat-floating-bar">
      {{-- Attachment Paperclip Trigger --}}
      <label for="replyAttachmentInput" class="btn-attach-trigger" title="Attach image or file">
        <i class="fas fa-paperclip"></i>
      </label>
      <input type="file" id="replyAttachmentInput" name="attachment" class="d-none" accept=".jpg,.jpeg,.png,.webp,.pdf,.zip" onchange="handleFileSelected(this)">

      {{-- Auto-resizing Textarea --}}
      <textarea name="body" id="replyInputTextarea" class="chat-input-textarea" placeholder="Type a message to vendor..." rows="1" required></textarea>

      {{-- Circular Gradient Send Button --}}
      <button type="submit" id="btnSendReply" class="btn-chat-send" disabled title="Send Message">
        <i class="fas fa-paper-plane"></i>
      </button>
    </div>
  </form>

</div>

@endsection

@push('scripts')
<script>
  document.addEventListener('DOMContentLoaded', function() {
    const chatThread = document.getElementById('chatThreadContainer');
    if (chatThread) {
      chatThread.scrollTop = chatThread.scrollHeight;
    }

    const replyInput = document.getElementById('replyInputTextarea');
    const sendBtn = document.getElementById('btnSendReply');
    const replyForm = document.getElementById('chatReplyForm');

    if (replyInput && sendBtn) {
      replyInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';

        const hasText = this.value.trim().length > 0;
        sendBtn.disabled = !hasText;
      });

      // Submit on Enter key (Shift+Enter for newline)
      replyInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          if (this.value.trim().length > 0) {
            submitReplyForm();
          }
        }
      });
    }

    if (replyForm) {
      replyForm.addEventListener('submit', function(e) {
        e.preventDefault();
        submitReplyForm();
      });
    }

    function submitReplyForm() {
      if (!replyForm) return;
      const formData = new FormData(replyForm);
      const textVal = replyInput.value.trim();
      if (!textVal && (!replyForm.attachment || !replyForm.attachment.files.length)) return;

      sendBtn.disabled = true;
      sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

      fetch(replyForm.action, {
        method: 'POST',
        body: formData,
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Accept': 'application/json'
        }
      })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.reply) {
          appendMessageBubble(data.reply);
          replyInput.value = '';
          replyInput.style.height = 'auto';
          removeAttachment();
          if (chatThread) {
            chatThread.scrollTop = chatThread.scrollHeight;
          }
        } else if (data.message) {
          alert(data.message);
        }
      })
      .catch(err => {
        console.error('Reply error:', err);
        // Fallback to standard submit if fetch fails
        replyForm.submit();
      })
      .finally(() => {
        sendBtn.disabled = replyInput.value.trim().length === 0;
        sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
      });
    }

    function appendMessageBubble(reply) {
      if (!chatThread) return;
      const row = document.createElement('div');
      row.className = 'chat-msg-row msg-customer';

      let attachHtml = '';
      if (reply.attachment_url) {
        attachHtml = `
          <div class="chat-attachment-pill attach-customer mt-2">
            <i class="fas fa-paperclip"></i>
            <span class="text-truncate" style="max-width:180px;">Attached Document</span>
            <a href="${reply.attachment_url}" target="_blank" class="ms-auto btn-attach-download">
              Open <i class="fas fa-external-link-alt ms-1"></i>
            </a>
          </div>
        `;
      }

      const escapedBody = reply.body.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");

      row.innerHTML = `
        <div class="chat-msg-meta">You</div>
        <div class="bubble-customer">
          ${escapedBody}
          ${attachHtml}
          <div class="chat-time-tag customer-time">
            ${reply.created_at_formatted} &bull; Sent
          </div>
        </div>
      `;

      chatThread.appendChild(row);
    }
  });

  function handleFileSelected(input) {
    if (input.files && input.files[0]) {
      const name = input.files[0].name;
      const pill = document.getElementById('attachmentPreviewPill');
      const label = document.getElementById('attachmentFileName');
      if (pill && label) {
        label.innerHTML = '<i class="fas fa-paperclip me-1"></i> ' + name;
        pill.classList.remove('d-none');
        pill.classList.add('d-flex');
      }
      const sendBtn = document.getElementById('btnSendReply');
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  function removeAttachment() {
    const input = document.getElementById('replyAttachmentInput');
    const pill = document.getElementById('attachmentPreviewPill');
    if (input) input.value = '';
    if (pill) {
      pill.classList.remove('d-flex');
      pill.classList.add('d-none');
    }
  }
</script>
@endpush

