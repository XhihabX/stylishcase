@extends('customer.layout')
@section('page_title', 'Order Details')

@section('customer_content')
<div class="mb-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
    <div>
        <a href="{{ route('customer.orders.index') }}" class="text-muted text-decoration-none mb-2 d-inline-block" style="font-size: 13px; font-weight: 600;">
            <i class="fas fa-arrow-left me-1"></i> Back to Orders
        </a>
        <h4 class="fw-bold mb-1" style="color: #0F1B4C;">Order #{{ $order->order_number }}</h4>
        <div class="text-muted" style="font-size: 13px;">Placed on {{ $order->created_at->format('M d, Y h:i A') }}</div>
    </div>
    <div>
        @php
            $badgeClasses = [
                'pending'   => 'bg-warning text-dark',
                'paid'      => 'bg-primary text-white',
                'delivered' => 'bg-success text-white',
                'failed'    => 'bg-danger text-white',
                'refunded'  => 'bg-secondary text-white',
                'cancelled' => 'bg-dark text-white',
                'expired'   => 'bg-dark text-white'
            ];
            $statusClass = $badgeClasses[$order->status] ?? 'bg-secondary text-white';
        @endphp
        <span class="badge {{ $statusClass }}" style="font-weight:700; padding:8px 16px; border-radius:8px; letter-spacing:0.5px; text-transform:uppercase; font-size:12px;">
            {{ $order->status }}
        </span>
    </div>
</div>

@if(in_array($order->status, ['paid', 'delivered']) && !$order->refund)
    <div class="alert mb-4 bg-white shadow-sm" style="border: 1px solid #E2E8F0; border-radius: 12px; display: flex; justify-content: space-between; align-items: center;">
        <div>
            <h6 class="mb-1 fw-bold" style="color: #0F1B4C;"><i class="fas fa-undo-alt me-2" style="color: #4F46E5;"></i>Need a refund?</h6>
            <div class="text-muted" style="font-size: 13px;">If there is an issue with your purchase, you can request a refund.</div>
        </div>
        <a href="{{ url('/customer/orders/'.$order->order_number.'/refund') }}" class="btn btn-sm text-white" style="background: #4F46E5; font-weight: 600; padding: 6px 14px; border-radius: 6px;">
            Request Refund
        </a>
    </div>
@elseif($order->refund)
    <div class="alert mb-4" style="background: rgba(139, 92, 246, 0.1); border: 1px solid rgba(139, 92, 246, 0.2); border-radius: 12px;">
        <h6 class="mb-1 fw-bold" style="color: #8B5CF6;"><i class="fas fa-info-circle me-2"></i>Refund Requested</h6>
        <div style="font-size: 13px; color: #7C3AED;">Your refund request is currently: <strong>{{ $order->refund->status }}</strong></div>
    </div>
@endif

<div class="card bg-white border-0 shadow-sm rounded-4 mb-4">
    <div class="card-header bg-white border-bottom py-3 px-4">
        <h6 class="mb-0 fw-bold" style="color: #0F1B4C;">Order Items & Delivery Details</h6>
    </div>
    <div class="card-body p-0">
        @foreach($order->items as $item)
            @php 
                $product = $item->product; 
                $delivery = $item->delivery;
            @endphp
            <div class="p-4 {{ !$loop->last ? 'border-bottom' : '' }}">
                <div class="row g-4">
                    <div class="col-md-7">
                        <div class="d-flex gap-3">
                            @if($product && $product->images->count() > 0)
                                <img src="{{ asset($product->images->first()->path) }}" alt="{{ $product->title }}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 1px solid #E2E8F0;">
                            @else
                                <div style="width: 80px; height: 80px; background: #F8FAFC; border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 1px solid #E2E8F0;">
                                    <i class="fas fa-image text-muted fs-4"></i>
                                </div>
                            @endif
                            <div>
                                <h6 class="fw-bold mb-1" style="color: #0F1B4C;">{{ $product ? $product->title : 'Unknown Product' }}</h6>
                                <div class="text-muted mb-2" style="font-size: 12px;">Sold by: {{ $item->vendor ? $item->vendor->vendorProfile->brand_name ?? $item->vendor->name : 'Unknown' }}</div>
                                <div class="fw-bold mb-2" style="color: #0F1B4C;">${{ number_format($item->price, 2) }}</div>
                                
                                <div class="d-flex gap-2 flex-wrap">
                                    <a href="{{ route('customer.tickets.create', ['order_item_id' => $item->id]) }}" class="btn btn-sm btn-outline-secondary" style="font-size: 12px; font-weight: 500;">
                                        <i class="fas fa-life-ring me-1"></i> Open Ticket
                                    </a>
                                    @if($order->status === 'delivered' && $product)
                                        @php
                                            $hasReviewed = \App\Models\Review::where('product_id', $product->id)->where('customer_id', auth()->id())->exists();
                                        @endphp
                                        @if(!$hasReviewed)
                                            <button type="button" class="btn btn-sm btn-outline-primary" style="font-size: 12px; font-weight: 500;" data-bs-toggle="modal" data-bs-target="#reviewModal-{{ $product->id }}">
                                                <i class="fas fa-star me-1"></i> Leave a Review
                                            </button>
                                        @else
                                            <span class="badge bg-light text-success border border-success" style="font-size: 11px; padding: 6px 10px;">
                                                <i class="fas fa-check-circle me-1"></i> Reviewed
                                            </span>
                                        @endif
                                    @endif
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-5">
                        @if($order->status === 'delivered' && $delivery)
                            
                            @if($delivery->delivery_type === 'license_key')
                                <div class="p-3 rounded bg-light border">
                                    <div class="text-muted mb-2" style="font-size: 12px; font-weight: 600; text-transform: uppercase;">Your License Key:</div>
                                    <div class="d-flex flex-column gap-2">
                                        @php
                                            $content = is_string($delivery->delivered_content) ? json_decode($delivery->delivered_content, true) : $delivery->delivered_content;
                                            $keys = $content['keys'] ?? (isset($content['key']) ? [$content['key']] : []);
                                            $instructions = $content['instructions'] ?? '';
                                        @endphp
                                        @foreach($keys as $idx => $k)
                                            <div class="d-flex gap-2">
                                                <code class="form-control bg-white text-success border-0 text-break" id="key-{{ $item->id }}-{{ $idx }}" readonly>{{ $k }}</code>
                                                <button class="btn btn-sm btn-outline-secondary" onclick="navigator.clipboard.writeText(document.getElementById('key-{{ $item->id }}-{{ $idx }}').innerText); this.innerHTML='<i class=\'fas fa-check\'></i>'; setTimeout(() => this.innerHTML='<i class=\'fas fa-copy\'></i>', 2000);" title="Copy to clipboard">
                                                    <i class="fas fa-copy"></i>
                                                </button>
                                            </div>
                                        @endforeach
                                        @if($instructions)
                                            <div class="mt-2 text-muted" style="font-size: 13px;">{!! nl2br(e($instructions)) !!}</div>
                                        @endif
                                    </div>
                                </div>
                            
                            @elseif($delivery->delivery_type === 'account_credentials')
                                <div class="p-3 rounded bg-light border">
                                    <div class="text-muted mb-2" style="font-size: 12px; font-weight: 600; text-transform: uppercase;">Your Account Credentials:</div>
                                    <div class="d-flex flex-column gap-2">
                                        @php
                                            $content = is_string($delivery->delivered_content) ? json_decode($delivery->delivered_content, true) : $delivery->delivered_content;
                                            $creds = $content['credentials'] ?? [];
                                            if(!is_array($creds)) $creds = [$creds];
                                            $instructions = $content['instructions'] ?? '';
                                        @endphp
                                        @foreach($creds as $idx => $cred)
                                            <div class="d-flex gap-2">
                                                <textarea class="form-control bg-white text-success border-0" id="cred-{{ $item->id }}-{{ $idx }}" rows="3" readonly style="font-family: monospace; font-size: 13px;">{{ $cred }}</textarea>
                                                <button class="btn btn-sm btn-outline-secondary h-100" onclick="navigator.clipboard.writeText(document.getElementById('cred-{{ $item->id }}-{{ $idx }}').value); this.innerHTML='<i class=\'fas fa-check\'></i>'; setTimeout(() => this.innerHTML='<i class=\'fas fa-copy\'></i>', 2000);" title="Copy to clipboard">
                                                    <i class="fas fa-copy"></i>
                                                </button>
                                            </div>
                                        @endforeach
                                        @if($instructions)
                                            <div class="mt-2 text-muted" style="font-size: 13px;">{!! nl2br(e($instructions)) !!}</div>
                                        @endif
                                    </div>
                                </div>
                            
                            @elseif($delivery->delivery_type === 'download')
                                <div class="p-3 rounded text-center bg-light border">
                                    @php
                                        $files = is_string($delivery->delivered_content) ? json_decode($delivery->delivered_content, true) : $delivery->delivered_content;
                                    @endphp
                                    @if(is_array($files))
                                        @foreach($files as $file)
                                            <a href="{{ $file['url'] ?? '#' }}" class="btn text-white d-inline-block w-100 mb-2" style="background: #4F46E5;">
                                                <i class="fas fa-download me-2"></i> Download {{ $file['label'] ?? 'File' }}
                                            </a>
                                        @endforeach
                                    @endif
                                    
                                    @if($delivery->download_limit)
                                        <div class="text-muted mt-2" style="font-size: 11px;">
                                            {{ $delivery->download_count ?? 0 }} of {{ $delivery->download_limit }} downloads used
                                        </div>
                                    @endif
                                </div>

                            @elseif($delivery->delivery_type === 'access_link')
                                <div class="p-3 rounded text-center bg-light border">
                                    @php
                                        $content = is_string($delivery->delivered_content) ? json_decode($delivery->delivered_content, true) : $delivery->delivered_content;
                                        $link = $content['link'] ?? '#';
                                        $password = $content['password'] ?? '';
                                        $instructions = $content['instructions'] ?? '';
                                    @endphp
                                    <a href="{{ $link }}" target="_blank" class="btn text-white d-inline-block w-100 mb-2" style="background: #4F46E5;">
                                        <i class="fas fa-external-link-alt me-2"></i> Access Link
                                    </a>
                                    @if($password)
                                        <div class="text-muted mt-2" style="font-size: 12px;">
                                            Password: <code>{{ $password }}</code>
                                        </div>
                                    @endif
                                    @if($instructions)
                                        <div class="mt-2 text-muted text-start" style="font-size: 13px;">{!! nl2br(e($instructions)) !!}</div>
                                    @endif
                                </div>
                                
                            @elseif($delivery->delivery_type === 'manual')
                                <div class="p-3 rounded bg-light border">
                                    <div class="text-muted mb-2" style="font-size: 12px; font-weight: 600; text-transform: uppercase;">Delivery Details:</div>
                                    @php
                                        $content = is_string($delivery->delivered_content) ? json_decode($delivery->delivered_content, true) : $delivery->delivered_content;
                                        $manualData = is_array($content) && isset($content['message']) ? $content['message'] : (is_string($content) ? $content : 'Delivery completed.');
                                    @endphp
                                    <div class="text-dark" style="font-size: 14px;">{!! nl2br(e($manualData)) !!}</div>
                                </div>
                            @else
                                <div class="text-muted">Delivery data available in unexpected format.</div>
                            @endif
                            
                        @elseif($order->status === 'pending' || $order->status === 'paid')
                            <div class="p-4 rounded text-center h-100 d-flex flex-column justify-content-center bg-light" style="border: 1px dashed #CBD5E1;">
                                <i class="fas fa-hourglass-half text-muted fs-4 mb-2"></i>
                                <div class="fw-bold" style="color: #0F1B4C; font-size: 14px;">Vendor is preparing your delivery</div>
                                <div class="text-muted" style="font-size: 12px;">You will be notified once it's ready.</div>
                            </div>
                        @else
                            <div class="text-muted">Delivery not available.</div>
                        @endif
                    </div>
                </div>
            </div>
        @endforeach
    </div>
</div>

<div class="row g-4">
    <div class="col-md-6">
        <div class="card bg-white border-0 shadow-sm rounded-4 h-100">
            <div class="card-header bg-white border-bottom py-3 px-4">
                <h6 class="mb-0 fw-bold" style="color: #0F1B4C;">Order Summary</h6>
            </div>
            <div class="card-body p-4">
                <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted">Subtotal</span>
                    <span class="text-dark fw-medium">${{ number_format($order->total_amount, 2) }}</span>
                </div>
                @if($order->coupon_discount > 0)
                <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted">Discount</span>
                    <span class="text-success">-${{ number_format($order->coupon_discount, 2) }}</span>
                </div>
                @endif
                <hr>
                <div class="d-flex justify-content-between">
                    <span class="fw-bold" style="color: #0F1B4C;">Total Paid</span>
                    <span class="fw-bold fs-5" style="color: #0F1B4C;">${{ number_format($order->total_amount, 2) }}</span>
                </div>
            </div>
        </div>
    </div>
    
    <div class="col-md-6">
        <div class="card bg-white border-0 shadow-sm rounded-4 h-100">
            <div class="card-header bg-white border-bottom py-3 px-4">
                <h6 class="mb-0 fw-bold" style="color: #0F1B4C;">Customer Details</h6>
            </div>
            <div class="card-body p-4">
                <div class="mb-3">
                    <div class="text-muted mb-1" style="font-size: 12px; font-weight: 600; text-transform: uppercase;">Email Address</div>
                    <div class="text-dark fw-medium">{{ $order->customer_email ?? auth()->user()->email }}</div>
                </div>
                <div>
                    <div class="text-muted mb-1" style="font-size: 12px; font-weight: 600; text-transform: uppercase;">Payment Method</div>
                    <div class="text-dark fw-medium">Secured Checkout</div>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Review Modals -->
@foreach($order->items as $item)
    @php 
        $product = $item->product; 
    @endphp
    @if($order->status === 'delivered' && $product)
        @php
            $hasReviewed = \App\Models\Review::where('product_id', $product->id)->where('customer_id', auth()->id())->exists();
        @endphp
        @if(!$hasReviewed)
        <div class="modal fade" id="reviewModal-{{ $product->id }}" tabindex="-1" aria-labelledby="reviewModalLabel-{{ $product->id }}" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content border-0 rounded-4 shadow">
                    <div class="modal-header border-bottom-0 pb-0">
                        <h5 class="modal-title fw-bold" id="reviewModalLabel-{{ $product->id }}" style="color: #0F1B4C;">Review {{ $product->title }}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <form action="{{ url('/products/'.$product->id.'/reviews') }}" method="POST">
                        @csrf
                        <div class="modal-body p-4">
                            <div class="mb-3">
                                <label class="form-label fw-bold text-dark" style="font-size: 14px;">Rating</label>
                                <div class="rating-select d-flex gap-2" style="color: #EAB308; font-size: 24px; cursor: pointer;">
                                    <i class="far fa-star rating-star" data-val="1"></i>
                                    <i class="far fa-star rating-star" data-val="2"></i>
                                    <i class="far fa-star rating-star" data-val="3"></i>
                                    <i class="far fa-star rating-star" data-val="4"></i>
                                    <i class="far fa-star rating-star" data-val="5"></i>
                                </div>
                                <input type="hidden" name="rating" class="rating-input" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label fw-bold text-dark" style="font-size: 14px;">Your Review</label>
                                <textarea name="body" class="form-control bg-light border-0 rounded-3" rows="4" placeholder="What did you think about this product?" required style="font-size: 14px;"></textarea>
                            </div>
                        </div>
                        <div class="modal-footer border-top-0 pt-0">
                            <button type="button" class="btn btn-light rounded-3 fw-medium" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn btn-primary rounded-3 fw-medium px-4" style="background: #4F46E5; border: none;">Submit Review</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
        @endif
    @endif
@endforeach

@endsection

@push('scripts')
<script>
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.rating-select').forEach(container => {
        const stars = container.querySelectorAll('.rating-star');
        const input = container.nextElementSibling;
        
        stars.forEach(star => {
            star.addEventListener('mouseover', function() {
                const val = parseInt(this.getAttribute('data-val'));
                stars.forEach(s => {
                    if(parseInt(s.getAttribute('data-val')) <= val) {
                        s.classList.remove('far');
                        s.classList.add('fas');
                    } else {
                        s.classList.remove('fas');
                        s.classList.add('far');
                    }
                });
            });
            
            star.addEventListener('click', function() {
                const val = parseInt(this.getAttribute('data-val'));
                input.value = val;
                container.setAttribute('data-selected', val);
            });
        });
        
        container.addEventListener('mouseout', function() {
            const selectedVal = parseInt(container.getAttribute('data-selected')) || 0;
            stars.forEach(s => {
                if(parseInt(s.getAttribute('data-val')) <= selectedVal) {
                    s.classList.remove('far');
                    s.classList.add('fas');
                } else {
                    s.classList.remove('fas');
                    s.classList.add('far');
                }
            });
        });
    });
});
</script>
@endpush
