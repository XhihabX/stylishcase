@extends('layouts.main')

@section('title', $product->title . ' | XSITE')

@section('content')
<style>
    body { background-color: #f1f5f9 !important; }
    
    .product-layout { padding: 30px 0 80px; font-family: 'Inter', sans-serif; }
    
    /* Seller Widget */
    .seller-widget {
        border: 1px solid #E2E8F0;
        border-radius: 12px;
        padding: 16px;
        background: #F8FAFC;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 20px;
        width: 100%;
    }
    .seller-avatar {
        width: 44px; height: 44px;
        border-radius: 50%;
        background-color: #e0e7ff;
        color: #4F46E5;
        border: 1px solid #c7d2fe;
        display: flex; align-items: center; justify-content: center;
        font-weight: bold; font-size: 16px;
    }
    .status-dot {
        width: 12px; height: 12px;
        border-radius: 50%;
        border: 2px solid #ffffff;
        position: absolute; bottom: 0; right: 0;
    }

    /* Left: Main Image (Restored full width, uses object-fit to prevent blur without needing an outer box) */
    .main-product-image {
        max-width: 100%;
        width: 100%;
        max-height: 550px;
        margin: 0 auto;
        object-fit: contain;
        background-color: #F8FAFC;
        border: 1px solid #E2E8F0;
        border-radius: 16px;
        display: block;
        box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        transition: opacity 0.3s;
    }

    /* Thumbnails */
    .gallery-thumbs { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 8px; scrollbar-width: none; }
    .gallery-thumbs::-webkit-scrollbar { display: none; }
    .thumb-btn {
        width: 70px; height: 70px; flex-shrink: 0;
        border-radius: 10px; border: 2px solid transparent;
        overflow: hidden; cursor: pointer; transition: all 0.2s;
        background: #F8FAFC; border: 1px solid #E2E8F0; padding: 4px;
    }
    .thumb-btn img { width: 100%; height: 100%; object-fit: contain; border-radius: 6px; }
    .thumb-btn.active { border-color: #4F46E5; box-shadow: 0 4px 12px rgba(79,70,229,0.15); background: white; border-width: 2px; }
    .thumb-btn:hover:not(.active) { border-color: #cbd5e1; }
    
    /* Right: Content */
    .product-title { font-size: 26px; font-weight: 800; color: #0F1B4C; line-height: 1.15; margin: 0 0 12px 0; letter-spacing: -0.5px; }
    
    .rating-text { font-size: 13px; color: #64748B; margin-left: 8px; font-weight: 600; }
    .star-icon { color: #f59e0b; font-size: 14px; }
    
    .short-desc { font-size: 15px; color: #475569; line-height: 1.6; margin-top: 16px; margin-bottom: 24px; }
    
    .price-display { font-size: 40px; font-weight: 800; color: #0F1B4C; margin-bottom: 24px; letter-spacing: -1px; display: flex; align-items: center; flex-wrap: wrap; border-top: 1px solid #E2E8F0; padding-top: 24px; }
    
    /* Variants */
    .variant-label { font-size: 13px; font-weight: 800; color: #0F1B4C; margin-bottom: 12px; display: block; text-transform: uppercase; letter-spacing: 0.5px;}
    .variant-item {
        border: 1px solid #E2E8F0; border-radius: 8px;
        padding: 12px 24px; cursor: pointer; transition: all 0.2s;
        font-weight: 600; color: #475569; background: #ffffff;
        display: inline-block; margin-bottom: 8px; margin-right: 8px;
        font-size: 14px;
    }
    .variant-input:checked + .variant-item { background: #0F1B4C; border-color: #0F1B4C; color: #ffffff; box-shadow: 0 4px 12px rgba(15,27,76,0.15); }
    
    /* Actions Row */
    .qty-selector {
        display: inline-flex; align-items: center; border: 1px solid #E2E8F0; border-radius: 12px;
        height: 48px; background: #ffffff; padding: 0 4px;
    }
    .qty-btn { border: none; background: transparent; width: 40px; height: 100%; font-weight: bold; font-size: 18px; color: #0F1B4C; cursor: pointer; }
    .qty-input { border: none; width: 40px; text-align: center; font-weight: 800; font-size: 15px; color: #0F1B4C; background: transparent; }
    .qty-input:focus { outline: none; }
    
    .btn-buy-now {
        background: #4F46E5; color: #ffffff; border: none; border-radius: 12px;
        height: 54px; padding: 0 32px; font-weight: 700; font-size: 16px; transition: 0.3s;
        box-shadow: 0 4px 14px rgba(79, 70, 229, 0.3);
    }
    .btn-buy-now:hover:not([disabled]) { background: #4338ca; transform: translateY(-2px); box-shadow: 0 6px 20px rgba(79, 70, 229, 0.4); color: #ffffff; }
    
    .btn-add-cart {
        background: #ffffff; color: #0F1B4C; border: 2px solid #0F1B4C; border-radius: 12px;
        height: 54px; padding: 0 32px; font-weight: 700; font-size: 16px; transition: 0.3s;
    }
    .btn-add-cart:hover:not([disabled]) { background: #F8FAFC; color: #0F1B4C; }

    /* Info Sections (Bottom) */
    .bottom-sections { margin-top: 60px; border-top: 1px solid #E2E8F0; padding-top: 60px; }
    .section-title { font-size: 24px; font-weight: 800; color: #0F1B4C; margin-bottom: 24px; letter-spacing: -0.5px; }
    
    /* Formatted Description Styles */
    .formatted-content { font-size: 16px; color: #475569; line-height: 1.7; word-break: break-word; }
    .formatted-content p { margin-bottom: 1rem; }
    .formatted-content h1, .formatted-content h2, .formatted-content h3, .formatted-content h4, .formatted-content h5 { color: #0F1B4C; font-weight: 700; margin-top: 1.5rem; margin-bottom: 1rem; line-height: 1.3; }
    .formatted-content ul, .formatted-content ol { padding-left: 1.5rem; margin-bottom: 1rem; }
    .formatted-content li { margin-bottom: 0.5rem; }
    .formatted-content a { color: #4F46E5; text-decoration: underline; }
    .formatted-content img { max-width: 100%; height: auto; border-radius: 8px; margin: 1rem 0; }

    /* Reviews */
    .review-card { background: #ffffff; border-radius: 16px; padding: 24px; border: 1px solid #E2E8F0; margin-bottom: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
    
    /* Interactive Star Rating */
    .star-rating { direction: rtl; display: inline-flex; }
    .star-rating input[type="radio"] { display: none; }
    .star-rating label { color: #E2E8F0; font-size: 24px; padding: 0 4px; cursor: pointer; transition: color 0.2s; }
    .star-rating input[type="radio"]:checked ~ label,
    .star-rating label:hover,
    .star-rating label:hover ~ label { color: #FBBF24; }
    
    /* Hover Links */
    .hover-dark:hover { color: #0F1B4C !important; }
</style>

<div class="container-fluid px-4 px-xl-5 product-layout">

    {{-- Global Session Alerts --}}
    @if(session('success'))
        <div class="alert alert-success alert-dismissible fade show border-0 shadow-sm rounded-4" role="alert" style="background-color: #d1fae5; color: #065f46;">
            <i class="fas fa-check-circle me-2"></i> {{ session('success') }}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    @endif
    @if(session('error'))
        <div class="alert alert-danger alert-dismissible fade show border-0 shadow-sm rounded-4" role="alert" style="background-color: #fee2e2; color: #991b1b;">
            <i class="fas fa-exclamation-circle me-2"></i> {{ session('error') }}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    @endif
    @if($errors->any())
        <div class="alert alert-danger alert-dismissible fade show border-0 shadow-sm rounded-4" role="alert" style="background-color: #fee2e2; color: #991b1b;">
            <ul class="mb-0">
                @foreach($errors->all() as $error)
                    <li>{{ $error }}</li>
                @endforeach
            </ul>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    @endif

    <!-- Vendor Profile Row (Full Width) -->
    @php
        $vendorId = $product->vendor_id;
        $isOnline = \Illuminate\Support\Facades\Cache::has('vendor-is-online-' . $vendorId);
        $vendorName = $product->vendor?->vendorProfile?->brand_name ?? 'Unknown Vendor';
        $vendorInitials = substr($vendorName, 0, 1);
    @endphp
    <div class="row mb-4">
        <div class="col-12">
            <div class="card border-0 shadow-sm p-3 bg-white w-100 d-flex flex-row align-items-center justify-content-between" style="border-radius: 6px; border: 1px solid #e2e8f0 !important;">
                <div class="d-flex align-items-center gap-3">
                    <div class="seller-avatar rounded-circle d-flex justify-content-center align-items-center text-dark fw-bold border" style="width: 50px; height: 50px; font-size: 20px; background-color: #f1f5f9;">
                        {{ $vendorInitials }}
                    </div>
                    <div>
                        <h5 class="fw-bold mb-0 text-dark" style="font-size: 18px;">{{ $vendorName }}</h5>
                        <small class="text-muted d-flex align-items-center mt-1" id="vendor-status-text-{{ $vendorId }}" style="font-size: 13px;">
                            <i class="fas fa-circle me-1 {{ $isOnline ? 'text-success' : 'text-danger' }}" style="font-size: 8px;" id="vendor-status-icon-{{ $vendorId }}"></i> {{ $isOnline ? 'Online' : 'Offline' }}
                        </small>
                    </div>
                </div>
                <a href="{{ $product->vendor?->vendorProfile ? route('storefront.vendor', $product->vendor->vendorProfile->slug) : '#' }}" class="btn fw-bold px-3 py-1" style="border: 1px solid #94a3b8; border-radius: 6px; font-size: 13px; color: #334155; background: transparent;">View Seller's Profile</a>
            </div>
        </div>
    </div>

    <!-- Layout Split -->
    <div class="row g-4 align-items-start mb-5">
        
        <!-- LEFT COLUMN: Image Gallery (col-lg-4) -->
        <div class="col-12 col-lg-4 d-flex flex-column gap-2">

            <!-- Image Gallery -->
            <div class="card border-0 shadow-sm rounded-4 p-0 bg-white overflow-hidden d-flex justify-content-center align-items-center" style="min-height: 400px; height: 100%;">
                @php $mainImg = $product->images->where('is_primary', true)->first() ?? $product->images->first(); @endphp
                @if($mainImg)
                    <img id="mainImage" class="main-product-image m-0 border-0 shadow-none rounded-0" src="{{ asset($mainImg->path) }}" alt="{{ $product->title }}" style="width: 100%; height: 100%; object-fit: contain; max-height: 550px; background-color: transparent;">
                @else
                    <div class="p-5 text-center d-flex align-items-center justify-content-center" style="height: 100%; width: 100%;">
                        <i class="fas fa-image fs-1 text-muted opacity-25" style="font-size: 6rem !important;"></i>
                    </div>
                @endif
            </div>


        </div>

        <!-- RIGHT COLUMN: Buy Box (col-lg-8) -->
        <div class="col-12 col-lg-8">
            <div class="card border-0 shadow-sm rounded-4 p-4 bg-white sticky-lg-top" style="top: 90px; z-index: 10; border-radius: 6px !important;">
                <h1 class="product-title">{{ $product->title }}</h1>
                
                <div class="d-flex align-items-center">
                    <div class="d-flex gap-1">
                        @for($i = 1; $i <= 5; $i++) <i class="{{ $i <= round($product->averageRating()) ? 'fas' : 'far' }} fa-star star-icon"></i> @endfor
                    </div>
                    <a href="#reviews-section" class="rating-text text-decoration-none hover-dark">{{ $product->reviews->where('status', 'approved')->count() }} Total Reviews</a>
                </div>
                
                <!-- Price -->
                @php
                    $firstVariant = $product->variants->first();
                    $basePrice     = $firstVariant?->price ?? 0;
                    $discountPrice = $firstVariant?->discount_price;
                    $hasDiscount   = $discountPrice && $discountPrice > 0 && $discountPrice < $basePrice;
                    $displayPrice  = $hasDiscount ? $discountPrice : $basePrice;
                    $discountPct   = $hasDiscount ? round((($basePrice - $discountPrice) / $basePrice) * 100) : 0;
                @endphp
                <div class="price-display mt-3 pt-0 border-0 mb-3" style="font-size: 32px;">
                    ${{ number_format($displayPrice, 2) }}
                    @if($hasDiscount)
                        <span class="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 rounded-pill px-2 py-1 ms-2" style="font-size: 12px; font-weight: 700;">SAVE {{ $discountPct }}%</span>
                    @endif
                </div>

                <p class="short-desc mt-0 mb-4">{{ $product->meta_description ?? substr(strip_tags($product->description), 0, 200) . '...' }}</p>



                <form action="/cart/add" method="POST">
                    @csrf
                    <input type="hidden" name="product_id" value="{{ $product->id }}">
                    <input type="hidden" id="form_variant_id" name="variant_id" value="{{ $firstVariant?->id ?? '' }}">
                    
                    @if($product->variants->count() > 1)
                        <div class="mb-4">
                            <span class="variant-label">Select Option</span>
                            <div>
                                @foreach($product->variants as $index => $variant)
                                    <label class="m-0">
                                        <input type="radio" name="ui_variant_selector" value="{{ $variant->id }}" data-price="{{ $variant->price }}" data-discount-price="{{ $variant->discount_price ?? '' }}" class="d-none variant-input" {{ $index === 0 ? 'checked' : '' }} onchange="updateVariant(this)">
                                        <div class="variant-item">{{ $variant->name }}</div>
                                    </label>
                                @endforeach
                            </div>
                        </div>
                    @endif
                    
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4 mt-2">
                        <div class="qty-selector">
                            <button type="button" class="qty-btn" onclick="decreaseQty()">-</button>
                            <input type="number" id="qtyInput" name="quantity" class="qty-input" value="1" min="1" max="{{ $availableStock > 0 ? $availableStock : 1 }}" readonly>
                            <button type="button" class="qty-btn" onclick="increaseQty()">+</button>
                        </div>
                        @if($availableStock == 0)
                            <div class="stock-pill danger fw-bold" style="font-size: 13px;"><i class="fas fa-times-circle me-1"></i> Out of Stock</div>
                        @else
                            <div class="stock-pill success fw-bold" style="font-size: 13px;"><i class="fas fa-check-circle me-1"></i> {{ $availableStock }} Available</div>
                        @endif
                    </div>

                    <div class="d-flex gap-3 mt-3">
                        <button type="submit" class="btn btn-outline-primary flex-grow-1 fw-bold" style="border-radius: 6px; padding: 12px; font-size: 15px; border: 1px solid #4F46E5; color: #4F46E5; background: transparent;"><i class="fas fa-shopping-cart me-2"></i> Add to Cart</button>
                        <button type="submit" formaction="{{ route('checkout.direct') }}" class="btn btn-primary flex-grow-1 fw-bold" style="border-radius: 6px; padding: 12px; font-size: 15px; background-color: #4F46E5; border-color: #4F46E5; color: #fff;"><i class="fas fa-bolt me-2"></i> Get Access</button>
                    </div>
                </form>
            </div>
        </div>
    </div> <!-- END 2 COLUMN LAYOUT -->

    <!-- BOTTOM SECTIONS -->
    <div class="row g-4 mt-2">
        <div class="col-12">
            <div class="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
                <h2 class="section-title" style="font-size: 20px;">Full Description</h2>
                <div class="formatted-content">
                    {!! $product->description !!}
                </div>
            </div>

            <div class="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4" id="reviews-section">
                <h2 class="section-title" style="font-size: 20px;">Customer Reviews ({{ $product->reviews->where('status', 'approved')->count() }})</h2>
                
                @auth
                    @php
                        $hasPurchased = \App\Models\Order::where('customer_id', auth()->id())->whereHas('items', function($q) use ($product) { $q->where('product_id', $product->id); })->whereIn('status', ['paid', 'delivered'])->exists();
                        $hasReviewed = \App\Models\Review::where('product_id', $product->id)->where('customer_id', auth()->id())->exists();
                    @endphp
                    @if($hasPurchased && !$hasReviewed)
                        <div class="mb-4 p-4 rounded-4" style="background-color: #ffffff; border: 1px solid #E2E8F0; box-shadow: 0 4px 12px rgba(0,0,0,0.02);">
                            <h6 class="fw-bold mb-3 text-dark" style="font-size: 16px;">Write a Review</h6>
                            <form action="/products/{{ $product->id }}/reviews" method="POST">
                                @csrf
                                <div class="mb-3">
                                    <label class="form-label text-muted mb-2 d-block" style="font-size: 13px; font-weight: 500;">Your Rating</label>
                                    <div class="star-rating">
                                        <input type="radio" id="star5" name="rating" value="5" required />
                                        <label for="star5" title="5 stars"><i class="fas fa-star"></i></label>
                                        <input type="radio" id="star4" name="rating" value="4" />
                                        <label for="star4" title="4 stars"><i class="fas fa-star"></i></label>
                                        <input type="radio" id="star3" name="rating" value="3" />
                                        <label for="star3" title="3 stars"><i class="fas fa-star"></i></label>
                                        <input type="radio" id="star2" name="rating" value="2" />
                                        <label for="star2" title="2 stars"><i class="fas fa-star"></i></label>
                                        <input type="radio" id="star1" name="rating" value="1" />
                                        <label for="star1" title="1 star"><i class="fas fa-star"></i></label>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <textarea name="body" rows="4" class="form-control" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02); font-size: 14px; padding: 12px;" placeholder="Share your experience with this product..." required></textarea>
                                </div>
                                <button type="submit" class="btn text-white w-100 fw-bold shadow-none" style="background: linear-gradient(135deg, #4F46E5, #7C3AED); padding: 12px; border-radius: 8px; font-size: 15px;">Submit Review</button>
                            </form>
                        </div>
                    @endif
                @endauth

                @php $approvedReviews = $product->reviews->where('status', 'approved'); @endphp
                @if($approvedReviews->count() > 0)
                    @foreach($approvedReviews as $review)
                        <div class="review-card">
                            <div class="d-flex align-items-center justify-content-between mb-3">
                                <div class="d-flex align-items-center gap-2">
                                    <div class="rounded-circle bg-light d-flex justify-content-center align-items-center fw-bold border" style="width: 32px; height: 32px; color: #0F1B4C; font-size: 13px;">
                                        {{ substr($review->customer->name, 0, 1) }}
                                    </div>
                                    <div class="fw-bold text-dark">{{ $review->customer->name }}</div>
                                </div>
                                <span class="text-muted" style="font-size: 12px;">{{ $review->created_at->format('M d, Y') }}</span>
                            </div>
                            <div class="mb-2">
                                @for($i = 1; $i <= 5; $i++) <i class="{{ $i <= $review->rating ? 'fas' : 'far' }} fa-star star-icon" style="font-size: 12px;"></i> @endfor
                            </div>
                            <p class="mb-0 text-dark" style="font-size: 14.5px; line-height: 1.6;">{{ $review->body }}</p>
                            @if($review->vendor_reply)
                            <div class="mt-3 p-3 rounded-3" style="background: #F8FAFC; border-left: 3px solid #4F46E5;">
                                <div style="font-size: 12px; font-weight: 700; color: #4F46E5; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">
                                    <i class="fas fa-reply me-1"></i> Vendor Reply
                                </div>
                                <p class="mb-0 text-dark" style="font-size: 13.5px; line-height: 1.5;">
                                    {{ $review->vendor_reply }}
                                </p>
                            </div>
                            @endif
                        </div>
                    @endforeach
                @else
                    <p class="text-muted">No reviews yet.</p>
                @endif
            </div>
        </div>

{{-- Cross Selling: Related Products --}}
@php
    $relatedProducts = \App\Models\Product::where('category_id', $product->category_id)
        ->where('id', '!=', $product->id)
        ->where('status', 'approved')
        ->limit(4)->get();
@endphp
@if(isset($relatedProducts) && $relatedProducts->count() > 0)
<div class="mt-5 pt-4 border-top">
    <div class="d-flex justify-content-between align-items-center mb-4">
        <h3 class="fw-bold" style="font-size: 1.25rem;">More Like This</h3>
    </div>
    <div class="products-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 24px;">
        @foreach($relatedProducts as $relProduct)
            @include('partials.product-listing', ['product' => $relProduct])
        @endforeach
    </div>
</div>
@endif

<script>
    function updateVariant(radio) {
        var discountPrice = radio.getAttribute('data-discount-price');
        var basePrice = parseFloat(radio.getAttribute('data-price')).toFixed(2);
        var displayPrice = (discountPrice && parseFloat(discountPrice) > 0 && parseFloat(discountPrice) < parseFloat(basePrice))
            ? parseFloat(discountPrice).toFixed(2)
            : basePrice;
        
        var priceHtml = '$' + displayPrice;
        if(discountPrice > 0 && discountPrice < basePrice) {
            var pct = Math.round(((basePrice - discountPrice) / basePrice) * 100);
            priceHtml += ' <span class="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 rounded-pill px-2 py-1 ms-2" style="font-size: 12px; font-weight: 700;">SAVE ' + pct + '%</span>';
        }
        
        document.querySelector('.price-display').innerHTML = priceHtml;
        
        var formVariant = document.getElementById('form_variant_id');
        if(formVariant) formVariant.value = radio.value;
        
        var checkoutVariant = document.getElementById('checkout_variant_id');
        if(checkoutVariant) checkoutVariant.value = radio.value;
    }

    function changeMainImage(src, thumbElement) {
        var mainImg = document.getElementById('mainImage');
        mainImg.style.opacity = 0;
        setTimeout(function() {
            mainImg.src = src;
            mainImg.style.opacity = 1;
        }, 150);

        var thumbs = document.querySelectorAll('.thumb-btn');
        thumbs.forEach(function(el) { el.classList.remove('active'); });
        thumbElement.classList.add('active');
    }

    function increaseQty() {
        var input = document.getElementById('qtyInput');
        if(!input.disabled && parseInt(input.value) < parseInt(input.max)) {
            var newQty = parseInt(input.value) + 1;
            input.value = newQty;
            var checkoutQty = document.getElementById('checkout_quantity');
            if(checkoutQty) checkoutQty.value = newQty;
        }
    }
    function decreaseQty() {
        var input = document.getElementById('qtyInput');
        if(!input.disabled && parseInt(input.value) > parseInt(input.min)) {
            var newQty = parseInt(input.value) - 1;
            input.value = newQty;
            var checkoutQty = document.getElementById('checkout_quantity');
            if(checkoutQty) checkoutQty.value = newQty;
        }
    }
</script>

<script>
    document.addEventListener('DOMContentLoaded', function() {
        const vendorId = "{{ $product->vendor_id }}";
        const textEl = document.getElementById('vendor-status-text-' + vendorId);
        
        setInterval(() => {
            fetch(`/vendor/${vendorId}/status`)
                .then(res => res.json())
                .then(data => {
                    if (textEl) {
                        if (data.is_online) {
                            textEl.innerHTML = `<i class="fas fa-circle me-1 text-success" style="font-size: 9px;" id="vendor-status-icon-${vendorId}"></i> Online now`;
                        } else {
                            textEl.innerHTML = `<i class="fas fa-circle me-1 text-danger" style="font-size: 9px;" id="vendor-status-icon-${vendorId}"></i> Offline`;
                        }
                    }
                })
                .catch(err => console.error("Error checking vendor status", err));
        }, 60000);
    });
</script>
@endsection


