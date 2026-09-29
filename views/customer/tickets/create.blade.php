@extends('layouts.main')

@section('title', 'Open Support Ticket | XSITE')

@section('content')
<div class="container py-5" style="max-width:1000px;">
    @include('customer.partials.nav', ['title' => 'Open Support Ticket'])

    @if($errors->any())
        <div class="alert rounded-3 border-0 fw-medium mb-4 p-3" style="background:#FEF2F2;border-left:3px solid #EF4444!important;">
            <div class="fw-bold mb-1" style="color:#DC2626;font-size:13px;"><i class="fas fa-exclamation-circle me-1"></i> Please fix the following:</div>
            <ul class="mb-0 ps-3" style="font-size:12.5px;color:#DC2626;">
                @foreach($errors->all() as $error)
                    <li>{{ $error }}</li>
                @endforeach
            </ul>
        </div>
    @endif

    <div class="row g-4">
        <div class="col-lg-8">
            <div class="card border-0 shadow-sm rounded-4 overflow-hidden" style="background:#fff;">
                <div class="card-header bg-white border-bottom py-3 px-4">
                    <h5 class="mb-0 fw-bold" style="color:#0F1B4C;"><i class="fas fa-life-ring me-2" style="color:#4F46E5;"></i>Open a New Support Ticket</h5>
                    <p class="text-muted mb-0 mt-1" style="font-size:13px;">Tickets must be linked to a specific purchase.</p>
                </div>
                <div class="card-body p-4">
                    @if($orders->count() > 0)
                        <form action="/customer/tickets" method="POST">
                            @csrf
                            <div class="mb-4">
                                <label class="form-label fw-semibold" style="font-size:13px;color:#374151;">Select Product / Item <span class="text-danger">*</span></label>
                                <select name="order_item_id" class="form-select" style="border-radius:10px;border-color:#E5E7EB;padding:10px 14px;font-size:13.5px;" required>
                                    <option value="">-- Choose the specific product you need help with --</option>
                                    @foreach($orders as $order)
                                        <optgroup label="Order #{{ $order->order_number ?? $order->id }} ({{ $order->created_at->format('M d, Y') }})">
                                            @foreach($order->items as $item)
                                                <option value="{{ $item->id }}" {{ old('order_item_id', request('order_item_id')) == $item->id ? 'selected' : '' }}>
                                                    {{ $item->product->title ?? 'Deleted Product' }} 
                                                    (Sold by: {{ $item->vendor->vendorProfile->store_name ?? 'Vendor' }})
                                                </option>
                                            @endforeach
                                        </optgroup>
                                    @endforeach
                                </select>
                            </div>

                            <div class="mb-4">
                                <label class="form-label fw-semibold" style="font-size:13px;color:#374151;">Subject <span class="text-danger">*</span></label>
                                <input type="text" name="subject" class="form-control" style="border-radius:10px;border-color:#E5E7EB;padding:10px 14px;font-size:13.5px;" required placeholder="e.g. License key not working" value="{{ old('subject') }}">
                            </div>

                            <div class="mb-4">
                                <label class="form-label fw-semibold" style="font-size:13px;color:#374151;">Message <span class="text-danger">*</span></label>
                                <textarea name="message" class="form-control" style="border-radius:10px;border-color:#E5E7EB;padding:10px 14px;font-size:13.5px;" rows="6" required placeholder="Describe your issue in detail...">{{ old('message') }}</textarea>
                            </div>

                            <button type="submit" class="btn fw-bold w-100" style="background:linear-gradient(135deg,#4F46E5,#3730A3);color:#fff;border:none;border-radius:10px;padding:12px;font-size:15px;">
                                <i class="fas fa-paper-plane me-2"></i>Submit Support Ticket
                            </button>
                        </form>
                    @else
                        <div class="text-center py-5">
                            <div class="mb-3" style="font-size:40px;opacity:0.2;"><i class="fas fa-box-open"></i></div>
                            <h5 class="fw-bold mb-2" style="color:#0F1B4C;">No purchases found</h5>
                            <p class="text-muted mb-4" style="font-size:13px;">You need to purchase a product before you can open a support ticket.</p>
                            <a href="/" class="btn fw-bold" style="background:linear-gradient(135deg,#4F46E5,#3730A3);color:#fff;border:none;border-radius:10px;padding:10px 24px;font-size:13px;">Explore Marketplace</a>
                        </div>
                    @endif
                </div>
            </div>
        </div>

        <div class="col-lg-4">
            <div class="card border-0 shadow-sm rounded-4 p-4" style="background:#fff;">
                <h6 class="fw-bold mb-3" style="color:#0F1B4C;"><i class="fas fa-info-circle me-2" style="color:#4F46E5;"></i>Tips for Faster Resolution</h6>
                <ul class="list-unstyled mb-0" style="font-size:13px;color:#6B7280;">
                    <li class="mb-3"><i class="fas fa-check text-success me-2"></i>Link your ticket to the correct order</li>
                    <li class="mb-3"><i class="fas fa-check text-success me-2"></i>Include specific error messages or screenshots if possible</li>
                    <li class="mb-3"><i class="fas fa-check text-success me-2"></i>Vendors typically reply within 24 hours</li>
                    <li><i class="fas fa-check text-success me-2"></i>You'll receive a notification email when the vendor replies</li>
                </ul>
            </div>
        </div>
    </div>
</div>
@endsection
