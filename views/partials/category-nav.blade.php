<div class="cat-nav-wrapper">
    <nav class="cat-nav d-none d-lg-block" style="background: #ffffff; border-bottom: 1px solid #E2E8F0; padding: 8px 0;">
        <div class="xs-wrap d-flex align-items-center justify-content-start gap-4">
            {{-- Hamburger Button on White Bar (Icon Only - Solid Deep Navy) --}}
            <button class="cat-menu-btn text-decoration-none border-0 flex-shrink-0 shadow-sm" type="button" data-bs-toggle="offcanvas" data-bs-target="#sidebarOffcanvas" aria-controls="sidebarOffcanvas" aria-label="All categories menu" style="background: #0F1B4C !important; color: #FFFFFF !important; width: 38px; height: 38px; padding: 0; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;">
                <i class="fas fa-bars text-white fs-6"></i>
            </button>

            {{-- Left-Aligned Main Categories (Digital & Virtual Only) --}}
            @php
                $allCats = isset($categories) ? $categories : collect();
                $mainCats = $allCats->whereNull('parent_id')->filter(function($cat) {
                    $name = strtolower($cat->name ?? '');
                    $slug = strtolower($cat->slug ?? '');
                    return str_contains($name, 'digital') || str_contains($name, 'virtual') || str_contains($slug, 'digital') || str_contains($slug, 'virtual');
                });
            @endphp
            <div class="d-flex align-items-center gap-4 overflow-hidden" style="white-space: nowrap;">
                @foreach($mainCats as $mainCat)
                    <a href="{{ route('home', ['cat' => $mainCat->slug]) }}" 
                       class="main-cat-top-link text-decoration-none fw-bold {{ request('cat') == $mainCat->slug ? 'active' : '' }}"
                       style="font-size: 14px; color: {{ request('cat') == $mainCat->slug ? '#4F46E5' : '#1E293B' }}; transition: color 0.2s ease;">
                        {{ $mainCat->name }}
                    </a>
                @endforeach
            </div>
        </div>
    </nav>

    {{-- Always Visible Sub-Navbar Slider --}}
    <div class="shadow-sm border-bottom py-2 position-relative" style="background: #F8FAFC;">
        <div class="xs-wrap position-relative d-flex align-items-center">
            {{-- Left Scroll Button --}}
            <button type="button" class="btn btn-sm btn-light rounded-circle shadow-sm position-absolute start-0 ms-1 d-flex align-items-center justify-content-center subcat-scroll-btn" 
                    onclick="slideSubCats(-250)" style="z-index: 10; width: 28px; height: 28px; border: 1px solid #CBD5E1; background: #ffffff;" title="Scroll Left">
                <i class="fas fa-chevron-left" style="font-size: 11px; color: #475569;"></i>
            </button>

            {{-- Scrollable Subcategories Container --}}
            <div id="subCatSlider" class="d-flex align-items-center" style="overflow-x: auto; scroll-behavior: smooth; gap: 10px; padding: 2px 36px; -ms-overflow-style: none; scrollbar-width: none;">
                @php
                    $subCats = $allCats->whereNotNull('parent_id');
                @endphp
                @if($subCats->isNotEmpty())
                    @foreach($subCats as $cat)
                        <a href="{{ route('home', ['cat' => $cat->slug]) }}" class="sub-cat-link {{ request('cat') == $cat->slug ? 'active' : '' }}">
                            {{ $cat->name }}
                        </a>
                    @endforeach
                @else
                    <span class="text-muted px-2 py-1" style="font-size: 13px; font-weight: 500;">
                        All product categories available above.
                    </span>
                @endif
            </div>

            {{-- Right Scroll Button --}}
            <button type="button" class="btn btn-sm btn-light rounded-circle shadow-sm position-absolute end-0 me-1 d-flex align-items-center justify-content-center subcat-scroll-btn" 
                    onclick="slideSubCats(250)" style="z-index: 10; width: 28px; height: 28px; border: 1px solid #CBD5E1; background: #ffffff;" title="Scroll Right">
                <i class="fas fa-chevron-right" style="font-size: 11px; color: #475569;"></i>
            </button>
        </div>
    </div>

    <script>
        function slideSubCats(amount) {
            var slider = document.getElementById('subCatSlider');
            if (slider) {
                slider.scrollBy({ left: amount, behavior: 'smooth' });
            }
        }
    </script>

    <style>
        #subCatSlider::-webkit-scrollbar { display: none; }
        .main-cat-top-link:hover { color: #4F46E5 !important; }
        .main-cat-top-link.active { color: #4F46E5 !important; font-weight: 700 !important; }
        .sub-cat-link { 
            transition: all 0.2s ease; 
            display: inline-block;
            font-size: 13px;
            font-weight: 500;
            color: #475569 !important;
            padding: 5px 14px !important;
            white-space: nowrap;
            background-color: #ffffff;
            border: 1px solid #E2E8F0;
            border-radius: 20px;
        }
        .sub-cat-link:hover, .sub-cat-link.active { 
            color: #ffffff !important;
            border-color: #4F46E5;
            background-color: #4F46E5;
            box-shadow: 0 3px 8px rgba(79, 70, 229, 0.25);
        }
        .subcat-scroll-btn:hover {
            background-color: #EEF2FF !important;
            border-color: #818CF8 !important;
        }
    </style>
</div>


{{-- Offcanvas Sidebar Menu (Native Responsive Offcanvas) --}}
<div class="offcanvas offcanvas-start border-0 shadow-lg" tabindex="-1" id="sidebarOffcanvas" aria-labelledby="sidebarOffcanvasLabel">
    
    {{-- Unified Header with Profile / Auth (Deep Navy & Indigo Gradient) --}}
    <div class="offcanvas-header border-0 p-0 position-relative" style="background: linear-gradient(135deg, #0F1B4C 0%, #1E1B4B 100%);">
        <div class="position-absolute top-0 start-0 w-100 h-100" style="background: radial-gradient(circle at top right, rgba(79, 70, 229, 0.25) 0%, transparent 65%);"></div>
        <div class="w-100 p-4 position-relative z-index-1">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <a href="{{ route('home') }}" class="text-decoration-none text-white fw-bold fs-5 d-flex align-items-center gap-2" style="letter-spacing:-0.5px;">
                    <div class="d-flex align-items-center justify-content-center rounded-3 fw-bold text-white shadow-sm" style="width: 36px; height: 36px; font-size: 18px; background: linear-gradient(135deg, #4F46E5, #ec4899); box-shadow: 0 4px 14px rgba(79, 70, 229, 0.4);">X</div>
                    <span style="font-weight: 800; letter-spacing: 0.5px;">XSITE</span>
                </a>
                <button type="button" class="btn-close btn-close-white shadow-none" data-bs-dismiss="offcanvas" aria-label="Close" style="opacity: 0.8; transition: opacity 0.2s;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.8'"></button>
            </div>
            
            @auth
                <div class="d-flex align-items-center gap-3 mt-3 pt-3 border-top border-white border-opacity-10 mb-3">
                    <div class="text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow" style="width: 48px; height: 48px; font-size: 18px; background: linear-gradient(135deg, #4F46E5, #6366F1); border: 2px solid rgba(255,255,255,0.25); flex-shrink: 0;">
                        {{ strtoupper(substr(auth()->user()->name, 0, 1)) }}
                    </div>
                    <div class="min-w-0">
                        <div class="fw-bold text-white text-truncate lh-sm" style="font-size: 15px; letter-spacing:-0.3px;">{{ auth()->user()->name }}</div>
                        <div class="text-white-50 text-truncate small mb-1" style="font-size: 12px;">{{ auth()->user()->email }}</div>
                        <div class="d-inline-block px-2.5 py-0.5 rounded-pill" style="font-size: 10.5px; font-weight: 600; background: rgba(255,255,255,0.15); color: #E0E7FF; border: 1px solid rgba(255,255,255,0.15);">
                            @if(auth()->user()->role === 'super_admin') <i class="fas fa-crown text-warning me-1"></i> Super Admin
                            @elseif(auth()->user()->role === 'vendor') <i class="fas fa-check-circle text-info me-1"></i> Verified Vendor
                            @else <i class="fas fa-user me-1"></i> Customer
                            @endif
                        </div>
                    </div>
                </div>

                {{-- Action Button embedded cleanly in header --}}
                <div class="pt-1">
                    @if(auth()->user()->role === 'super_admin')
                        <a href="{{ route('admin.dashboard') }}" class="btn btn-primary w-100 fw-bold py-2 rounded-3 text-white border-0 d-flex align-items-center justify-content-center gap-2" style="font-size: 13.5px; background: linear-gradient(135deg, #1E293B, #0F172A); box-shadow: 0 4px 12px rgba(0,0,0,0.2);"><i class="fas fa-tachometer-alt text-info"></i> Admin Control Panel</a>
                    @elseif(auth()->user()->role === 'vendor')
                        <a href="{{ route('vendor.dashboard') }}" class="btn btn-primary w-100 fw-bold py-2 rounded-3 text-white border-0 d-flex align-items-center justify-content-center gap-2" style="font-size: 13.5px; background: linear-gradient(135deg, #4F46E5, #6C3BFC); box-shadow: 0 4px 14px rgba(79, 70, 229, 0.4);"><i class="fas fa-store text-white-50"></i> Vendor Dashboard</a>
                    @else
                        <a href="{{ route('customer.portal.orders') }}" class="btn btn-primary w-100 fw-bold py-2 rounded-3 text-white border-0 d-flex align-items-center justify-content-center gap-2" style="font-size: 13.5px; background: linear-gradient(135deg, #4F46E5, #4338CA); box-shadow: 0 4px 14px rgba(79, 70, 229, 0.35);"><i class="fas fa-box text-white-50"></i> Customer Portal</a>
                    @endif
                </div>
            @else
                <div class="d-flex align-items-center gap-3 mt-3 pt-3 border-top border-white border-opacity-10 mb-3">
                    <div class="rounded-circle d-flex align-items-center justify-content-center shadow" style="width: 46px; height: 46px; font-size: 18px; background: rgba(255,255,255,0.1); border: 2px solid rgba(255,255,255,0.2); color: rgba(255,255,255,0.8); flex-shrink: 0;">
                        <i class="fas fa-user"></i>
                    </div>
                    <div>
                        <div class="fw-bold text-white lh-sm" style="font-size: 15px;">Welcome, Guest</div>
                        <a href="/login" class="text-white text-decoration-none fw-semibold mt-1.5 d-inline-block px-3 py-1 rounded-pill transition-all hover-scale" style="font-size: 12px; background: linear-gradient(135deg, #4F46E5, #6C3BFC); box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4);">
                            Sign In / Register
                        </a>
                    </div>
                </div>

                <div class="pt-1">
                    <a href="{{ route('vendor.register') }}" class="btn w-100 fw-bold py-2 rounded-3 d-flex align-items-center justify-content-center gap-2 text-white border-0 hover-scale" style="background: linear-gradient(135deg, #4F46E5, #6C3BFC); box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4); font-size: 13.5px;">
                        <i class="fas fa-store text-white-50"></i> Start Selling Today
                    </a>
                </div>
            @endauth
        </div>
    </div>
    
    {{-- Body Navigation --}}
    <div class="offcanvas-body p-0" style="overflow-x: hidden; background: #FFFFFF;">
        <div class="p-3 pt-3">
            {{-- Section 1: Main Navigation --}}
            <div class="text-muted fw-bold text-uppercase mb-2 px-2" style="font-size: 11px; letter-spacing: 0.8px;">Main Menu</div>
            
            <a href="{{ route('home') }}" class="sidebar-link mb-1.5 {{ !request('cat') ? 'is-active' : '' }} d-flex align-items-center px-3 py-2 text-decoration-none">
                <div class="sidebar-icon-box me-3">
                    <i class="fas fa-home"></i>
                </div>
                <span class="fw-bold" style="font-size: 14.5px;">Home</span>
            </a>

            <a href="/cart" class="sidebar-link mb-1.5 d-flex align-items-center px-3 py-2 text-decoration-none">
                <div class="sidebar-icon-box me-3">
                    <i class="fas fa-shopping-cart"></i>
                </div>
                <span class="flex-grow-1 fw-bold" style="font-size: 14.5px;">My Shopping Cart</span>
                @php $cartCount = count(session()->get('cart', [])); @endphp
                @if($cartCount > 0)
                    <span class="badge rounded-pill bg-danger" style="font-size: 11px; padding: 4px 8px; box-shadow: 0 2px 6px rgba(239, 68, 68, 0.4);">{{ $cartCount }}</span>
                @endif
            </a>

            @auth
                <a href="{{ route('customer.portal.orders') }}" class="sidebar-link mb-1.5 d-flex align-items-center px-3 py-2 text-decoration-none">
                    <div class="sidebar-icon-box me-3">
                        <i class="fas fa-shopping-bag"></i>
                    </div>
                    <span class="fw-bold" style="font-size: 14.5px;">My Orders</span>
                </a>
            @endauth

            {{-- Section 2: Categories --}}
            <div class="text-muted fw-bold text-uppercase mt-3 mb-1.5 px-2" style="font-size: 10.5px; letter-spacing: 0.8px;">Product Categories</div>
            @if(isset($categories) && $categories->isNotEmpty())
                @foreach($categories->whereNull('parent_id') as $cat)
                    @php
                        $nameLower = strtolower($cat->name ?? '');
                        $slugLower = strtolower($cat->slug ?? '');
                        $isComingSoon = str_contains($nameLower, 'physical') || str_contains($nameLower, 'import') || str_contains($slugLower, 'physical') || str_contains($slugLower, 'import');
                    @endphp
                    @if($isComingSoon)
                        <div class="sidebar-link is-coming-soon mb-1 d-flex align-items-center justify-content-between px-3 py-1.5 text-decoration-none">
                            <div class="d-flex align-items-center">
                                <div class="sidebar-icon-box me-2.5">
                                    <i class="{{ $cat->icon ?: 'fas fa-box' }}"></i>
                                </div>
                                <span class="fw-semibold text-muted" style="font-size: 13.5px;">{{ $cat->name }}</span>
                            </div>
                            <span class="badge-coming-soon">Coming Soon</span>
                        </div>
                    @else
                        <a href="{{ route('home', ['cat' => $cat->slug]) }}"
                           class="sidebar-link mb-1 {{ request('cat') == $cat->slug ? 'is-active' : '' }} d-flex align-items-center px-3 py-1.5 text-decoration-none">
                            <div class="sidebar-icon-box me-2.5">
                                <i class="{{ $cat->icon ?: 'fas fa-tag' }}"></i>
                            </div>
                            <span class="fw-bold" style="font-size: 13.5px;">{{ $cat->name }}</span>
                        </a>
                    @endif
                @endforeach
            @endif

            {{-- Section 3: Authentication Actions --}}
            @auth
                <div class="mt-3 px-2 pt-2 border-top">
                    <form method="POST" action="/logout">
                        @csrf
                        <button type="submit" class="btn btn-light w-100 text-danger fw-bold shadow-sm py-1.5 rounded-3 d-flex align-items-center justify-content-center gap-2" style="font-size: 13px; border: 1px solid #FCA5A5; background: #FEF2F2; transition: all 0.2s;" onmouseover="this.style.background='#FEE2E2'" onmouseout="this.style.background='#FEF2F2'">
                            <i class="fas fa-sign-out-alt"></i> Sign Out
                        </button>
                    </form>
                </div>
            @endauth
            
            <div class="text-center mt-3 mb-2">
                <div class="text-muted fw-semibold" style="font-size: 10.5px;">&copy; {{ date('Y') }} XSITE Marketplace &bull; All Rights Reserved</div>
            </div>
        </div>
    </div>

    <style>
        .hover-scale:hover {
            transform: translateY(-2px);
        }
        .sidebar-icon-box {
            width: 34px;
            height: 34px;
            border-radius: 10px;
            background: #F1F5F9;
            color: #64748B;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            transition: all 0.25s ease;
            flex-shrink: 0;
        }
        .sidebar-link {
            transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
            border-radius: 12px;
            color: #1E293B !important;
            border: 1px solid transparent;
            padding: 8px 12px;
        }
        .sidebar-link:hover {
            background-color: #F8FAFC !important;
            color: #0F172A !important;
            transform: translateX(6px);
            border-color: #E2E8F0;
            box-shadow: 0 4px 12px rgba(15, 27, 76, 0.04);
        }
        .sidebar-link:hover .sidebar-icon-box { 
            background: #EEF2FF;
            color: #4F46E5;
            transform: scale(1.08);
        }
        .sidebar-link.is-active {
            background: linear-gradient(135deg, #EEF2FF, #E0E7FF) !important;
            color: #4F46E5 !important;
            border-color: rgba(79, 70, 229, 0.25);
            box-shadow: 0 4px 12px rgba(79, 70, 229, 0.12);
        }
        .sidebar-link.is-active .sidebar-icon-box {
            background: #4F46E5;
            color: #FFFFFF;
        }
    </style>
</div>
