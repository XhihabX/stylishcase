<header class="site-header">
    <div class="xs-wrap">

        <div class="hdr-left-group">
            {{-- Mobile Sidebar Hamburger (visible on mobile/tablet screens) --}}
            @unless(request()->routeIs('checkout*'))
            <button class="cat-menu-btn d-lg-none me-2" type="button" data-bs-toggle="offcanvas" data-bs-target="#sidebarOffcanvas" aria-controls="sidebarOffcanvas" aria-label="All categories menu">
                <i class="fas fa-bars text-white fs-5"></i>
            </button>
            @endunless

            {{-- Logo --}}
            @if(get_setting('logo_url'))
                <a href="{{ route('home') }}" class="hdr-logo"><img style="max-height: 40px;" src="{{ get_setting('logo_url') }}" alt="{{ get_setting('platform_name', 'XSITE') }}"></a>
            @else
                <a href="{{ route('home') }}" class="hdr-logo">
                    <div class="hdr-logo__icon">X</div>
                    <span>{{ get_setting('platform_name', 'XSITE') }}</span>
                </a>
            @endif

            {{-- Deliver To --}}
            <div class="dropdown d-none d-xl-flex">
                <a href="#" class="hdr-deliver text-decoration-none" data-bs-toggle="dropdown" aria-expanded="false">
                    <i class="fas fa-map-marker-alt"></i>
                    <div class="hdr-deliver__text">
                        <span class="hdr-deliver__top">Deliver to</span>
                        <span class="hdr-deliver__bottom">{{ session('delivery_location', 'Global') }}</span>
                    </div>
                </a>
                <ul class="dropdown-menu hdr-dropdown dropdown-menu-start">
                    <li><h6 class="dropdown-header text-uppercase" style="font-size:11px; letter-spacing:0.5px; color:#9CA3AF;">Choose Location</h6></li>
                    <li><a class="dropdown-item" href="{{ route('set-location', 'Global') }}">Global</a></li>
                    <li><a class="dropdown-item" href="{{ route('set-location', 'United States') }}">United States</a></li>
                    <li><a class="dropdown-item" href="{{ route('set-location', 'Europe') }}">Europe</a></li>
                    <li><a class="dropdown-item" href="{{ route('set-location', 'Asia') }}">Asia</a></li>
                    <li><a class="dropdown-item" href="{{ route('set-location', 'United Kingdom') }}">United Kingdom</a></li>
                    <li><a class="dropdown-item" href="{{ route('set-location', 'Bangladesh') }}">Bangladesh</a></li>
                    <li><a class="dropdown-item" href="{{ route('set-location', 'India') }}">India</a></li>
                </ul>
            </div>
        </div>

        {{-- Search Box --}}
        <form action="{{ route('home') }}" method="GET" class="hdr-search position-relative">
            {{-- Category selection on the left (hidden below 1400px extra large screens) --}}
            <select name="cat" class="hdr-search__cat d-none d-xxl-inline-block">
                <option value="">All Categories</option>
                @foreach($categories ?? [] as $cat)
                    <option value="{{ $cat->slug }}" {{ request('cat') == $cat->slug ? 'selected' : '' }}>
                        {{ $cat->name }}
                    </option>
                @endforeach
            </select>
            <div class="hdr-search__sep d-none d-xxl-inline-block"></div>
            {{-- Search Input in the middle --}}
            <input
                type="text"
                name="q"
                class="hdr-search__input"
                placeholder="Search digital products, subscriptions &amp; more..."
                value="{{ request('q') }}"
                autocomplete="off"
            >
            {{-- Close icon for mobile --}}
            <button type="button" class="hdr-search__close d-md-none" aria-label="Close" onclick="document.querySelector('.site-header').classList.remove('search-active');" style="background:transparent; border:none; color:#9CA3AF; padding:0 12px; font-size:16px;">
                <i class="fas fa-times"></i>
            </button>
            {{-- Search Button on the right --}}
            <button type="submit" class="hdr-search__btn" aria-label="Search">
                <i class="fas fa-search"></i>
            </button>

            {{-- Live Search Results Dropdown --}}
            <div class="hdr-search-results d-none position-absolute w-100 bg-white" style="top: 100%; left: 0; z-index: 1050; border-radius: 0 0 12px 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); border: 1px solid #E2E8F0; border-top: none; max-height: 400px; overflow-y: auto;">
                <div class="p-2" id="liveSearchResults"></div>
            </div>
        </form>

        <script>
            document.addEventListener('DOMContentLoaded', function() {
                const searchInput = document.querySelector('.hdr-search__input');
                const resultsContainer = document.querySelector('.hdr-search-results');
                const resultsDiv = document.getElementById('liveSearchResults');
                let debounceTimer;

                if(searchInput && resultsContainer) {
                    searchInput.addEventListener('input', function() {
                        clearTimeout(debounceTimer);
                        const query = this.value.trim();
                        
                        if (query.length < 2) {
                            resultsContainer.classList.add('d-none');
                            return;
                        }

                        debounceTimer = setTimeout(() => {
                            fetch(`/api/search/live?q=${encodeURIComponent(query)}`)
                                .then(res => res.json())
                                .then(data => {
                                    if (data.length > 0) {
                                        let html = '';
                                        data.forEach(item => {
                                            html += `
                                                <a href="${item.url}" class="d-flex align-items-center gap-3 p-2 text-decoration-none text-dark rounded hover-bg-light" style="transition: background 0.2s;">
                                                    <img src="${item.image || '/assets/images/placeholder.jpg'}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 6px;">
                                                    <div class="flex-grow-1 min-w-0">
                                                        <div class="text-truncate fw-bold" style="font-size: 13px;">${item.title}</div>
                                                        <div class="text-primary fw-bold" style="font-size: 12px;">${item.price}</div>
                                                    </div>
                                                </a>
                                            `;
                                        });
                                        resultsDiv.innerHTML = html;
                                        resultsContainer.classList.remove('d-none');
                                    } else {
                                        resultsDiv.innerHTML = '<div class="p-3 text-center text-muted" style="font-size:13px;">No products found.</div>';
                                        resultsContainer.classList.remove('d-none');
                                    }
                                });
                        }, 300);
                    });

                    // Hide on outside click
                    document.addEventListener('click', function(e) {
                        if (!searchInput.contains(e.target) && !resultsContainer.contains(e.target)) {
                            resultsContainer.classList.add('d-none');
                        }
                    });
                }
            });
        </script>

        {{-- Right Actions --}}
        <div class="hdr-actions">

            {{-- 1. Seller (Desktop Button) --}}
            @auth
                @if(auth()->user()->isVendor())
                    <a href="{{ route('vendor.dashboard') }}" class="hdr-sell-btn d-none d-md-flex">
                        <i class="fas fa-store"></i>
                        <span class="d-none d-xl-inline">Vendor Dashboard</span>
                    </a>
                @else
                    <a href="{{ route('vendor.register') }}" class="hdr-sell-btn d-none d-md-flex">
                        <i class="fas fa-store"></i>
                        <span class="d-none d-xl-inline">Start Selling</span>
                    </a>
                @endif
            @else
                <a href="{{ route('vendor.login') }}" class="hdr-sell-btn d-none d-md-flex">
                    <i class="fas fa-store"></i>
                    <span class="d-none d-xl-inline">Start Selling</span>
                </a>
            @endauth

            {{-- 2. Seller (Mobile Icon) --}}
            @auth
                @if(auth()->user()->isVendor())
                    <a href="{{ route('vendor.dashboard') }}" class="d-md-none d-flex align-items-center justify-content-center me-2" aria-label="Vendor Dashboard" style="width:34px; height:34px; border-radius:8px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color:#fff; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.4); text-decoration:none;">
                        <i class="fas fa-store" style="font-size:14px;"></i>
                    </a>
                @else
                    <a href="{{ route('vendor.register') }}" class="d-md-none d-flex align-items-center justify-content-center me-2" aria-label="Start Selling" style="width:34px; height:34px; border-radius:8px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color:#fff; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.4); text-decoration:none;">
                        <i class="fas fa-store" style="font-size:14px;"></i>
                    </a>
                @endif
            @else
                <a href="{{ route('vendor.login') }}" class="d-md-none d-flex align-items-center justify-content-center me-2" aria-label="Vendor Login" style="width:34px; height:34px; border-radius:8px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color:#fff; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.4); text-decoration:none;">
                    <i class="fas fa-store" style="font-size:14px;"></i>
                </a>
            @endauth

            {{-- Notifications Bell --}}
            @auth
                @include('partials.notification-bell')
            @endauth

            {{-- Support Link --}}
            @auth
                @if(auth()->user()->role === 'super_admin')
                    <a href="{{ route('admin.tickets.index') }}" class="hdr-link d-flex" aria-label="Support">
                        <i class="far fa-life-ring"></i>
                        <span class="d-none d-xl-inline">Support</span>
                    </a>
                @elseif(auth()->user()->role === 'vendor')
                    <a href="{{ route('vendor.tickets.index') }}" class="hdr-link d-flex" aria-label="Support">
                        <i class="far fa-life-ring"></i>
                        <span class="d-none d-xl-inline">Support</span>
                    </a>
                @else
                    <a href="{{ route('customer.portal.tickets') }}"
                       class="hdr-link navbar-support-link d-flex"
                       title="Messages">
                      <div style="position:relative;display:inline-block;">
                        <i class="far fa-comments"></i>
                        <span id="navbar-support-badge"
                              style="display:none;position:absolute;top:-4px;right:-4px;
                                     width:10px;height:10px;background:#EF4444;
                                     border-radius:50%;border:2px solid #fff;">
                        </span>
                      </div>
                      <span class="d-none d-xl-inline ms-1">Support</span>
                    </a>
                @endif
            @else
                <a href="/login" class="hdr-link d-flex" aria-label="Support">
                    <i class="far fa-life-ring"></i>
                    <span class="d-none d-xl-inline">Support</span>
                </a>
            @endauth



            {{-- 3. Profile Dropdown --}}
            <div class="dropdown">
                <a class="hdr-link" href="#" data-bs-toggle="dropdown" aria-expanded="false" aria-label="User profile menu">
                    <i class="far fa-user"></i>
                    <span>
                        @auth Profile @else Login @endauth
                    </span>
                </a>
                <ul class="dropdown-menu dropdown-menu-end hdr-dropdown">
                    @auth
                        @if(auth()->user()->role === 'super_admin')
                            <li><a class="dropdown-item" href="{{ route('admin.dashboard') }}">
                                <i class="fas fa-tachometer-alt me-2 text-muted"></i>Admin Dashboard</a></li>
                        @elseif(auth()->user()->role === 'vendor')
                            <li><a class="dropdown-item" href="{{ route('vendor.dashboard') }}">
                                <i class="fas fa-store me-2 text-muted"></i>Vendor Dashboard</a></li>
                        @else
                            <li><a class="dropdown-item" href="{{ route('customer.portal.orders') }}">
                                <i class="fas fa-box me-2 text-muted"></i>My Orders</a></li>
                            <li><a class="dropdown-item" href="{{ route('customer.wishlist.index') }}">
                                <i class="fas fa-heart me-2 text-muted"></i>My Wishlist</a></li>
                            <li><a class="dropdown-item" href="{{ route('customer.portal.subscriptions') }}">
                                <i class="fas fa-sync-alt me-2 text-muted"></i>My Subscriptions</a></li>
                            <li><a class="dropdown-item" href="{{ route('customer.portal.account') }}">
                                <i class="fas fa-user-cog me-2 text-muted"></i>Account Settings</a></li>
                        @endif
                        <li><hr class="dropdown-divider"></li>
                        <li>
                            <form method="POST" action="{{ auth()->check() && auth()->user()->role === 'customer' ? route('customer.logout') : '/logout' }}">@csrf
                                <button class="dropdown-item text-danger border-0 bg-transparent w-100 text-start">
                                    <i class="fas fa-sign-out-alt me-2"></i>Logout
                                </button>
                            </form>
                        </li>
                    @else
                        <li><a class="dropdown-item" href="{{ route('customer.login') }}"><i class="fas fa-sign-in-alt me-2 text-muted"></i>Login</a></li>
                        <li><a class="dropdown-item" href="{{ route('customer.login') }}"><i class="fas fa-user-plus me-2 text-muted"></i>Register</a></li>
                    @endauth
                </ul>
            </div>

            {{-- 4. Orders --}}
            @auth
                @if(auth()->user()->isVendor())
                    <a href="{{ route('vendor.orders') }}" class="hdr-link d-none d-md-flex" aria-label="View Vendor Orders">
                        <i class="fas fa-shopping-bag"></i>
                        <span class="d-none d-xl-inline">Orders</span>
                    </a>
                @else
                    <a href="{{ route('customer.orders.index') }}" class="hdr-link d-none d-md-flex" aria-label="View My Orders">
                        <i class="fas fa-shopping-bag"></i>
                        <span class="d-none d-xl-inline">Orders</span>
                    </a>
                @endif
            @else
                <a href="{{ route('customer.login') }}" class="hdr-link d-none d-md-flex" aria-label="View Orders">
                    <i class="fas fa-shopping-bag"></i>
                    <span class="d-none d-xl-inline">Orders</span>
                </a>
            @endauth

            {{-- 5. Cart --}}
            @php $cartCount = count(session()->get('cart', [])); @endphp
            <a href="{{ route('cart.index') }}" class="hdr-link hdr-cart" aria-label="View Cart">
                <div class="hdr-cart__icon">
                    <i class="fas fa-shopping-cart"></i>
                    @if($cartCount > 0)
                        <span class="hdr-cart__badge">{{ $cartCount }}</span>
                    @endif
                </div>
                <span class="d-none d-xl-inline">Cart</span>
            </a>

        </div>
    </div>
</header>
