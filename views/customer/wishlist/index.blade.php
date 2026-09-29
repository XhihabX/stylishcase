@extends('customer.portal.layout')

@section('title', 'My Saved Wishlist — XSITE Customer Portal')

@section('portal-content')

<div class="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
  <div>
    <h1 class="cp-page-title m-0 fw-bold" style="font-size:22px; color:var(--portal-text-primary);">
      <i class="fas fa-heart me-2" style="color:#EF4444;"></i> My Wishlist
    </h1>
    <div style="font-size:13px; color:var(--portal-text-secondary); margin-top:2px;">
      Products and digital assets you've saved for later.
    </div>
  </div>
  
  <span class="order-status-badge badge-pending" style="font-size:12.5px; padding:4px 12px;">
    {{ $wishlists->count() }} Saved Items
  </span>
</div>

@if($wishlists->isEmpty())
  <div class="portal-card text-center p-5">
    <div style="width: 64px; height: 64px; background: rgba(239,68,68,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
      <i class="fas fa-heart text-danger fs-3"></i>
    </div>
    <h4 class="fw-bold mb-2" style="color:var(--portal-text-primary);">Your Wishlist is Empty</h4>
    <p style="font-size:13.5px; color:var(--portal-text-secondary);" class="mb-4">
      Click the heart icon on any product card across the marketplace to save it here.
    </p>
    <a href="{{ route('home') }}" class="btn-portal-primary d-inline-flex px-4 py-2" style="text-decoration:none;">
      Explore Marketplace Products
    </a>
  </div>
@else
  <div class="row g-4">
    @foreach($wishlists as $wishlist)
      @php 
        $product = $wishlist->product;
        if(!$product) continue;
        $imgObj = $product->images->where('is_primary', true)->first() ?? $product->images->first();
        $imgPath = $imgObj ? xsite_asset($imgObj->path) : null;
        $prodUrl = route('product.show', $product->slug ?: $product->id);
        $vendorName = $product->vendor?->vendorProfile?->brand_name ?? ($product->vendor?->name ?? 'Vendor');
      @endphp
      
      <div class="col-12 col-md-6 col-lg-4">
        <div class="portal-card h-100 d-flex flex-column position-relative" style="overflow:hidden;">
          
          {{-- Delete Button --}}
          <form action="{{ route('customer.wishlist.remove', $product->id) }}" method="POST" class="position-absolute" style="top:10px; right:10px; z-index:10;">
            @csrf
            @method('DELETE')
            <button type="submit" class="btn rounded-circle shadow-sm d-flex align-items-center justify-content-center" 
                    style="width:32px; height:32px; padding:0; background:rgba(255,255,255,0.92); border:1px solid var(--portal-border); color:#EF4444;" 
                    title="Remove from Wishlist">
              <i class="fas fa-times" style="font-size:13px;"></i>
            </button>
          </form>

          <a href="{{ $prodUrl }}" class="text-decoration-none">
            <div style="aspect-ratio: 16/10; background:#F8FAFC; border-bottom:1px solid var(--portal-border); display:flex; align-items:center; justify-content:center; overflow:hidden;">
              @if($imgPath)
                <img src="{{ $imgPath }}" class="w-100 h-100" style="object-fit:cover;" alt="{{ $product->title }}">
              @else
                <div class="text-muted text-center">
                  <i class="fas fa-box-open fs-2 opacity-25"></i>
                </div>
              @endif
            </div>
          </a>

          <div class="p-3 d-flex flex-column flex-grow-1">
            <div class="mb-1" style="font-size:11px; font-weight:700; color:var(--portal-accent); text-transform:uppercase; letter-spacing:0.5px;">
              {{ $product->category->name ?? 'Digital Item' }}
            </div>
            
            <a href="{{ $prodUrl }}" class="text-decoration-none mb-2">
              <h3 class="m-0 fw-bold" style="font-size:14px; color:var(--portal-text-primary); line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                {{ $product->title }}
              </h3>
            </a>

            <div class="mt-auto pt-2 d-flex align-items-center justify-content-between border-top">
              <div>
                <div style="font-size:11.5px; color:var(--portal-text-muted);">by {{ $vendorName }}</div>
                <div style="font-size:15px; font-weight:800; color:var(--portal-text-primary);">
                  @if($product->product_type === 'variable' && $product->variants->count() > 0)
                    From ${{ number_format($product->variants->min('price'), 2) }}
                  @else
                    ${{ number_format($product->price ?? 0, 2) }}
                  @endif
                </div>
              </div>

              <a href="{{ $prodUrl }}" class="btn-portal-primary" style="font-size:12px; padding:6px 14px; text-decoration:none;">
                View Product
              </a>
            </div>
          </div>

        </div>
      </div>
    @endforeach
  </div>
@endif

@endsection
