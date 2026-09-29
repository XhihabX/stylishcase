@extends('customer.layout')
@section('title', 'My Downloads')

@section('customer_content')
<div class="card bg-white border-0 shadow-sm rounded-4">
    <div class="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
        <h5 class="mb-0 fw-bold" style="color: #0F1B4C;"><i class="fas fa-cloud-download-alt me-2 text-primary"></i>My Downloads</h5>
    </div>
    
    <div class="card-body p-4">
        @if($orderItems->isEmpty())
            <div class="text-center py-5">
                <div style="width: 64px; height: 64px; background: rgba(79,70,229,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
                    <i class="fas fa-box-open fs-3" style="color: #4F46E5;"></i>
                </div>
                <h5 class="fw-bold" style="color: #0F1B4C;">No Downloads Yet</h5>
                <p class="text-muted mb-4">You haven't purchased any digital items yet.</p>
                <a href="{{ route('home') }}" class="btn btn-primary px-4 border-0" style="background: #4F46E5;">Browse Marketplace</a>
            </div>
        @else
            <div class="row g-4">
                @foreach($orderItems as $item)
                    @php
                        $product = $item->product;
                        $variant = $item->variant;
                        $delivery = $item->delivery;
                        $image = $product->images->where('is_primary', true)->first();
                        
                        $files = [];
                        if ($delivery && $delivery->delivery_type === 'download') {
                            $content = is_string($delivery->delivered_content) ? json_decode($delivery->delivered_content, true) : $delivery->delivered_content;
                            if (is_array($content)) {
                                $files = $content;
                            }
                        }
                    @endphp
                    
                    <div class="col-md-6 col-lg-4">
                        <div class="card h-100 shadow-sm rounded-4 border" style="transition: transform 0.2s; overflow: hidden; border-color: #E2E8F0 !important;">
                            @if($image)
                                <div style="height: 160px; overflow: hidden; background: #F8FAFC;" class="d-flex align-items-center justify-content-center">
                                    <img src="{{ asset($image->path) }}" alt="{{ $product->title }}" class="img-fluid" style="object-fit: cover; width: 100%; height: 100%;">
                                </div>
                            @else
                                <div style="height: 160px; background: #EEF2FF;" class="d-flex align-items-center justify-content-center">
                                    <i class="fas fa-image text-primary opacity-50" style="font-size: 40px;"></i>
                                </div>
                            @endif
                            
                            <div class="card-body p-4">
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    <span class="badge bg-primary bg-opacity-10 text-primary" style="font-size: 11px;">Order #{{ $item->order->order_number }}</span>
                                    @if($product->version)
                                        <span class="badge bg-secondary" style="font-size: 11px;"><i class="fas fa-tag me-1"></i>{{ $product->version }}</span>
                                    @endif
                                </div>
                                
                                <h6 class="fw-bold text-truncate mb-1" style="color: #0F1B4C;" title="{{ $product->title }}">
                                    {{ $product->title }}
                                </h6>
                                
                                @if($variant)
                                    <p class="text-muted mb-3" style="font-size: 12px;">
                                        <i class="fas fa-layer-group me-1"></i> {{ $variant->name }}
                                    </p>
                                @endif

                                @if($product->compatibility)
                                    <div class="mb-3 pb-3 border-bottom" style="font-size: 12px; color: #64748B;">
                                        <strong><i class="fas fa-laptop-code me-1"></i> Compatibility:</strong><br>
                                        {{ is_array($product->compatibility) ? implode(', ', $product->compatibility) : $product->compatibility }}
                                    </div>
                                @else
                                    <div class="mb-3 pb-3 border-bottom"></div>
                                @endif

                                @if(!empty($files))
                                    @foreach($files as $file)
                                        <a href="{{ $file['url'] ?? '#' }}" class="btn text-white w-100 fw-bold shadow-sm mb-2" style="background: #4F46E5; border: none; font-size: 14px;">
                                            <i class="fas fa-download me-2"></i> Download {{ $file['label'] ?? 'File' }}
                                        </a>
                                    @endforeach
                                    @if($delivery->download_limit)
                                        <div class="text-center text-muted mt-2" style="font-size: 11px;">
                                            {{ $delivery->download_count ?? 0 }} of {{ $delivery->download_limit }} downloads used
                                        </div>
                                    @endif
                                @else
                                    <button class="btn btn-secondary w-100 fw-bold disabled" style="font-size: 14px;">
                                        <i class="fas fa-times me-2"></i> File Unavailable
                                    </button>
                                @endif
                            </div>
                        </div>
                    </div>
                @endforeach
            </div>
            
            <div class="mt-4 d-flex justify-content-center">
                {{ $orderItems->links('pagination::bootstrap-5') }}
            </div>
        @endif
    </div>
</div>
@endsection
