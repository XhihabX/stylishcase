@php
    /* Safe price & multi-plan calculation */
    $variantCount = $product->variants->count();
    $hasMultiplePlans = $variantCount > 1;
    
    // Find lowest active price variant
    $minVariant = $product->variants->sortBy(function($v) {
        return ($v->discount_price && $v->discount_price > 0 && $v->discount_price < $v->price) ? $v->discount_price : $v->price;
    })->first();

    $variant = $minVariant ?? $product->variants->first();
    $price   = $variant ? (float) $variant->price : 0.0;
    $rawDiscount = $variant && isset($variant->discount_price) && $variant->discount_price > 0 ? (float) $variant->discount_price : null;
    $hasDiscount = $rawDiscount && $rawDiscount < $price;
    $discountPrice = $hasDiscount ? $rawDiscount : null;
    $discountPercent = 0;
    if ($hasDiscount && $price > 0) {
        $discountPercent = round((($price - $discountPrice) / $price) * 100);
    }

    /* Safe rating with eager-aggregation priority (Zero N+1 queries) */
    $rating = 5.0;
    if (isset($product->reviews_avg_rating) && $product->reviews_avg_rating !== null) {
        $rating = round((float) $product->reviews_avg_rating, 1);
    } elseif (method_exists($product, 'reviews') && $product->relationLoaded('reviews') && $product->reviews->count()) {
        $rating = round($product->reviews->avg('rating') ?? 5.0, 1);
    } elseif (method_exists($product, 'averageRating')) {
        $avg = $product->averageRating();
        $rating = $avg > 0 ? round($avg, 1) : 5.0;
    }
    $fullStars  = (int) floor($rating);
    $halfStar   = ($rating - $fullStars) >= 0.5 ? 1 : 0;
    $emptyStars = max(0, 5 - $fullStars - $halfStar);

    $reviewCount = $product->reviews_count ?? ($product->relationLoaded('reviews') ? $product->reviews->count() : (method_exists($product, 'reviews') ? $product->reviews()->where('status', 'approved')->count() : 0));
    $soldCount   = $product->sold_count ?? ($product->relationLoaded('orderItems') ? $product->orderItems->sum('quantity') : (method_exists($product, 'soldCount') ? $product->soldCount() : 0));

    $img = $product->images->where('is_primary', true)->first() ?? $product->images->first();
    $productUrl = route('product.show', $product->slug ?: $product->id);
@endphp

<div class="mockup-card h-100 d-flex flex-column border rounded-4 bg-white overflow-hidden position-relative" 
     style="transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1); border-color: #E2E8F0 !important; box-shadow: 0 1px 3px rgba(0,0,0,0.04), 0 4px 6px -1px rgba(0,0,0,0.01);">
    
    <!-- Image Area: Edge-to-edge seamless container -->
    <a href="{{ $productUrl }}" class="mockup-img-wrapper skeleton-shimmer text-decoration-none position-relative d-block overflow-hidden" 
       style="aspect-ratio: 1/1; background: #ffffff; border-bottom: 1px solid #F1F5F9;">
        @if($img)
            <img src="{{ xsite_asset($img->path) }}" alt="{{ $product->title }}" loading="lazy" decoding="async" 
                 style="width: 100%; height: 100%; object-fit: cover; padding: 0; margin: 0; transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);">
        @else
            <div class="d-flex align-items-center justify-content-center h-100" style="background: #F8FAFC;">
                <i class="fas fa-box-open fs-2 text-muted opacity-25"></i>
            </div>
        @endif

        <!-- Multi-Plan Badge (Top Right of Image) -->
        @if($hasMultiplePlans)
            <span class="badge position-absolute top-0 end-0 m-2 px-2 py-1 fw-bold rounded-pill" 
                  style="z-index: 10; font-size: 10px; background: linear-gradient(135deg, #4F46E5 0%, #3730A3 100%); color: #ffffff; backdrop-filter: blur(4px); border: 1px solid rgba(255,255,255,0.2); box-shadow: 0 2px 6px rgba(79,70,229,0.3);">
                <i class="fas fa-layer-group me-1"></i> {{ $variantCount }} Plans
            </span>
        @endif

        <!-- Wishlist Button (Bottom Right of Image) -->
        @php
            $inWishlist = false;
            if(auth()->check()) {
                $inWishlist = \App\Models\Wishlist::where('customer_id', auth()->id())->where('product_id', $product->id)->exists();
            }
        @endphp
        <button type="button" class="btn position-absolute rounded-circle wishlist-toggle d-flex align-items-center justify-content-center" 
                data-product-id="{{ $product->id }}"
                style="bottom: 10px; right: 10px; width: 34px; height: 34px; padding: 0; z-index: 10; background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(6px); border: 1px solid rgba(226, 232, 240, 0.8); box-shadow: 0 4px 10px rgba(0,0,0,0.08); transition: all 0.2s ease;"
                onclick="event.preventDefault(); toggleWishlist({{ $product->id }}, this);"
                title="Save to Wishlist">
            <i class="{{ $inWishlist ? 'fas' : 'far' }} fa-heart" style="color: {{ $inWishlist ? '#EF4444' : '#64748B' }}; font-size: 14px; transition: color 0.2s ease;"></i>
        </button>
    </a>

    <!-- Card Body -->
    <div class="p-3 d-flex flex-column flex-grow-1">
        
        <!-- Product Title -->
        <a href="{{ $productUrl }}" class="text-decoration-none mb-2">
            <h6 class="mockup-title fw-bold m-0" title="{{ $product->title }}" 
                style="font-size: 14.5px; color: #0F172A; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; transition: color 0.2s ease;">
                {{ $product->title }}
            </h6>
        </a>

        <!-- Middle Section: 2 Columns (Left: rating & sold, Right: percent & prices) -->
        <div class="d-flex justify-content-between align-items-end mb-3 mt-auto">
            
            <!-- LEFT SIDE: Rating (Top) + Sold (Bottom) -->
            <div class="d-flex flex-column align-items-start gap-1 flex-shrink-0" style="min-width:0;">
                <!-- Rating -->
                <div class="d-flex align-items-center gap-1 flex-nowrap" style="white-space: nowrap;">
                    <div class="text-warning text-nowrap star-rating-icons" style="font-size: 10px; letter-spacing: -0.5px;">
                        @for($i = 0; $i < $fullStars; $i++) <i class="fas fa-star"></i> @endfor
                        @if($halfStar) <i class="fas fa-star-half-alt"></i> @endif
                        @for($i = 0; $i < $emptyStars; $i++) <i class="far fa-star text-muted opacity-40"></i> @endfor
                    </div>
                    @if($reviewCount > 0)
                        <span class="text-muted text-nowrap" style="font-size: 10px; font-weight: 500;">({{ $reviewCount }})</span>
                    @endif
                </div>

                <!-- Sold Badge -->
                <div class="text-muted text-nowrap" style="font-size: 10px; font-weight: 600; white-space: nowrap;">
                    <span class="px-1.5 py-0.5 rounded-pill text-nowrap" style="background: #F1F5F9; color: #475569; display: inline-block; white-space: nowrap; font-size: 10px;">
                        <i class="fas fa-shopping-bag me-1 text-primary opacity-75" style="font-size: 9.5px;"></i>{{ $soldCount }} Sold
                    </span>
                </div>
            </div>

            <!-- RIGHT SIDE: Percent Box (Top) + Base & Final Prices (Bottom) -->
            <div class="d-flex flex-column align-items-end justify-content-end">
                @if($hasDiscount)
                    <!-- Line 1: Mint Emerald Percent Box -->
                    <div class="mb-1 text-end">
                        <span class="fw-bold" 
                              style="display: inline-block; background: #ECFDF5; color: #047857; border: 1px solid #A7F3D0; font-size: 12px; padding: 2px 7px; border-radius: 5px; font-weight: 800; letter-spacing: 0.2px; line-height: 1.2;">
                            -{{ $discountPercent }}%
                        </span>
                    </div>
                    <!-- Line 2: Struck-through base price + final price -->
                    <div class="d-flex align-items-baseline justify-content-end gap-1.5">
                        @if($hasMultiplePlans)
                            <span class="text-muted fw-bold me-1" style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.3px;">From</span>
                        @endif
                        <span class="text-decoration-line-through me-1" style="font-size: 12.5px; color: #64748B !important; font-weight: 600;">
                            ${{ number_format($price, 2) }}
                        </span>
                        <div class="mockup-price fw-bold" style="font-size: clamp(18px, 1.5vw, 20px); line-height: 1; color: #0F172A; letter-spacing: -0.5px;">
                            ${{ number_format($discountPrice, 2) }}
                        </div>
                    </div>
                @else
                    <div class="mockup-price fw-bold d-flex align-items-baseline gap-1" style="font-size: clamp(18px, 1.5vw, 20px); line-height: 1; color: #0F172A; letter-spacing: -0.5px;">
                        @if($hasMultiplePlans)
                            <span class="text-muted fw-bold me-1" style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.3px;">From</span>
                        @endif
                        ${{ number_format($price, 2) }}
                    </div>
                @endif
            </div>

        </div>
        
        <!-- Buy Button (Lighter Vibrant Indigo Gradient) -->
        <a href="{{ $productUrl }}" class="mockup-btn-buy w-100 text-center text-decoration-none d-block shadow-sm" 
           style="padding: 10px 0; line-height: 1.4; border-radius: 8px; background: linear-gradient(135deg, #6366F1 0%, #4F46E5 100%); color: #ffffff; font-weight: 700; font-size: 13px; box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35); transition: all 0.25s ease;">
            Get Access
        </a>
    </div>
</div>
