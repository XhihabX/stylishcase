@extends('layouts.main')

@section('title', $product->title . ' | XSITE Marketplace')

@section('content')
<style>
    .product-layout { padding: 24px 0 80px; font-family: 'Inter', sans-serif; background-color: #F8FAFC; }
    
    /* ── GALLERY ── */
    .main-product-image-box {
        width: 100%;
        max-height: 480px;
        min-height: 320px;
        background-color: #ffffff;
        border: 1px solid #E2E8F0;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        box-shadow: 0 4px 20px rgba(15, 27, 76, 0.04);
        transition: border-color 0.3s ease, box-shadow 0.3s ease;
    }
    .main-product-image-box:hover {
        border-color: #CBD5E1;
        box-shadow: 0 8px 30px rgba(15, 27, 76, 0.06);
    }
    .main-product-image {
        width: 100%;
        height: 100%;
        max-height: 480px;
        object-fit: contain;
        transition: opacity 0.25s ease, transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .main-product-image-box:hover .main-product-image {
        transform: scale(1.02);
    }
    .gallery-thumbs { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: none; }
    .gallery-thumbs::-webkit-scrollbar { display: none; }
    .thumb-btn {
        width: 64px; height: 64px; flex-shrink: 0;
        border-radius: 10px; border: 2px solid transparent;
        overflow: hidden; cursor: pointer; transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        background: #ffffff; border: 1px solid #E2E8F0; padding: 3px;
    }
    .thumb-btn img { width: 100%; height: 100%; object-fit: contain; border-radius: 6px; }
    .thumb-btn.active { border-color: #4F46E5; box-shadow: 0 4px 14px rgba(79,70,229,0.2); background: white; border-width: 2px; transform: translateY(-2px); }
    .thumb-btn:hover:not(.active) { border-color: #A5B4FC; transform: translateY(-2px); }
    
    /* ── PRODUCT TITLE & HEADER ── */
    .product-title-hero { font-size: 28px; font-weight: 800; color: #0F172A; line-height: 1.3; margin-bottom: 12px; letter-spacing: -0.6px; }
    .star-icon { color: #f59e0b; font-size: 14px; }
    
    /* ── HERO DELIVERY VISUALIZER ── */
    .delivery-hero-visualizer {
        background: linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(16, 185, 129, 0.05) 100%);
        border: 1px solid rgba(99, 102, 241, 0.15);
        border-radius: 12px;
        padding: 10px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 14px;
    }
    .delivery-pulse-dot {
        width: 8px;
        height: 8px;
        background-color: #10B981;
        border-radius: 50%;
        display: inline-block;
        box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
        animation: deliveryPulse 2s infinite;
    }
    @keyframes deliveryPulse {
        0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
        70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
        100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
    }

    /* ── ELEVATED CREATOR SPOTLIGHT ── */
    .fiverr-seller-card {
        display: flex; align-items: center; justify-content: space-between; gap: 16px;
        padding: 16px 20px; border-radius: 16px; background: #ffffff;
        border: 1px solid #E2E8F0; margin-bottom: 24px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.02); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .fiverr-seller-card:hover { border-color: #A5B4FC; box-shadow: 0 8px 24px rgba(79, 70, 229, 0.08); transform: translateY(-2px); }
    .seller-avatar-wrapper { position: relative; flex-shrink: 0; }
    .seller-avatar-box {
        width: 50px; height: 50px; border-radius: 50%;
        background: linear-gradient(135deg, #4F46E5, #6366F1); color: #ffffff;
        display: flex; align-items: center; justify-content: center;
        font-weight: 800; font-size: 20px; border: 2px solid #ffffff; box-shadow: 0 2px 8px rgba(79,70,229,0.2);
    }
    .seller-status-badge {
        position: absolute; bottom: 0; right: 0; width: 14px; height: 14px;
        border-radius: 50%; border: 2px solid #ffffff;
    }
    .seller-telemetry-pill {
        font-size: 11.5px;
        font-weight: 600;
        padding: 3px 8px;
        border-radius: 6px;
        background: #F8FAFC;
        border: 1px solid #E2E8F0;
        color: #475569;
        display: inline-flex;
        align-items: center;
        gap: 4px;
    }

    /* ── 3-PILLAR BUYER GUARANTEE SECTION ── */
    .guarantee-matrix-box {
        background: #F8FAFC;
        border: 1px solid #E2E8F0;
        border-radius: 12px;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: 18px;
    }
    .guarantee-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
    }
    .guarantee-icon-wrap {
        width: 28px;
        height: 28px;
        border-radius: 7px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12.5px;
        flex-shrink: 0;
    }

    /* ── STICKY MOBILE PURCHASE DOCK ── */
    .mobile-sticky-buy-dock {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border-top: 1px solid #E2E8F0;
        padding: 12px 18px;
        z-index: 1040;
        display: flex;
        align-items: center;
        justify-content: space-between;
        box-shadow: 0 -4px 20px rgba(15, 27, 76, 0.08);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    @media (min-width: 992px) {
        .mobile-sticky-buy-dock {
            display: none !important;
        }
    }
    @media (max-width: 991px) {
        .product-layout {
            padding-bottom: 96px !important;
        }
    }
    
    /* ── STICKY BUY BOX (FIVERR / APPSUMO STYLE) ── */
    .fiverr-buy-box {
        background: #ffffff; border: 1px solid #E2E8F0;
        border-radius: 20px; box-shadow: 0 12px 40px rgba(15, 27, 76, 0.06);
        padding: 24px; position: -webkit-sticky; position: sticky; top: 90px;
        transition: box-shadow 0.3s ease, border-color 0.3s ease;
    }
    .fiverr-buy-box:hover { box-shadow: 0 16px 50px rgba(15, 27, 76, 0.12); border-color: #C7D2FE; }
    
    /* ── PLAN CARDS (VARIANTS) ── */
    .plan-cards-container { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
    .plan-card {
        position: relative; border: 2px solid #E2E8F0; border-radius: 12px;
        padding: 14px 16px; cursor: pointer; transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        background: #ffffff; display: flex; align-items: center; justify-content: space-between;
    }
    .plan-card:hover { border-color: #A5B4FC; background: #F8FAFC; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(15, 27, 76, 0.04); }
    .plan-card.active {
        border-color: #4F46E5; background: #EEF2FF;
        box-shadow: 0 6px 20px rgba(79,70,229,0.15); transform: translateY(-2px);
    }
    .plan-card-left { display: flex; align-items: center; gap: 12px; }
    .plan-radio-indicator {
        width: 18px; height: 18px; border-radius: 50%; border: 2px solid #CBD5E1;
        display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0;
    }
    .plan-card.active .plan-radio-indicator { border-color: #4F46E5; background: #4F46E5; }
    .plan-card.active .plan-radio-indicator::after { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #ffffff; }
    .plan-title { font-weight: 700; font-size: 14px; color: #0F172A; margin: 0; }
    .plan-price { font-weight: 800; font-size: 18px; color: #0F172A; }
    .plan-old-price { font-size: 12px; text-decoration: line-through; color: #94A3B8; margin-right: 4px; }
    .plan-discount-pill {
        display: inline-block; background: #ECFDF5; color: #047857;
        border: 1px solid #A7F3D0; font-size: 10.5px; padding: 1px 6px;
        border-radius: 4px; font-weight: 800; margin-left: 4px;
    }
    
    /* ── QUANTITY & BUTTONS ── */
    .qty-selector {
        display: inline-flex; align-items: center; border: 1px solid #CBD5E1;
        border-radius: 8px; height: 42px; background: #ffffff; padding: 0 4px; transition: border-color 0.2s;
    }
    .qty-selector:hover { border-color: #94A3B8; }
    .qty-btn { border: none; background: transparent; width: 30px; height: 100%; font-weight: bold; font-size: 16px; color: #0F172A; cursor: pointer; transition: color 0.2s; }
    .qty-btn:hover { color: #4F46E5; }
    .qty-input { border: none; width: 32px; text-align: center; font-weight: 800; font-size: 14px; color: #0F172A; background: transparent; }
    
    .btn-add-cart-fiverr {
        background: #ffffff; color: #0F172A; border: 1px solid #CBD5E1; border-radius: 10px;
        height: 48px; font-weight: 700; font-size: 14.5px; transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex; align-items: center; justify-content: center;
    }
    .btn-add-cart-fiverr:hover { background: #F8FAFC; border-color: #94A3B8; color: #0F172A; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(15, 27, 76, 0.05); }
    
    .btn-get-access-fiverr {
        background: linear-gradient(135deg, #6366F1 0%, #4F46E5 100%);
        color: #ffffff; border: none; border-radius: 10px;
        height: 48px; font-weight: 700; font-size: 14.5px; transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35); display: flex; align-items: center; justify-content: center;
    }
    .btn-get-access-fiverr:hover { background: linear-gradient(135deg, #4F46E5 0%, #4338CA 100%); color: #ffffff; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(79, 70, 229, 0.5); }
    
    /* ── REVIEWS & CONTENT TABS ── */
    .review-card-item { background: #ffffff; border-radius: 14px; padding: 20px; border: 1px solid #E2E8F0; margin-bottom: 14px; transition: all 0.2s; }
    .review-card-item:hover { border-color: #CBD5E1; box-shadow: 0 4px 16px rgba(15, 27, 76, 0.03); transform: translateY(-1px); }
</style>

<div class="product-layout">
    <div class="container-fluid px-3 px-lg-4 px-xl-5">

        {{-- Global Session Alerts --}}
        @if(session('success'))
            <div class="alert alert-success alert-dismissible fade show border-0 shadow-sm rounded-4 mb-4" role="alert" style="background-color: #D1FAE5; color: #065F46;">
                <i class="fas fa-check-circle me-2"></i> {{ session('success') }}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        @endif
        @if(session('error'))
            <div class="alert alert-danger alert-dismissible fade show border-0 shadow-sm rounded-4 mb-4" role="alert" style="background-color: #FEE2E2; color: #991B1B;">
                <i class="fas fa-exclamation-circle me-2"></i> {{ session('error') }}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        @endif

        @php
            $vendorId = $product->vendor_id;
            $isOnline = \Illuminate\Support\Facades\Cache::has('vendor-is-online-' . $vendorId);
            $vendorName = $product->vendor?->vendorProfile?->brand_name ?? 'Verified Partner';
            $vendorInitials = strtoupper(substr($vendorName, 0, 1));
            $vendorSlug = $product->vendor?->vendorProfile?->slug;
        @endphp

        <!-- 1. CATEGORY BREADCRUMB -->
        <div class="product-breadcrumb mb-3">
            <a href="{{ route('home') }}"><i class="fas fa-home me-1"></i> Home</a>
            <span class="mx-1.5 text-muted">&rsaquo;</span>
            @if($product->category)
                <a href="{{ route('home', ['cat' => $product->category->slug]) }}">{{ $product->category->name }}</a>
                <span class="mx-1.5 text-muted">&rsaquo;</span>
            @endif
            <span class="text-dark fw-semibold text-truncate d-inline-block align-bottom" style="max-width: 250px;">{{ $product->title }}</span>
        </div>

        <!-- 2. MAIN 2-COLUMN LAYOUT -->
        <div class="row g-4">
            
            <!-- LEFT COLUMN: Product Title, Gallery, Tabs (Overview, Vendor, Reviews) -->
            <div class="col-12 col-lg-7 col-xl-8">
                
                {{-- Product Title & Star Header --}}
                <div class="bg-white p-4 rounded-4 border mb-4 shadow-sm">
                    <h1 class="product-title-hero">{{ $product->title }}</h1>
                    
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 pt-2 border-top">
                        <div class="d-flex align-items-center gap-2 flex-wrap">
                            <div class="d-flex gap-1">
                                @for($i = 1; $i <= 5; $i++)
                                    <i class="{{ $i <= round($product->averageRating()) ? 'fas' : 'far' }} fa-star star-icon"></i>
                                @endfor
                            </div>
                            <span class="fw-bold text-dark" style="font-size: 14px;">{{ number_format($product->averageRating(), 1) }}</span>
                            <span class="text-muted" style="font-size: 13px;">({{ $product->reviews->where('status', 'approved')->count() }} reviews)</span>
                            <span class="text-muted mx-1">&bull;</span>
                            <span class="badge bg-light text-dark border rounded-pill px-2.5 py-1" style="font-size: 11px; font-weight: 600;">
                                <i class="fas fa-shopping-bag text-primary me-1"></i> {{ $product->soldCount() }} Sold
                            </span>
                        </div>
                        
                        <div>
                            @if($availableStock == 0)
                                <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-1.5 rounded-pill fw-bold" style="font-size: 11.5px;"><i class="fas fa-times-circle me-1"></i> Out of Stock</span>
                            @else
                                <span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-1.5 rounded-pill fw-bold" style="font-size: 11.5px;"><i class="fas fa-check-circle me-1"></i> {{ $availableStock }} In Stock</span>
                            @endif
                        </div>
                    </div>

                    {{-- Hero Delivery Visualizer Ribbon --}}
                    @php
                        $primaryMethod = $product->delivery_method ?? 'manual';
                        $methodPills = [
                            'license_key' => [
                                'icon' => 'fas fa-key',
                                'title' => 'Instant Automated License Key',
                                'subtitle' => 'Serial key is automatically provisioned & revealed immediately after checkout.',
                                'color' => '#6366F1',
                                'bg' => '#EEF2FF',
                            ],
                            'account_credentials' => [
                                'icon' => 'fas fa-user-lock',
                                'title' => 'Instant Account Access Provisioned',
                                'subtitle' => 'Login credentials and access instructions provided instantly in customer portal.',
                                'color' => '#10B981',
                                'bg' => '#ECFDF5',
                            ],
                            'download' => [
                                'icon' => 'fas fa-cloud-arrow-down',
                                'title' => 'High-Speed Signed Cloud Download',
                                'subtitle' => 'Direct authenticated download link generated with multi-download protection.',
                                'color' => '#0EA5E9',
                                'bg' => '#F0F9FF',
                            ],
                            'access_link' => [
                                'icon' => 'fas fa-arrow-up-right-from-square',
                                'title' => 'Instant Redirection & Setup URL',
                                'subtitle' => 'Secure invitation or setup destination available right after payment.',
                                'color' => '#8B5CF6',
                                'bg' => '#F5F3FF',
                            ],
                            'mixed' => [
                                'icon' => 'fas fa-box-open',
                                'title' => 'Multi-Asset Digital Bundle',
                                'subtitle' => 'Combined files, license keys, and credentials bundled for immediate delivery.',
                                'color' => '#F59E0B',
                                'bg' => '#FFFBEB',
                            ],
                            'manual' => [
                                'icon' => 'fas fa-headset',
                                'title' => 'Guaranteed Expedited Vendor Delivery',
                                'subtitle' => 'Vendor directly handles custom configuration with platform escrow protection.',
                                'color' => '#64748B',
                                'bg' => '#F8FAFC',
                            ],
                        ];
                        $pill = $methodPills[$primaryMethod] ?? $methodPills['manual'];
                    @endphp
                    <div class="delivery-hero-visualizer">
                        <div class="d-flex align-items-center gap-2.5">
                            <div style="width: 36px; height: 36px; border-radius: 8px; background: {{ $pill['bg'] }}; color: {{ $pill['color'] }}; display: flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0;">
                                <i class="{{ $pill['icon'] }}"></i>
                            </div>
                            <div>
                                <div class="fw-bold text-dark" style="font-size: 13px;">{{ $pill['title'] }}</div>
                                <div class="text-muted" style="font-size: 11.5px;">{{ $pill['subtitle'] }}</div>
                            </div>
                        </div>
                        <div class="d-flex align-items-center gap-2 ms-auto">
                            <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2.5 py-1" style="font-size: 11px;">
                                <span class="delivery-pulse-dot me-1"></span> Automated Dispatch (0s Delay)
                            </span>
                        </div>
                    </div>
                </div>

                {{-- Elevated Creator Spotlight Card --}}
                <div class="fiverr-seller-card">
                    <div class="d-flex align-items-center gap-3">
                        <div class="seller-avatar-wrapper">
                            @php $vImg = $product->vendor?->vendorProfile?->profile_image; @endphp
                            @if($vImg)
                                <img src="{{ xsite_asset($vImg) }}" alt="{{ $vendorName }}" class="rounded-circle border" style="width: 52px; height: 52px; object-fit: contain; padding: 2px; background: #fff;">
                            @else
                                <div class="seller-avatar-box">
                                    {{ $vendorInitials }}
                                </div>
                            @endif
                            <div class="seller-status-badge {{ $isOnline ? 'bg-success' : 'bg-secondary' }}" title="{{ $isOnline ? 'Online' : 'Offline' }}"></div>
                        </div>
                        <div>
                            <div class="d-flex align-items-center gap-2 flex-wrap">
                                <h5 class="fw-bold mb-0 text-dark" style="font-size: 16px;">{{ $vendorName }}</h5>
                                @if($product->vendor?->vendorProfile?->kyc_status === 'approved')
                                    <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2 py-0.5" style="font-size: 10.5px; font-weight: 700;">
                                        <i class="fas fa-check-circle text-primary me-1"></i> Verified Creator
                                    </span>
                                @endif
                                <span class="fiverr-seller-badge">
                                    <i class="fas fa-award text-warning"></i> Top Partner
                                </span>
                            </div>
                            <div class="d-flex align-items-center gap-2 flex-wrap mt-1.5">
                                <span class="seller-telemetry-pill">
                                    <span class="{{ $isOnline ? 'delivery-pulse-dot' : 'text-muted' }}" style="width: 7px; height: 7px;"></span>
                                    {{ $isOnline ? 'Active Now' : 'Offline' }}
                                </span>
                                <span class="seller-telemetry-pill">
                                    <i class="fas fa-bolt text-warning"></i> Response: {{ $vendorResponseTime ?? '< 30m' }}
                                </span>
                                <span class="seller-telemetry-pill">
                                    <i class="fas fa-box-archive text-primary"></i> {{ $vendorSalesCount ?? 0 }} Orders
                                </span>
                                <span class="seller-telemetry-pill">
                                    <i class="fas fa-star text-warning"></i> {{ number_format($vendorAvgRating ?? 5.0, 1) }}
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    @if($vendorSlug)
                        <div class="d-flex align-items-center gap-2 flex-shrink-0">
                            <a href="{{ route('storefront.vendor', $vendorSlug) }}" class="btn btn-sm btn-light border fw-bold px-3 py-1.5 rounded-3" style="font-size: 12.5px; color: #475569;">
                                <i class="fas fa-store me-1 text-primary"></i> Visit Store
                            </a>
                        </div>
                    @endif
                </div>

                {{-- Product Image Gallery --}}
                <div class="bg-white p-3 rounded-4 border mb-4 shadow-sm">
                    <div class="main-product-image-box">
                        @php $mainImg = $product->images->where('is_primary', true)->first() ?? $product->images->first(); @endphp
                        @if($mainImg)
                            <img id="mainImage" class="main-product-image" src="{{ xsite_asset($mainImg->path) }}" alt="{{ $product->title }}">
                        @else
                            <div class="p-5 text-center">
                                <i class="fas fa-image fs-1 text-muted opacity-25" style="font-size: 4rem !important;"></i>
                            </div>
                        @endif
                    </div>

                    @if($product->images->count() > 1)
                        <div class="gallery-thumbs mt-3">
                            @foreach($product->images as $index => $image)
                                <div class="thumb-btn {{ $index === 0 ? 'active' : '' }}" onclick="changeMainImage('{{ xsite_asset($image->path) }}', this)">
                                    <img src="{{ xsite_asset($image->path) }}" alt="Thumbnail">
                                </div>
                            @endforeach
                        </div>
                    @endif
                </div>

                {{-- Interactive Content Tabs --}}
                <div class="bg-white rounded-4 border p-4 shadow-sm mb-4">
                    <ul class="nav product-nav-tabs mb-4" id="productDetailTabs" role="tablist">
                        <li class="nav-item" role="presentation">
                            <button class="nav-link active" id="overview-tab" data-bs-toggle="tab" data-bs-target="#overview-pane" type="button" role="tab">
                                Overview &amp; Specs
                            </button>
                        </li>
                        <li class="nav-item" role="presentation">
                            <button class="nav-link" id="seller-tab" data-bs-toggle="tab" data-bs-target="#seller-pane" type="button" role="tab">
                                Seller Info &amp; Policy
                            </button>
                        </li>
                        <li class="nav-item" role="presentation">
                            <button class="nav-link" id="reviews-tab" data-bs-toggle="tab" data-bs-target="#reviews-pane" type="button" role="tab">
                                Reviews ({{ $product->reviews->where('status', 'approved')->count() }})
                            </button>
                        </li>
                    </ul>

                    <div class="tab-content" id="productDetailTabsContent">
                        
                        {{-- Tab 1: Overview & Highlights --}}
                        <div class="tab-pane fade show active" id="overview-pane" role="tabpanel">
                            
                            {{-- AppSumo Style Feature Highlights Matrix --}}
                            <div class="feature-matrix-grid mb-4">
                                <div class="feature-matrix-card">
                                    <div class="feature-matrix-icon">
                                        @if($product->delivery_method === 'license_key') <i class="fas fa-key"></i>
                                        @elseif($product->delivery_method === 'account_credentials') <i class="fas fa-user-lock"></i>
                                        @elseif($product->delivery_method === 'download') <i class="fas fa-cloud-download-alt"></i>
                                        @else <i class="fas fa-bolt"></i>
                                        @endif
                                    </div>
                                    <div>
                                        <div class="fw-bold text-dark" style="font-size: 13.5px;">Instant Delivery</div>
                                        <div class="text-muted" style="font-size: 11.5px;">Automated key issuance in portal</div>
                                    </div>
                                </div>

                                <div class="feature-matrix-card">
                                    <div class="feature-matrix-icon" style="background: #ECFDF5; color: #059669;">
                                        <i class="fas fa-shield-alt"></i>
                                    </div>
                                    <div>
                                        <div class="fw-bold text-dark" style="font-size: 13.5px;">100% Guaranteed</div>
                                        <div class="text-muted" style="font-size: 11.5px;">Verified authentic digital assets</div>
                                    </div>
                                </div>

                                <div class="feature-matrix-card">
                                    <div class="feature-matrix-icon" style="background: #FEF3C7; color: #D97706;">
                                        <i class="fas fa-lock"></i>
                                    </div>
                                    <div>
                                        <div class="fw-bold text-dark" style="font-size: 13.5px;">SSL Encrypted</div>
                                        <div class="text-muted" style="font-size: 11.5px;">256-bit safe checkout</div>
                                    </div>
                                </div>
                            </div>

                            {{-- Description --}}
                            <h4 class="fw-bold text-dark mb-3" style="font-size: 18px;">Product Description</h4>
                            <div class="text-secondary leading-relaxed" style="font-size: 15px; line-height: 1.8; white-space: pre-wrap;">{{ $product->description }}</div>

                            {{-- Tags --}}
                            @php
                                $tagsArray = is_array($product->tags) 
                                    ? $product->tags 
                                    : (is_string($product->tags) ? array_filter(array_map('trim', explode(',', $product->tags))) : []);
                            @endphp
                            @if(!empty($tagsArray))
                                <div class="d-flex align-items-center gap-2 flex-wrap mt-4 pt-3 border-top">
                                    <span class="text-muted small fw-bold text-uppercase me-1"><i class="fas fa-tags me-1"></i> Tags:</span>
                                    @foreach($tagsArray as $tag)
                                        <a href="{{ route('home', ['search' => $tag]) }}" class="badge bg-light text-dark border rounded-pill text-decoration-none px-2.5 py-1" style="font-size: 11px; font-weight: 500;">
                                            #{{ $tag }}
                                        </a>
                                    @endforeach
                                </div>
                            @endif
                        </div>

                        {{-- Tab 2: Vendor Info & Policy --}}
                        <div class="tab-pane fade" id="seller-pane" role="tabpanel">
                            <div class="d-flex align-items-center gap-3 mb-3 p-3 bg-light rounded-3 border">
                                <div class="seller-avatar-box" style="width: 56px; height: 56px; font-size: 22px;">
                                    {{ $vendorInitials }}
                                </div>
                                <div>
                                    <h5 class="fw-bold text-dark mb-1">{{ $vendorName }}</h5>
                                    <div class="text-muted small">Verified Partner Marketplace Vendor</div>
                                </div>
                            </div>
                            <p class="text-muted small mb-0" style="line-height: 1.6;">
                                All purchases from {{ $vendorName }} are protected by XSITE digital escrow protection. License keys, activation steps, and digital account credentials are dispatched directly into your customer portal upon successful payment.
                            </p>
                        </div>

                        {{-- Tab 3: Verified Reviews --}}
                        <div class="tab-pane fade" id="reviews-pane" role="tabpanel">
                            
                            {{-- Review Submission Form --}}
                            @auth
                                @if($hasPurchased && !$hasReviewed)
                                    <div class="card border-0 shadow-sm rounded-4 p-4 mb-4" style="background: #F8FAFC; border: 1px solid #E2E8F0;">
                                        <h5 class="fw-bold text-dark mb-2"><i class="fas fa-pen-nib text-primary me-2"></i>Write a Verified Customer Review</h5>
                                        <p class="text-muted small mb-3">Share your experience with product setup, key activation, or vendor response.</p>
                                        
                                        <form action="{{ route('reviews.store', $product->id) }}" method="POST">
                                            @csrf
                                            <div class="mb-3">
                                                <label class="form-label text-muted small fw-bold text-uppercase d-block mb-1">Your Rating</label>
                                                <div class="star-rating">
                                                    <input type="radio" id="star5" name="rating" value="5" required />
                                                    <label for="star5" title="5 stars">★</label>
                                                    <input type="radio" id="star4" name="rating" value="4" />
                                                    <label for="star4" title="4 stars">★</label>
                                                    <input type="radio" id="star3" name="rating" value="3" />
                                                    <label for="star3" title="3 stars">★</label>
                                                    <input type="radio" id="star2" name="rating" value="2" />
                                                    <label for="star2" title="2 stars">★</label>
                                                    <input type="radio" id="star1" name="rating" value="1" />
                                                    <label for="star1" title="1 star">★</label>
                                                </div>
                                            </div>
                                            <div class="mb-3">
                                                <textarea name="body" rows="3" class="form-control rounded-3" style="border-color: #CBD5E1; font-size: 14px;" placeholder="Describe your experience with product setup..." required minlength="10" maxlength="1000"></textarea>
                                            </div>
                                            <button type="submit" class="btn btn-primary fw-bold rounded-3 px-4 py-2 border-0" style="background: #4F46E5;">
                                                Submit Review
                                            </button>
                                        </form>
                                    </div>
                                @endif
                            @endauth

                            {{-- Review List --}}
                            @php $approvedReviews = $product->reviews->where('status', 'approved'); @endphp
                            @forelse($approvedReviews as $review)
                                <div class="review-card-item">
                                    <div class="d-flex align-items-center justify-content-between mb-2">
                                        <div class="d-flex align-items-center gap-2.5">
                                            <div class="rounded-circle bg-light d-flex justify-content-center align-items-center fw-bold border" style="width: 36px; height: 36px; color: #4F46E5; font-size: 14px;">
                                                {{ strtoupper(substr($review->customer->name ?? 'User', 0, 1)) }}
                                            </div>
                                            <div>
                                                <div class="fw-bold text-dark" style="font-size: 14px;">
                                                    {{ $review->customer->name ?? 'Customer' }}
                                                    <span class="badge bg-success-subtle text-success border border-success-subtle ms-1.5" style="font-size: 9.5px;">
                                                        <i class="fas fa-check-circle me-1"></i> Verified Purchase
                                                    </span>
                                                </div>
                                                <span class="text-muted" style="font-size: 11px;">{{ $review->created_at->format('M d, Y') }}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="mb-2">
                                        @for($i = 1; $i <= 5; $i++)
                                            <span class="{{ $i <= $review->rating ? 'text-warning' : 'text-muted opacity-25' }}">★</span>
                                        @endfor
                                    </div>
                                    <p class="mb-0 text-dark" style="font-size: 14px; line-height: 1.6;">{{ $review->body }}</p>
                                </div>
                            @empty
                                <div class="text-center py-4 bg-light rounded-4 border">
                                    <i class="fas fa-comment-slash fs-2 text-muted opacity-25 mb-2"></i>
                                    <h6 class="fw-bold text-dark">No reviews yet</h6>
                                    <p class="text-muted small mb-0">Be the first verified customer to review this product!</p>
                                </div>
                            @endforelse

                        </div>

                    </div>
                </div>

            </div>

            <!-- RIGHT COLUMN: STICKY BUY BOX (FIVERR / ENVATO / APPSUMO STYLE) -->
            <div class="col-12 col-lg-5 col-xl-4">
                <div class="fiverr-buy-box">
                    
                    @php
                        $firstVariant = $product->variants->first();
                        $basePrice     = $firstVariant?->price ?? 0;
                        $discountPrice = $firstVariant?->discount_price;
                        $hasDiscount   = $discountPrice && $discountPrice > 0 && $discountPrice < $basePrice;
                        $displayPrice  = $hasDiscount ? $discountPrice : $basePrice;
                    @endphp

                    {{-- Form for Cart Add / Direct Buy --}}
                    <form id="productForm" action="/cart/add" method="POST">
                        @csrf
                        <input type="hidden" name="product_id" value="{{ $product->id }}">
                        <input type="hidden" id="form_variant_id" name="variant_id" value="{{ $firstVariant?->id ?? '' }}">

                        {{-- Price Header Box --}}
                        <div class="d-flex align-items-baseline justify-content-between mb-3 pb-3 border-bottom">
                            <div>
                                <span class="text-muted fw-bold text-uppercase d-block mb-1" style="font-size: 11px; letter-spacing: 0.5px;">Product Price</span>
                                @if($hasDiscount)
                                    <div class="d-flex align-items-baseline gap-2">
                                        <span class="fw-bold text-dark" style="font-size: 30px; letter-spacing: -0.5px;">${{ number_format($displayPrice, 2) }}</span>
                                        <span class="text-decoration-line-through text-muted fw-semibold" style="font-size: 15px;">${{ number_format($basePrice, 2) }}</span>
                                    </div>
                                @else
                                    <span class="fw-bold text-dark" style="font-size: 30px; letter-spacing: -0.5px;">${{ number_format($displayPrice, 2) }}</span>
                                @endif
                            </div>
                            @if($hasDiscount)
                                <span class="plan-discount-pill" style="font-size: 12px; padding: 3px 8px;">-{{ round((($basePrice - $discountPrice) / $basePrice) * 100) }}% OFF</span>
                            @endif
                        </div>

                        {{-- Variant Plan Options (Fiverr Tier Selection) --}}
                        @if($product->variants->count() > 1)
                            <div class="mb-4">
                                <label class="fw-bold text-dark small text-uppercase mb-2 d-block" style="font-size: 11px; letter-spacing: 0.5px;">Select Package Option</label>
                                <div class="plan-cards-container">
                                    @foreach($product->variants as $index => $variant)
                                        @php
                                            $vBase = $variant->price;
                                            $vDisc = $variant->discount_price;
                                            $vHasDisc = $vDisc && $vDisc > 0 && $vDisc < $vBase;
                                            $vFinal = $vHasDisc ? $vDisc : $vBase;
                                            $vPct = $vHasDisc ? round((($vBase - $vDisc) / $vBase) * 100) : 0;
                                            $vInst = $variant->delivery_config['instructions'] ?? $product->delivery_instructions ?? '';
                                            $vStockData = $variantStock[$variant->id] ?? ['in_stock' => true, 'stock_count' => 999, 'method' => $product->delivery_method];
                                            $vStock = $vStockData['stock_count'] ?? 999;
                                            $isSoldOut = !$vStockData['in_stock'];
                                            $vMethod = $vStockData['method'] ?? $product->delivery_method ?? 'manual';
                                            $methodIcons = [
                                                'download' => '📁 File Download',
                                                'license_key' => '🔑 License Key',
                                                'account_credentials' => '🔐 Account Access',
                                                'access_link' => '🔗 Access Link',
                                                'manual' => '✋ Manual Delivery',
                                                'mixed' => '📦 Bundle Delivery',
                                            ];
                                        @endphp
                                        <label class="plan-card {{ $index === 0 ? 'active' : '' }} {{ $isSoldOut ? 'opacity-75' : '' }}" 
                                               data-instructions="{{ e($vInst) }}"
                                               data-stock="{{ $vStock }}"
                                               onclick="selectPlanCard(this, '{{ $variant->id }}', {{ $vFinal }}, {{ $vHasDisc ? $vBase : 'null' }}, {{ $vPct }}, {{ $vStock }})">
                                            <input type="radio" name="ui_variant_selector" value="{{ $variant->id }}" class="d-none" {{ $index === 0 ? 'checked' : '' }}>
                                            <div class="plan-card-left">
                                                <div class="plan-radio-indicator"></div>
                                                <div>
                                                    <div class="plan-title d-flex align-items-center gap-2">
                                                        {{ $variant->name }}
                                                        @if($isSoldOut)
                                                            <span class="badge bg-danger text-white rounded-pill px-2 py-0.5" style="font-size:10px;">Out of Stock</span>
                                                        @elseif($vStock < 999)
                                                            <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-0.5" style="font-size:10px;">{{ $vStock }} in stock</span>
                                                        @endif
                                                    </div>
                                                    <div class="text-muted" style="font-size: 11px;">
                                                        <span class="me-2">{{ $methodIcons[$vMethod] ?? '⚡ Digital Delivery' }}</span>
                                                        @if($variant->duration_days)
                                                            <span>&bull; {{ $variant->duration_days }} Days License</span>
                                                        @else
                                                            <span>&bull; Lifetime Access</span>
                                                        @endif
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="text-end ms-auto">
                                                @if($vHasDisc)
                                                    <span class="plan-old-price">${{ number_format($vBase, 2) }}</span>
                                                    <span class="plan-price">${{ number_format($vFinal, 2) }}</span>
                                                @else
                                                    <span class="plan-price">${{ number_format($vFinal, 2) }}</span>
                                                @endif
                                            </div>
                                        </label>
                                    @endforeach
                                </div>
                            </div>
                        @endif

                        {{-- Quantity Selector --}}
                        <div class="d-flex align-items-center justify-content-between mb-4">
                            <span class="fw-bold text-dark small" style="font-size: 13px;">Quantity</span>
                            <div class="qty-selector">
                                <button type="button" class="qty-btn" onclick="decreaseQty()">-</button>
                                <input type="number" id="qtyInput" name="quantity" class="qty-input" value="1" min="1" max="{{ $availableStock > 0 ? $availableStock : 1 }}" readonly>
                                <button type="button" class="qty-btn" onclick="increaseQty()">+</button>
                            </div>
                        </div>

                        {{-- Action Buttons --}}
                        <div class="d-flex flex-column gap-2 mb-4">
                            <button type="submit" formaction="{{ route('checkout.direct') }}" class="btn-get-access-fiverr w-100">
                                <i class="fas fa-bolt me-2"></i> Get Access Now
                            </button>
                            <button type="submit" class="btn-add-cart-fiverr w-100">
                                <i class="fas fa-shopping-cart me-2"></i> Add to Cart
                            </button>
                        </div>

                        {{-- 3-Pillar Buyer Guarantee Section --}}
                        <div class="guarantee-matrix-box">
                            <div class="guarantee-item">
                                <div class="guarantee-icon-wrap" style="background: #ECFDF5; color: #059669;">
                                    <i class="fas fa-shield-halved"></i>
                                </div>
                                <div>
                                    <div class="fw-bold text-dark" style="font-size: 12px;">XSITE Buyer Shield</div>
                                    <div class="text-muted" style="font-size: 11px;">100% Escrow Protection &amp; Money-Back Guarantee</div>
                                </div>
                            </div>
                            <div class="guarantee-item">
                                <div class="guarantee-icon-wrap" style="background: #EEF2FF; color: #4F46E5;">
                                    <i class="fas fa-bolt"></i>
                                </div>
                                <div>
                                    <div class="fw-bold text-dark" style="font-size: 12px;">Instant Automated Dispatch</div>
                                    <div class="text-muted" style="font-size: 11px;">Serial keys &amp; links unlocked immediately upon checkout</div>
                                </div>
                            </div>
                            <div class="guarantee-item">
                                <div class="guarantee-icon-wrap" style="background: #FEF3C7; color: #D97706;">
                                    <i class="fas fa-lock"></i>
                                </div>
                                <div>
                                    <div class="fw-bold text-dark" style="font-size: 12px;">Stripe 256-Bit SSL Encryption</div>
                                    <div class="text-muted" style="font-size: 11px;">PCI-DSS bank-grade verified checkout encryption</div>
                                </div>
                            </div>
                        </div>

                    </form>

                </div>
            </div>

        </div>

        {{-- 3. RELATED PRODUCTS --}}
        @if(isset($relatedProducts) && $relatedProducts->isNotEmpty())
            <div class="mt-5 pt-5 border-top">
                <h3 class="fw-bold text-dark mb-4" style="color: #0F1B4C;">You Might Also Like</h3>
                <div class="row g-4">
                    @foreach($relatedProducts as $relProduct)
                        <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                            @include('partials.product-listing', ['product' => $relProduct])
                        </div>
                    @endforeach
                </div>
            </div>
        @endif

    </div>
</div>

{{-- 4. STICKY MOBILE PURCHASE DOCK --}}
<div class="mobile-sticky-buy-dock" id="mobileStickyBuyDock">
    <div class="d-flex align-items-center gap-2.5">
        @php $dockThumb = $product->images->where('is_primary', true)->first() ?? $product->images->first(); @endphp
        @if($dockThumb)
            <img src="{{ xsite_asset($dockThumb->path) }}" alt="{{ $product->title }}" style="width: 44px; height: 44px; border-radius: 8px; object-fit: contain; border: 1px solid #E2E8F0; background: #fff; flex-shrink: 0;">
        @endif
        <div>
            <div class="fw-bold text-dark text-truncate" id="mobileDockPlanTitle" style="max-width: 130px; font-size: 12px;">
                {{ $firstVariant?->name ?? 'Standard' }}
            </div>
            <div class="d-flex align-items-baseline gap-1">
                <span class="fw-bold text-dark" id="mobileDockPrice" style="font-size: 17px;">${{ number_format($displayPrice, 2) }}</span>
                @if($hasDiscount)
                    <span class="text-decoration-line-through text-muted" id="mobileDockOldPrice" style="font-size: 11px;">${{ number_format($basePrice, 2) }}</span>
                @else
                    <span class="text-decoration-line-through text-muted d-none" id="mobileDockOldPrice" style="font-size: 11px;"></span>
                @endif
            </div>
        </div>
    </div>
    <div class="d-flex align-items-center gap-2">
        <button type="button" onclick="document.getElementById('productForm').submit();" class="btn btn-primary fw-bold px-3.5 py-2 rounded-3 border-0 shadow-sm" style="background: linear-gradient(135deg, #6366F1, #4F46E5); font-size: 13.5px;">
            <i class="fas fa-bolt me-1"></i> Get Access
        </button>
    </div>
</div>

@endsection

@push('scripts')
<script>
function selectPlanCard(card, variantId, finalPrice, basePrice, discountPct, stockCount) {
    document.querySelectorAll('.plan-card').forEach(el => el.classList.remove('active'));
    card.classList.add('active');
    
    document.getElementById('form_variant_id').value = variantId;

    // Update Mobile Dock Information
    var planTitleEl = card.querySelector('.plan-title');
    var planTitle = planTitleEl ? planTitleEl.textContent.trim() : 'Selected Package';
    var dockTitle = document.getElementById('mobileDockPlanTitle');
    if (dockTitle) dockTitle.textContent = planTitle;

    var dockPrice = document.getElementById('mobileDockPrice');
    if (dockPrice) dockPrice.textContent = '$' + parseFloat(finalPrice).toFixed(2);

    var dockOld = document.getElementById('mobileDockOldPrice');
    if (dockOld) {
        if (basePrice && basePrice > finalPrice) {
            dockOld.textContent = '$' + parseFloat(basePrice).toFixed(2);
            dockOld.classList.remove('d-none');
        } else {
            dockOld.classList.add('d-none');
        }
    }

    let getAccessBtn = document.querySelector('.btn-get-access-fiverr');
    let addCartBtn   = document.querySelector('.btn-add-cart-fiverr');

    if (stockCount === 0) {
        if (getAccessBtn) {
            getAccessBtn.disabled = true;
            getAccessBtn.style.opacity = '0.6';
            getAccessBtn.style.cursor = 'not-allowed';
            getAccessBtn.innerHTML = '<i class="fas fa-ban me-2"></i> Out of Stock';
        }
        if (addCartBtn) {
            addCartBtn.disabled = true;
            addCartBtn.style.opacity = '0.6';
            addCartBtn.style.cursor = 'not-allowed';
            addCartBtn.innerHTML = 'Out of Stock';
        }
    } else {
        if (getAccessBtn) {
            getAccessBtn.disabled = false;
            getAccessBtn.style.opacity = '1';
            getAccessBtn.style.cursor = 'pointer';
            getAccessBtn.innerHTML = '<i class="fas fa-bolt me-2"></i> Get Access Now';
        }
        if (addCartBtn) {
            addCartBtn.disabled = false;
            addCartBtn.style.opacity = '1';
            addCartBtn.style.cursor = 'pointer';
            addCartBtn.innerHTML = '<i class="fas fa-shopping-cart me-2"></i> Add to Cart';
        }
    }
}

function changeMainImage(src, thumbElement) {
    var mainImg = document.getElementById('mainImage');
    if (mainImg) {
        mainImg.style.opacity = 0;
        setTimeout(function() {
            mainImg.src = src;
            mainImg.style.opacity = 1;
        }, 150);
    }

    var thumbs = document.querySelectorAll('.thumb-btn');
    thumbs.forEach(function(el) { el.classList.remove('active'); });
    thumbElement.classList.add('active');
}

function increaseQty() {
    var input = document.getElementById('qtyInput');
    if(input && !input.disabled && parseInt(input.value) < parseInt(input.max)) {
        input.value = parseInt(input.value) + 1;
    }
}

function decreaseQty() {
    var input = document.getElementById('qtyInput');
    if(input && !input.disabled && parseInt(input.value) > parseInt(input.min)) {
        input.value = parseInt(input.value) - 1;
    }
}

// Mobile Dock Scroll Listener
document.addEventListener('DOMContentLoaded', function() {
    var dock = document.getElementById('mobileStickyBuyDock');
    if (dock) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 220) {
                dock.style.transform = 'translateY(0)';
            } else {
                dock.style.transform = 'translateY(100%)';
            }
        });
        if (window.scrollY <= 220) {
            dock.style.transform = 'translateY(100%)';
        }
    }
});
</script>
@endpush
