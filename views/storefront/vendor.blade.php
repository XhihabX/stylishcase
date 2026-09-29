@extends('layouts.main')

@section('title', ($vendorProfile?->brand_name ?? 'Vendor') . ' - Store')
@section('meta_description', \Illuminate\Support\Str::limit($vendorProfile?->about ?? ($vendorProfile?->tagline ?? 'Digital Product Vendor'), 160))

@push('styles')
<style>
    /* Hide Global Category Nav on Vendor Page */
    .cat-nav { display: none !important; }

    /* YouTube-style Channel Layout */
    .yt-container {
        max-width: 1280px;
        margin: 0 auto;
        padding: 0 16px;
    }

    /* 1. Hero Banner */
    .yt-hero {
        width: 100%;
        height: 240px; /* YouTube banner height */
        background-color: #E2E8F0;
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        border-radius: 16px; /* YouTube gives slight radius now */
        margin-top: 16px;
        position: relative;
    }

    /* 2. Channel Header Container */
    .yt-header {
        display: flex;
        gap: 24px;
        align-items: flex-start;
        padding: 24px 0;
    }

    /* 3. Avatar */
    .yt-avatar-wrapper {
        position: relative;
        flex-shrink: 0;
    }
    .yt-avatar {
        width: 160px;
        height: 160px;
        border-radius: 50%;
        object-fit: cover;
        background: #F1F5F9;
    }
    .yt-status-indicator {
        position: absolute;
        bottom: 8px;
        right: 8px;
        width: 24px;
        height: 24px;
        background-color: #10B981;
        border: 4px solid #fff;
        border-radius: 50%;
    }
    .yt-status-offline { background-color: #94A3B8; }

    /* 4. Info Section */
    .yt-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding-top: 8px;
    }
    .yt-title-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
    }
    .yt-title {
        font-size: 32px;
        font-weight: 800;
        color: #0F1B4C;
        letter-spacing: -0.5px;
        line-height: 1.2;
        margin: 0;
    }
    .yt-verified {
        color: #64748B;
        font-size: 16px;
    }
    
    .yt-stats-row {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 14px;
        color: #64748B;
        font-weight: 500;
        margin-bottom: 8px;
        flex-wrap: wrap;
    }
    .yt-stats-row strong {
        color: #475569;
        font-weight: 600;
    }

    .yt-bio {
        font-size: 14px;
        color: #64748B;
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 4px;
        max-width: 600px;
    }
    .yt-bio-text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 300px;
    }
    .yt-more-btn {
        color: #0F1B4C;
        font-weight: 700;
        text-decoration: none;
        cursor: pointer;
        background: none;
        border: none;
        padding: 0;
    }
    .yt-more-btn:hover { text-decoration: underline; }

    .yt-links-btn {
        font-size: 14px;
        font-weight: 700;
        color: #0F1B4C;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 16px;
        cursor: pointer;
    }
    .yt-links-btn:hover { text-decoration: underline; }

    /* Action Buttons */
    .yt-actions {
        display: flex;
        align-items: center;
        gap: 12px;
    }
    
    /* The "Subscribe" equivalent */
    .yt-btn-primary {
        background-color: #0F1B4C; /* Dark pill */
        color: #fff;
        border: none;
        border-radius: 20px;
        padding: 10px 20px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        transition: background-color 0.2s;
        text-decoration: none;
    }
    .yt-btn-primary:hover { background-color: #1E293B; color: #fff; }
    
    .yt-btn-secondary {
        background-color: #F1F5F9;
        color: #0F1B4C;
        border: none;
        border-radius: 20px;
        padding: 10px 20px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        transition: background-color 0.2s;
        text-decoration: none;
    }
    .yt-btn-secondary:hover { background-color: #E2E8F0; color: #0F1B4C; }
    
    .yt-btn-locked {
        background-color: #F1F5F9;
        color: #94A3B8;
        border: none;
        border-radius: 20px;
        padding: 10px 20px;
        font-size: 14px;
        font-weight: 600;
        cursor: not-allowed;
        display: inline-flex;
        align-items: center;
        text-decoration: none;
    }

    /* 5. Navigation Tabs */
    .yt-nav {
        display: flex;
        border-bottom: 1px solid #E2E8F0;
        margin-bottom: 24px;
        align-items: center;
        justify-content: space-between;
    }
    .yt-nav-left {
        display: flex;
        gap: 8px;
    }
    .yt-nav-item {
        padding: 12px 24px;
        font-size: 15px;
        font-weight: 700;
        color: #0F1B4C;
        text-decoration: none;
        position: relative;
    }
    .yt-nav-item::after {
        content: '';
        position: absolute;
        bottom: -1px;
        left: 0;
        right: 0;
        height: 3px;
        background-color: #0F1B4C;
        border-radius: 3px 3px 0 0;
    }
    
    /* ── CHIP FILTER DESIGN ── */
    .yt-chip-list {
        display: flex;
        gap: 12px;
        margin-bottom: 24px;
        overflow-x: auto;
        padding-bottom: 4px;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none; /* Firefox */
    }
    .yt-chip-list::-webkit-scrollbar { display: none; } /* Chrome/Safari */
    
    .yt-chip {
        background-color: #F1F5F9;
        color: #0F1B4C;
        border: 1px solid transparent;
        border-radius: 8px;
        padding: 8px 16px;
        font-size: 14px;
        font-weight: 600;
        text-decoration: none;
        white-space: nowrap;
        transition: all 0.2s ease;
    }
    .yt-chip:hover {
        background-color: #E2E8F0;
        color: #0F1B4C;
    }
    .yt-chip.active {
        background-color: #0F1B4C;
        color: #FFFFFF;
        box-shadow: 0 4px 12px rgba(15, 27, 76, 0.2);
    }
    .yt-nav-search {
        margin-left: auto;
        display: flex;
        align-items: center;
        padding: 0 16px;
        color: #64748B;
        cursor: pointer;
    }

    /* Products wrapper */
    .yt-content-wrapper {
        padding-bottom: 40px;
    }
    
    /* Product Grid alignment to match homepage */
    .products-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 20px;
    }

    /* Responsive */
    @media (max-width: 768px) {
        .yt-hero { height: 120px; margin-top: 0; border-radius: 0; }
        .yt-header { flex-direction: column; align-items: center; text-align: center; gap: 16px; padding: 16px 0; }
        .yt-avatar { width: 90px; height: 90px; }
        .yt-info { align-items: center; padding-top: 0; }
        .yt-title-row { justify-content: center; }
        .yt-stats-row { justify-content: center; }
        .yt-bio { justify-content: center; }
        .yt-actions { width: 100%; justify-content: center; }
        .yt-nav-item { padding: 12px 16px; font-size: 14px; }
        .products-grid { grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
    }
    
    /* Social Modal Overrides */
    .social-icon-btn {
        width: 42px; height: 42px; border-radius: 50%;
        background: #F8FAFC; border: 1px solid #E2E8F0;
        display: flex; align-items: center; justify-content: center;
        color: #475569; font-size: 16px; transition: all 0.2s;
        text-decoration: none;
    }
    .social-icon-btn:hover { background: #0F1B4C; color: #fff; border-color: transparent; }
    
    /* Light Mode Overrides for Main App Theme */
    body.light-mode .yt-title { color: #0F1B4C; }
    body.light-mode .yt-nav-item { color: #0F1B4C; }
    body.light-mode .yt-nav-item::after { background-color: #0F1B4C; }
    body.light-mode .yt-chip { background-color: #F1F5F9; color: #0F1B4C; }
    body.light-mode .yt-chip.active { background-color: #0F1B4C; color: #fff; }
    
    body:not(.light-mode) .yt-title { color: #F8FAFC; }
    body:not(.light-mode) .yt-nav-item { color: #F8FAFC; }
    body:not(.light-mode) .yt-nav-item::after { background-color: #F8FAFC; }
    body:not(.light-mode) .yt-chip { background-color: #1E293B; color: #E2E8F0; border-color: #334155; }
    body:not(.light-mode) .yt-chip:hover { background-color: #334155; color: #F8FAFC; }
    body:not(.light-mode) .yt-chip.active { background-color: #4F46E5; color: #fff; }
</style>
@endpush

@section('content')

@php
    $coverFile = $vendorProfile?->banner_image ?? ($vendorProfile?->cover_image ?? null);
    $logoFile  = $vendorProfile?->logo_image ?? ($vendorProfile?->profile_image ?? null);
    $brandName = $vendorProfile?->brand_name ?? 'Vendor Store';
    
    $coverUrl = $coverFile ? xsite_asset($coverFile, 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2000&auto=format&fit=crop') : 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2000&auto=format&fit=crop';
    $logoUrl  = $logoFile ? xsite_asset($logoFile, 'https://ui-avatars.com/api/?name='.urlencode($brandName).'&background=4F46E5&color=fff&size=200') : 'https://ui-avatars.com/api/?name='.urlencode($brandName).'&background=4F46E5&color=fff&size=200';
    $isOnline = $vendorProfile ? \Illuminate\Support\Facades\Cache::has('vendor-is-online-' . $vendorProfile->user_id) : false;
    
    $isUnlocked = $customerSpend >= $vipThreshold;
@endphp

<div class="yt-container">
    
    <!-- 1. HERO BANNER -->
    <div class="yt-hero" style="background-image: url('{{ $coverUrl }}');"></div>

    <!-- 2. CHANNEL HEADER -->
    <div class="yt-header d-flex justify-content-between">
        
        <!-- LEFT SIDE: AVATAR & INFO -->
        <div class="d-flex gap-4">
            <!-- Avatar -->
            <div class="yt-avatar-wrapper">
                <img src="{{ $logoUrl }}" class="yt-avatar">
                <div class="yt-status-indicator {{ $isOnline ? '' : 'yt-status-offline' }}"></div>
            </div>

            <!-- Info -->
            <div class="yt-info">
                <div class="yt-title-row">
                    <h1 class="yt-title">{{ $brandName }}</h1>
                    @if($vendorProfile?->kyc_status === 'approved')
                        <i class="fas fa-check-circle yt-verified" title="Verified Seller"></i>
                    @endif
                </div>
                
                <div class="yt-stats-row">
                    <span>{{ '@' . \Illuminate\Support\Str::slug($brandName, '') }}</span>
                    <span>•</span>
                    <span><strong>{{ number_format($totalFollowers ?? 0) }}</strong> supporters</span>
                    <span>•</span>
                    <span><strong>{{ $products->total() }}</strong> products</span>
                </div>
                
                <div class="yt-bio">
                    <span class="yt-bio-text">{{ \Illuminate\Support\Str::limit($vendorProfile?->about ?: ($vendorProfile?->tagline ?: 'No description provided.'), 80) }}</span>
                    @if($vendorProfile?->about && strlen($vendorProfile->about) > 80)
                        <button type="button" class="btn btn-link p-0 text-decoration-none fw-bold ms-1" style="color:#0F1B4C; font-size:14px;" data-bs-toggle="modal" data-bs-target="#vendorDetailsModal">...more</button>
                    @endif
                </div>
                
                <div class="yt-actions mt-2">
                    <!-- Support Button (Replaces Subscribe) -->
                    @if(!auth()->check())
                        <a href="/login" class="yt-btn-locked" title="Login to support">Support</a>
                    @elseif($isFollower)
                        <button class="yt-btn-secondary" disabled><i class="fas fa-check"></i> Supporting</button>
                    @elseif(!$isUnlocked)
                        <button class="yt-btn-locked" disabled title="Spend ${{ number_format($vipThreshold - $customerSpend, 2) }} more to unlock">Support</button>
                    @else
                        <form action="{{ route('storefront.follow', $vendorProfile->user_id) }}" method="POST" style="margin:0;">
                            @csrf
                            <button type="submit" class="yt-btn-primary">Support</button>
                        </form>
                    @endif
                    
                    <button type="button" class="yt-btn-secondary" data-bs-toggle="modal" data-bs-target="#vendorDetailsModal">About</button>
                </div>
            </div>
        </div>
        
    </div>
    
    <!-- 3. NAVIGATION TABS -->
    <div class="yt-nav">
        <div class="yt-nav-left">
            <div class="yt-nav-item">Products</div>
        </div>
    </div>
    
    <!-- CHIP FILTERS -->
    @if(isset($vendorCategories) && count($vendorCategories) > 0)
    <div class="yt-chip-list">
        <a href="{{ request()->fullUrlWithQuery(['category' => 'all', 'page' => null]) }}" class="yt-chip {{ (request('category') == 'all' || !request()->has('category')) ? 'active' : '' }}">All Products</a>
        @foreach($vendorCategories as $cat)
            <a href="{{ request()->fullUrlWithQuery(['category' => $cat->slug, 'page' => null]) }}" class="yt-chip {{ request('category') == $cat->slug ? 'active' : '' }}">{{ $cat->name }}</a>
        @endforeach
    </div>
    @endif
    
    <!-- 4. CONTENT / PRODUCTS GRID -->
    <div class="yt-content-wrapper">
        @if($products->count() > 0)
            <div class="products-grid">
                @foreach($products as $product)
                    @include('partials.product-listing', ['product' => $product])
                @endforeach
            </div>
            
            <div class="mt-5 d-flex justify-content-center">
                {{ $products->links() }}
            </div>
        @else
            <div class="text-center p-5" style="border-radius: 16px; border: 1px dashed #cbd5e1;">
                <div class="mb-4">
                    <i class="fas fa-video-slash fs-1 text-muted opacity-25"></i>
                </div>
                <h4 class="fw-bold text-dark mb-2">No products found</h4>
                <p class="text-muted mb-0">This seller hasn't listed any products yet.</p>
            </div>
        @endif
    </div>

</div>

<!-- VENDOR DETAILS MODAL -->
<div class="modal fade" id="vendorDetailsModal" tabindex="-1" aria-labelledby="vendorDetailsModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content" style="border-radius: 16px; border: none; box-shadow: 0 20px 40px rgba(0,0,0,0.1);">
      <div class="modal-header border-0 pb-0">
        <h5 class="modal-title fw-bold" id="vendorDetailsModalLabel" style="color: #0F1B4C;">About {{ $vendorProfile->brand_name }}</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body pt-3 pb-4">
        <p style="font-size: 14px; color: #475569; line-height: 1.6; word-break: break-word; overflow-wrap: break-word; white-space: pre-line;">
            {{ $vendorProfile->about ?: 'We provide high quality digital products that helps creators and business owners grow faster.' }}
        </p>

        @if(!empty($vendorProfile->return_policy))
            <div class="mt-3 p-3 rounded-3" style="background: #F8FAFC; border: 1px solid #E2E8F0;">
                <div class="fw-bold mb-1 text-dark" style="font-size: 13px;"><i class="fas fa-undo me-1 text-primary"></i> Return &amp; Refund Policy</div>
                <div style="font-size: 12.5px; color: #64748B; line-height: 1.5; white-space: pre-line;">{{ $vendorProfile->return_policy }}</div>
            </div>
        @endif

        @if(!empty($vendorProfile->support_email) || !empty($vendorProfile->support_phone))
            <div class="mt-3">
                <div class="fw-bold mb-2 text-dark" style="font-size: 13px;"><i class="fas fa-headset me-1 text-primary"></i> Support Contact</div>
                <div class="d-flex flex-column gap-1" style="font-size: 13px; color: #475569;">
                    @if(!empty($vendorProfile->support_email))
                        <div><i class="fas fa-envelope me-2 text-muted"></i> {{ $vendorProfile->support_email }}</div>
                    @endif
                    @if(!empty($vendorProfile->support_phone))
                        <div><i class="fas fa-phone me-2 text-muted"></i> {{ $vendorProfile->support_phone }}</div>
                    @endif
                </div>
            </div>
        @endif

        <hr style="border-color: #E2E8F0; margin: 20px 0;">

        <h6 class="fw-bold mb-3" style="color: #0F1B4C;">Links &amp; Social Profiles</h6>
        <div class="d-flex gap-2 flex-wrap">
            @if(!empty($vendorProfile->website_url))
                <a href="{{ $vendorProfile->website_url }}" target="_blank" class="social-icon-btn" title="Website"><i class="fas fa-globe"></i></a>
            @endif
            @if(!empty($vendorProfile->facebook_url))
                <a href="{{ $vendorProfile->facebook_url }}" target="_blank" class="social-icon-btn" title="Facebook"><i class="fab fa-facebook-f"></i></a>
            @endif
            @if(!empty($vendorProfile->twitter_url))
                <a href="{{ $vendorProfile->twitter_url }}" target="_blank" class="social-icon-btn" title="Twitter/X"><i class="fab fa-twitter"></i></a>
            @endif
            @php $socials = $vendorProfile->social_links ?? []; @endphp
            @if(count($socials) > 0)
                @foreach($socials as $social)
                    @php
                        $icon = 'fas fa-link';
                        $platform = strtolower($social['platform'] ?? '');
                        if ($platform === 'facebook') $icon = 'fab fa-facebook-f';
                        if ($platform === 'twitter' || $platform === 'twitter/x') $icon = 'fab fa-twitter';
                        if ($platform === 'instagram') $icon = 'fab fa-instagram';
                        if ($platform === 'youtube') $icon = 'fab fa-youtube';
                        if ($platform === 'tiktok') $icon = 'fab fa-tiktok';
                        if ($platform === 'website') $icon = 'fas fa-globe';
                    @endphp
                    <a href="{{ $social['url'] }}" target="_blank" class="social-icon-btn" title="{{ $social['platform'] }}"><i class="{{ $icon }}"></i></a>
                @endforeach
            @endif
        </div>
      </div>
    </div>
</div>
</div>

@endsection
