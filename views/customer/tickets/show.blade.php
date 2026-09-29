@extends('layouts.main')

@section('title', 'Ticket #' . $ticket->id . ' | XSITE')

@section('content')

<div class="container py-4 py-md-5" style="max-width:960px;">
    @include('customer.partials.nav', ['title' => 'Ticket #' . $ticket->id])

    @if(session('success'))
        <div class="alert rounded-3 border-0 fw-medium mb-4 p-3 d-flex align-items-center" style="background:#F0FDF4;border-left:3px solid #16A34A!important;">
            <i class="fas fa-check-circle me-2" style="color:#16A34A;font-size:18px;"></i> {{ session('success') }}
        </div>
    @endif

    {{-- Header --}}
    <div class="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-2">
        <div>
            <div class="d-flex align-items-center gap-2 mb-2 flex-wrap">
                <a href="/customer/tickets" class="btn btn-sm btn-light border fw-semibold rounded-3 text-dark px-3 py-1.5" style="font-size:12.5px;">
                    <i class="fas fa-arrow-left me-1"></i> All Tickets
                </a>
                @if($ticket->status == 'open')
                    <span class="badge rounded-pill px-3 py-1.5 fw-semibold bg-primary-subtle text-primary" style="font-size:11.5px;">Open</span>
                @elseif($ticket->status == 'in_progress')
                    <span class="badge rounded-pill px-3 py-1.5 fw-semibold bg-warning-subtle text-warning-emphasis" style="font-size:11.5px;">In Progress</span>
                @elseif($ticket->status == 'resolved')
                    <span class="badge rounded-pill px-3 py-1.5 fw-semibold bg-success-subtle text-success" style="font-size:11.5px;">Resolved</span>
                @else
                    <span class="badge rounded-pill px-3 py-1.5 fw-semibold bg-secondary-subtle text-secondary" style="font-size:11.5px;">Closed</span>
                @endif
            </div>
            <h2 class="fw-bold mb-1 text-dark" style="font-size:20px;">{{ $ticket->subject }}</h2>
            <p class="text-muted mb-0" style="font-size:13px;">
                Support Vendor: <strong class="text-dark">{{ $ticket->vendor->vendorProfile->brand_name ?? 'Marketplace Seller' }}</strong>
                @if($ticket->orderItem) 
                    &bull; Product: <strong class="text-indigo">{{ $ticket->orderItem->product->title ?? 'Digital Product' }}</strong> 
                @elseif($ticket->order_id)
                    &bull; Order <strong class="font-monospace text-dark">#{{ $ticket->order_id }}</strong>
                @endif
            </p>
        </div>
    </div>

    {{-- Mobile-First Chat Card --}}
    <div class="customer-chat-card mb-4">
        {{-- Chat Thread --}}
        <div class="customer-chat-thread" id="customerChatThread">
            @foreach($ticket->replies as $reply)
                @php 
                    $isMe = !$reply->is_staff;
                    $isInternal = $reply->is_internal;
                @endphp

                @if(!$isInternal)
                    @if($isMe)
                        {{-- Customer Self Message (Right Aligned) --}}
                        <div class="customer-msg-item is-me">
                            <div class="customer-msg-meta justify-content-end">
                                <strong>You</strong> &bull; {{ $reply->created_at->format('M d, h:i A') }}
                            </div>
                            <div class="customer-msg-bubble customer-msg-bubble-mine">
                                {!! nl2br(e(trim($reply->body))) !!}
                                @if($reply->attachment_path)
                                    @php 
                                        $ext = strtolower(pathinfo($reply->attachment_path, PATHINFO_EXTENSION)); 
                                        $isImg = in_array($ext, ['jpg', 'jpeg', 'png', 'webp']); 
                                        $fileUrl = xsite_asset($reply->attachment_path); 
                                    @endphp
                                    <div class="mt-2 pt-2 border-top border-white-20">
                                        @if($isImg)
                                            <a href="{{ $fileUrl }}" target="_blank">
                                                <img src="{{ $fileUrl }}" alt="Attachment" style="max-width:100%;border-radius:10px;max-height:220px;border:1px solid rgba(255,255,255,0.2);">
                                            </a>
                                        @else
                                            <a href="{{ $fileUrl }}" target="_blank" class="btn btn-sm btn-outline-light rounded-3 text-decoration-none" style="font-size:11.5px;">
                                                <i class="fas fa-paperclip me-1"></i> Attachment ({{ strtoupper($ext) }})
                                            </a>
                                        @endif
                                    </div>
                                @endif
                            </div>
                        </div>
                    @else
                        {{-- Vendor / Support Team Message (Left Aligned) --}}
                        <div class="customer-msg-item is-staff">
                            <div class="customer-msg-meta justify-content-start">
                                <strong>
                                    @if($reply->user && $reply->user->role === 'super_admin')
                                        🛡️ XSITE Support Team
                                    @else
                                        🏪 {{ $reply->user->vendorProfile->brand_name ?? ($ticket->vendor->vendorProfile->brand_name ?? 'Vendor') }}
                                    @endif
                                </strong>
                                &bull; {{ $reply->created_at->format('M d, h:i A') }}
                            </div>
                            <div class="customer-msg-bubble customer-msg-bubble-staff">
                                {!! nl2br(e(trim($reply->body))) !!}
                                @if($reply->attachment_path)
                                    @php 
                                        $ext = strtolower(pathinfo($reply->attachment_path, PATHINFO_EXTENSION)); 
                                        $isImg = in_array($ext, ['jpg', 'jpeg', 'png', 'webp']); 
                                        $fileUrl = xsite_asset($reply->attachment_path); 
                                    @endphp
                                    <div class="mt-2 pt-2 border-top" style="border-color:#E2E8F0 !important;">
                                        @if($isImg)
                                            <a href="{{ $fileUrl }}" target="_blank">
                                                <img src="{{ $fileUrl }}" alt="Attachment" style="max-width:100%;border-radius:10px;max-height:220px;border:1px solid #CBD5E1;">
                                            </a>
                                        @else
                                            <a href="{{ $fileUrl }}" target="_blank" class="btn btn-sm btn-outline-secondary rounded-3 text-decoration-none" style="font-size:11.5px;">
                                                <i class="fas fa-paperclip me-1"></i> Attachment ({{ strtoupper($ext) }})
                                            </a>
                                        @endif
                                    </div>
                                @endif
                            </div>
                        </div>
                    @endif
                @endif
            @endforeach
        </div>

        {{-- Reply Bar --}}
        @if(!in_array($ticket->status, ['closed']))
            <div class="p-3 bg-white border-top customer-chat-footer-sticky">
                <form action="/customer/tickets/{{ $ticket->id }}/reply" method="POST" enctype="multipart/form-data">
                    @csrf
                    <div class="mb-2">
                        <textarea name="message" class="form-control border-secondary-subtle rounded-3" rows="2" placeholder="Type your response to vendor..." required style="font-size:13.5px; resize:none;"></textarea>
                    </div>
                    <div class="d-flex align-items-center justify-content-between gap-2 flex-wrap">
                        <input type="file" name="attachment" class="form-control form-control-sm border-secondary-subtle" accept=".jpg,.jpeg,.png,.webp,.pdf,.zip" style="max-width: 240px; font-size: 12px;">
                        <button type="submit" class="btn btn-indigo text-white fw-bold px-4 py-2 rounded-3 ms-auto" style="background:#4F46E5; font-size:13px;">
                            <i class="fas fa-paper-plane me-1"></i> Send Reply
                        </button>
                    </div>
                </form>
            </div>
        @else
            <div class="p-3 bg-light border-top text-center text-muted small">
                <i class="fas fa-lock me-1"></i> This ticket has been marked as resolved/closed.
            </div>
        @endif
    </div>
</div>

@push('scripts')
<script>
    // Auto-scroll customer chat thread to bottom
    const customerThread = document.getElementById('customerChatThread');
    if (customerThread) customerThread.scrollTop = customerThread.scrollHeight;
</script>
@endpush
@endsection
