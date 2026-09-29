@extends('layouts.main')

@section('content')

{{-- ── Hero Banner ─────────────────────────────────────────────── --}}
@include('partials.hero-banner')

{{-- ── Main Layout (Sidebar + Content) ────────────────────────────── --}}
<div class="xs-wrap pb-section" style="padding-top: 20px;">
    <div class="main-content">
    
        {{-- Sidebar (Filter Products) --}}
        <aside class="filter-sidebar offcanvas-lg offcanvas-start" tabindex="-1" id="filterOffcanvas" aria-labelledby="filterOffcanvasLabel">
            <div class="offcanvas-header d-lg-none border-bottom pb-3 mb-3">
                <h5 class="offcanvas-title fw-bold text-dark" id="filterOffcanvasLabel"><i class="fas fa-sliders-h me-2 text-primary"></i> Filter Products</h5>
                <button type="button" class="btn-close" data-bs-dismiss="offcanvas" data-bs-target="#filterOffcanvas" aria-label="Close"></button>
            </div>
            <div class="offcanvas-body flex-column p-0">
                <form id="filterForm" action="{{ route('home') }}" method="GET" class="w-100">
                    <div class="d-flex align-items-center justify-content-between filter-title d-none d-lg-flex">
                        <span><i class="fas fa-sliders-h text-primary me-2"></i> Filter Products</span>
                        @if(request('cats') || request('sort') || request('min_price') || request('max_price') || request('search'))
                            <a href="{{ route('home') }}" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" style="font-size:11px;">Reset</a>
                        @endif
                    </div>
                
                @php
                    $allCats = isset($categories) ? $categories : collect();
                    
                    // Exclude Physical Goods & Import/Export entirely from filter
                    $rootCats = $allCats->whereNull('parent_id')->reject(function($cat) {
                        $nameLower = strtolower($cat->name ?? '');
                        $slugLower = strtolower($cat->slug ?? '');
                        return str_contains($nameLower, 'physical') || str_contains($nameLower, 'import') || str_contains($slugLower, 'physical') || str_contains($slugLower, 'import');
                    })->values();

                    if ($rootCats->isEmpty()) {
                        $rootCats = $allCats->reject(function($cat) {
                            $nameLower = strtolower($cat->name ?? '');
                            $slugLower = strtolower($cat->slug ?? '');
                            return str_contains($nameLower, 'physical') || str_contains($nameLower, 'import') || str_contains($slugLower, 'physical') || str_contains($slugLower, 'import');
                        })->values();
                    }

                    $visibleCats = $rootCats->take(8);
                    $hiddenCats  = $rootCats->skip(8);
                @endphp
                
                {{-- Sort By Section --}}
                <div class="filter-group mb-4">
                    <div class="filter-group-header fw-bold text-dark mb-2" style="font-size:13px; text-transform:uppercase; letter-spacing:0.5px;">
                        <span><i class="fas fa-sort-amount-down me-1.5 text-indigo"></i> Sort By</span>
                    </div>
                    <div class="px-1">
                        @php $currentSort = request('sort', 'random'); @endphp
                        
                        <div class="form-check mb-2">
                            <input class="form-check-input" type="radio" name="sort" id="sort_random" value="random" onchange="document.getElementById('filterForm').submit();" {{ $currentSort == 'random' ? 'checked' : '' }}>
                            <label class="form-check-label text-dark fw-medium" for="sort_random" style="font-size:13.5px; cursor:pointer;">Random Assortment</label>
                        </div>

                        <div class="form-check mb-2">
                            <input class="form-check-input" type="radio" name="sort" id="sort_newest" value="newest" onchange="document.getElementById('filterForm').submit();" {{ $currentSort == 'newest' ? 'checked' : '' }}>
                            <label class="form-check-label text-dark fw-medium" for="sort_newest" style="font-size:13.5px; cursor:pointer;">Newest Arrivals</label>
                        </div>
                        
                        <div class="form-check mb-2">
                            <input class="form-check-input" type="radio" name="sort" id="sort_asc" value="price_asc" onchange="document.getElementById('filterForm').submit();" {{ $currentSort == 'price_asc' ? 'checked' : '' }}>
                            <label class="form-check-label text-dark fw-medium" for="sort_asc" style="font-size:13.5px; cursor:pointer;">Price: Low to High</label>
                        </div>
                        
                        <div class="form-check mb-2">
                            <input class="form-check-input" type="radio" name="sort" id="sort_desc" value="price_desc" onchange="document.getElementById('filterForm').submit();" {{ $currentSort == 'price_desc' ? 'checked' : '' }}>
                            <label class="form-check-label text-dark fw-medium" for="sort_desc" style="font-size:13.5px; cursor:pointer;">Price: High to Low</label>
                        </div>
                    </div>
                </div>

                {{-- Product Categories Section (Digital & Virtual Only) --}}
                @if($rootCats->isNotEmpty())
                    <div class="filter-group mb-4">
                        <div class="filter-group-header fw-bold text-dark mb-2" style="font-size:13px; text-transform:uppercase; letter-spacing:0.5px;">
                            <span><i class="fas fa-th-large me-1.5 text-indigo"></i> Categories</span>
                        </div>
                        <div class="px-1">
                            @foreach($visibleCats as $cat)
                                <div class="form-check mb-2">
                                    <input class="form-check-input" type="checkbox" name="cats[]" id="cat_{{ $cat->id }}" value="{{ $cat->slug }}" 
                                           onchange="document.getElementById('filterForm').submit();"
                                           {{ (is_array(request('cats')) && in_array($cat->slug, request('cats'))) || request('cat') == $cat->slug ? 'checked' : '' }}>
                                    <label class="form-check-label text-dark fw-medium" for="cat_{{ $cat->id }}" style="font-size:13.5px; cursor:pointer;">{{ $cat->name }}</label>
                                </div>
                            @endforeach
                            
                            @if($hiddenCats->isNotEmpty())
                                <div id="hiddenCatList" style="display: none;">
                                    @foreach($hiddenCats as $cat)
                                        <div class="form-check mb-2">
                                            <input class="form-check-input" type="checkbox" name="cats[]" id="cat_{{ $cat->id }}" value="{{ $cat->slug }}" 
                                                   onchange="document.getElementById('filterForm').submit();"
                                                   {{ (is_array(request('cats')) && in_array($cat->slug, request('cats'))) || request('cat') == $cat->slug ? 'checked' : '' }}>
                                            <label class="form-check-label text-dark fw-medium" for="cat_{{ $cat->id }}" style="font-size:13.5px; cursor:pointer;">{{ $cat->name }}</label>
                                        </div>
                                    @endforeach
                                </div>
                                <button type="button" class="btn btn-sm btn-link text-decoration-none mt-1 ps-0 fw-bold" style="color: #4F46E5; font-size: 12.5px;" onclick="toggleMore('hiddenCatList', this)">
                                    + View More
                                </button>
                            @endif
                        </div>
                    </div>
                @endif

                {{-- Price Section --}}
                <div class="filter-group">
                    <div class="filter-group-header">
                        <span><i class="fas fa-dollar-sign me-1 text-success"></i> Price Range</span>
                    </div>
                    <div class="px-1">
                        <div class="filter-price-wrap">
                            <input type="number" name="min_price" class="filter-price-input" placeholder="From ($)" value="{{ request('min_price', '') }}">
                            <span class="text-muted small fw-bold">to</span>
                            <input type="number" name="max_price" class="filter-price-input" placeholder="Max ($)" value="{{ request('max_price', '') }}">
                        </div>
                        <button type="submit" class="btn-filter-apply mt-3">
                            Apply Filter
                        </button>
                    </div>
                </div>

            </form>
            </div>
        </aside>

        {{-- Main Content Area --}}
        <div class="products-panel">
            
            {{-- Mobile Filter Toggle --}}
            <div class="d-lg-none mb-3">
                <button class="btn w-100 fw-bold" type="button" data-bs-toggle="offcanvas" data-bs-target="#filterOffcanvas" aria-controls="filterOffcanvas" style="background: #EEF2FF; color: #4F46E5; border: 1px solid #C7D2FE; padding: 12px; border-radius: 10px;">
                    <i class="fas fa-sliders-h me-2"></i> Filter Products
                </button>
            </div>
            <script>
                // Toggle view more logic
                function toggleMore(targetId, btn) {
                    var el = document.getElementById(targetId);
                    if (el.style.display === 'none') {
                        el.style.display = 'block';
                        btn.innerHTML = '- View Less';
                    } else {
                        el.style.display = 'none';
                        btn.innerHTML = '+ View More';
                    }
                }
            </script>
            
            {{-- Trust Bar (Grid placement) --}}
            <div class="trust-bar">
                <div class="trust-track">
                    {{-- Original set --}}
                    <div class="trust-item">
                        <div class="trust-icon blue"><i class="fas fa-layer-group"></i></div>
                        <div>
                            <div class="trust-label">Wide Range</div>
                            <div class="trust-desc">Top digital products<br>in one place</div>
                        </div>
                    </div>
                    <div class="trust-item">
                        <div class="trust-icon green"><i class="fas fa-tag"></i></div>
                        <div>
                            <div class="trust-label">Best Prices</div>
                            <div class="trust-desc">Competitive pricing<br>always</div>
                        </div>
                    </div>
                    <div class="trust-item">
                        <div class="trust-icon purple"><i class="fas fa-shield-alt"></i></div>
                        <div>
                            <div class="trust-label">Genuine Products</div>
                            <div class="trust-desc">100% authentic &amp;<br>verified</div>
                        </div>
                    </div>
                    <div class="trust-item">
                        <div class="trust-icon amber"><i class="fas fa-bolt"></i></div>
                        <div>
                            <div class="trust-label">Easy &amp; Fast</div>
                            <div class="trust-desc">Get your product<br>instantly</div>
                        </div>
                    </div>

                    {{-- Duplicate set for seamless infinite marquee loop (hidden on desktop) --}}
                    <div class="trust-item" aria-hidden="true">
                        <div class="trust-icon blue"><i class="fas fa-layer-group"></i></div>
                        <div>
                            <div class="trust-label">Wide Range</div>
                            <div class="trust-desc">Top digital products<br>in one place</div>
                        </div>
                    </div>
                    <div class="trust-item" aria-hidden="true">
                        <div class="trust-icon green"><i class="fas fa-tag"></i></div>
                        <div>
                            <div class="trust-label">Best Prices</div>
                            <div class="trust-desc">Competitive pricing<br>always</div>
                        </div>
                    </div>
                    <div class="trust-item" aria-hidden="true">
                        <div class="trust-icon purple"><i class="fas fa-shield-alt"></i></div>
                        <div>
                            <div class="trust-label">Genuine Products</div>
                            <div class="trust-desc">100% authentic &amp;<br>verified</div>
                        </div>
                    </div>
                    <div class="trust-item" aria-hidden="true">
                        <div class="trust-icon amber"><i class="fas fa-bolt"></i></div>
                        <div>
                            <div class="trust-label">Easy &amp; Fast</div>
                            <div class="trust-desc">Get your product<br>instantly</div>
                        </div>
                    </div>
                </div>
            </div>
            

            <div class="section-head">
                <h2 class="section-title">
                    <i class="fas {{ $pageIcon ?? 'fa-fire text-danger' }}"></i> {{ $pageTitle ?? 'Popular Products' }}
                </h2>
            </div>

            @if($products->isEmpty())
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <p>No products found. Check back soon!</p>
                </div>
            @else
                @php
                    // Chunk products into groups of 8 to create multiple rows
                    $chunks = $products->chunk(8);
                @endphp
                @foreach($chunks as $chunk)
                    <div class="slider-wrapper position-relative {{ $loop->last && (!method_exists($products, 'hasPages') || !$products->hasPages()) ? 'mb-0' : 'mb-3' }}">
                        <button type="button" class="slider-btn prev-btn" aria-label="Scroll Left"><i class="fas fa-chevron-left"></i></button>
                        <button type="button" class="slider-btn next-btn" aria-label="Scroll Right"><i class="fas fa-chevron-right"></i></button>
                        <div class="play-slider">
                            @foreach($chunk as $product)
                                <div class="play-card">
                                    @include('partials.product-listing', ['product' => $product])
                                </div>
                            @endforeach
                        </div>
                    </div>
                @endforeach
                
                {{-- Pagination Links (if available) --}}
                @if(method_exists($products, 'hasPages') && $products->hasPages())
                    <div class="d-flex justify-content-center mt-4 mb-0">
                        {{ $products->links('pagination::bootstrap-5') }}
                    </div>
                @endif
            @endif
        </div>

    </div>
</div>

@endsection

<script>
document.addEventListener('DOMContentLoaded', function() {
    const wrappers = document.querySelectorAll('.slider-wrapper');
    
    wrappers.forEach(wrapper => {
        const slider = wrapper.querySelector('.play-slider');
        const prevBtn = wrapper.querySelector('.prev-btn');
        const nextBtn = wrapper.querySelector('.next-btn');

        if (prevBtn && slider) {
            prevBtn.addEventListener('click', () => {
                slider.scrollBy({ left: -260, behavior: 'smooth' });
            });
        }
        if (nextBtn && slider) {
            nextBtn.addEventListener('click', () => {
                slider.scrollBy({ left: 260, behavior: 'smooth' });
            });
        }
    });

    const sliders = document.querySelectorAll('.play-slider');
    
    // Auto-sliding guide for mobile (nudge)
    if (window.innerWidth <= 767) {
        setTimeout(() => {
            sliders.forEach(slider => {
                slider.scrollBy({ left: 50, behavior: 'smooth' });
                setTimeout(() => {
                    slider.scrollBy({ left: -50, behavior: 'smooth' });
                }, 500);
            });
        }, 1000);
    }
    
    sliders.forEach(slider => {
        let isDown = false;
        let isDragging = false;
        let startX;
        let scrollLeft;

        slider.addEventListener('mousedown', (e) => {
            isDown = true;
            isDragging = false;
            // Briefly disable scroll snap during drag
            slider.style.scrollSnapType = 'none';
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        });
        slider.addEventListener('mouseleave', () => {
            isDown = false;
            slider.style.scrollSnapType = 'x mandatory';
        });
        slider.addEventListener('mouseup', () => {
            isDown = false;
            slider.style.scrollSnapType = 'x mandatory';
        });
        slider.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - slider.offsetLeft;
            const walk = (x - startX) * 2; // Scroll-fast
            if (Math.abs(walk) > 5) {
                isDragging = true;
            }
            slider.scrollLeft = scrollLeft - walk;
        });
        
        // Prevent click if we were dragging
        slider.addEventListener('click', (e) => {
            if (isDragging) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
    });
});
</script>
<script>
    document.addEventListener('DOMContentLoaded', function() {
        // Smart Sticky Sidebar Logic
        const sidebar = document.querySelector('.filter-sidebar');
        if (sidebar) {
            function updateSticky() {
                // Only run on desktop (matches CSS min-width: 992px)
                if (window.innerWidth < 992) {
                    sidebar.style.top = '';
                    return;
                }
                
                const viewportHeight = window.innerHeight;
                const sidebarHeight = sidebar.offsetHeight;
                
                if (sidebarHeight > (viewportHeight - 120)) {
                    // If sidebar is taller than screen, let it scroll up, then stick its bottom to screen bottom
                    sidebar.style.top = (viewportHeight - sidebarHeight - 20) + 'px';
                } else {
                    // If sidebar is shorter than screen, stick its top to screen top
                    sidebar.style.top = '100px';
                }
            }

            window.addEventListener('resize', updateSticky);
            updateSticky();
            
            // Re-calculate when filter lists are expanded/collapsed
            const viewMoreBtns = document.querySelectorAll('button[onclick^="toggleMore"]');
            viewMoreBtns.forEach(btn => btn.addEventListener('click', () => setTimeout(updateSticky, 50)));
        }
    });
</script>
<script>
    // Force absolute alignment on scroll to bottom
    window.addEventListener('scroll', function() {
        const sidebar = document.querySelector('.filter-sidebar');
        const products = document.querySelector('.products-panel');
        if(sidebar && products && window.innerWidth >= 992) {
            const sidebarRect = sidebar.getBoundingClientRect();
            const productsRect = products.getBoundingClientRect();
            
            // If we are at the absolute bottom of the products container
            if (productsRect.bottom <= window.innerHeight) {
                // Force the sidebar's bottom to match the products' bottom exactly
                const diff = sidebarRect.bottom - productsRect.bottom;
                if (Math.abs(diff) > 1) {
                    sidebar.style.marginBottom = (-diff) + 'px';
                }
            } else {
                sidebar.style.marginBottom = '8px'; // default
            }
        }
    });
</script>
