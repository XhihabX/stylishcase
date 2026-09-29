@extends('customer.layout')
@section('page_title', 'Request Refund')

@section('customer_content')
<div class="mb-4">
    <a href="{{ route('customer.orders.show', $order->order_number) }}" class="text-muted text-decoration-none mb-2 d-inline-block" style="font-size: 13px; font-weight: 600;">
        <i class="fas fa-arrow-left me-1"></i> Back to Order Details
    </a>
    <h4 class="text-white mb-1 fw-bold">Request a Refund</h4>
    <div class="text-muted" style="font-size: 13px;">Order #{{ $order->order_number }}</div>
</div>

<div class="row">
    <div class="col-lg-8">
        <div class="vd-card mb-4">
            <div class="vd-card-header">
                <h6 class="mb-0 text-white fw-bold">Refund Form</h6>
            </div>
            <div class="vd-card-body">
                <div class="alert mb-4" style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.2); border-radius: 12px; color: #FCD34D;">
                    <h6 class="mb-1 fw-bold"><i class="fas fa-exclamation-triangle me-2"></i>Important Note</h6>
                    <div style="font-size: 13px;">Refunds are reviewed by admin within 48 hours. Please provide a detailed and valid reason for the refund request.</div>
                </div>

                <form action="{{ url('/customer/orders/'.$order->order_number.'/refund') }}" method="POST">
                    @csrf
                    
                    <div class="mb-4">
                        <label class="form-label text-muted" style="font-size: 13px; font-weight: 600; text-transform: uppercase;">Reason for Refund <span class="text-danger">*</span></label>
                        <textarea name="reason" rows="5" class="form-control" style="background: #0A0F1E; border: 1px solid #1E293B; color: #F1F5F9; border-radius: 8px; padding: 12px;" placeholder="Please describe the issue with this product in detail..." required minlength="20">{{ old('reason') }}</textarea>
                        @error('reason')
                            <div class="text-danger mt-1" style="font-size: 12px;">{{ $message }}</div>
                        @else
                            <div class="text-muted mt-1" style="font-size: 11px;">Minimum 20 characters required.</div>
                        @enderror
                    </div>
                    
                    <div class="d-flex justify-content-end">
                        <button type="submit" class="vd-btn-primary" style="background: #EF4444; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.25);">
                            <i class="fas fa-undo-alt me-2"></i> Submit Refund Request
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    
    <div class="col-lg-4">
        <div class="vd-card">
            <div class="vd-card-header">
                <h6 class="mb-0 text-white fw-bold">Order Summary</h6>
            </div>
            <div class="vd-card-body">
                @foreach($order->items as $item)
                    @php $product = $item->product; @endphp
                    <div class="d-flex gap-3 mb-3 pb-3 {{ !$loop->last ? 'border-bottom' : '' }}" style="border-color: #1E293B !important;">
                        @if($product && $product->images->count() > 0)
                            <img src="{{ asset($product->images->first()->path) }}" alt="{{ $product->title }}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px; border: 1px solid #1E293B;">
                        @else
                            <div style="width: 50px; height: 50px; background: #1E293B; border-radius: 6px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-image text-muted"></i>
                            </div>
                        @endif
                        <div>
                            <div class="text-white mb-1" style="font-size: 13px; font-weight: 600; line-height: 1.3;">{{ $product ? $product->title : 'Unknown Product' }}</div>
                            <div class="text-white fw-bold" style="font-size: 13px;">${{ number_format($item->price, 2) }}</div>
                        </div>
                    </div>
                @endforeach
                
                <div class="mt-2 pt-2 border-top" style="border-color: #1E293B !important;">
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="text-muted fw-bold" style="font-size: 13px;">Total Eligible for Refund:</span>
                        <span class="text-white fw-bold fs-5">${{ number_format($order->total_amount, 2) }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection
