<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ get_setting('platform_name', config('app.name', 'XSITE')) }} — {{ get_setting('tagline', 'Digital Marketplace') }}</title>
    <meta name="description" content="{{ get_setting('seo_description', 'Buy digital products, software, subscriptions, gift cards and more. Instant delivery, 100% secure.') }}">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    
    <link rel="icon" href="{{ get_setting('favicon_url', asset('favicon.ico')) }}">

    <link rel="dns-prefetch" href="//cdn.jsdelivr.net">
    <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
    <link rel="dns-prefetch" href="//cdnjs.cloudflare.com">
    <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
    <link rel="dns-prefetch" href="//fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="dns-prefetch" href="//fonts.gstatic.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

    @if(request()->is('/'))
        <link rel="preload" as="image" href="{{ asset('assets/images/hero-banner.webp') }}" fetchpriority="high" media="(min-width: 768px)">
        <link rel="preload" as="image" href="{{ asset('assets/images/hero-banner-mobile.webp') }}?v=1" fetchpriority="high" media="(max-width: 767px)">
    @endif

    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('css/xsite.css') }}?v={{ file_exists(public_path('css/xsite.css')) ? filemtime(public_path('css/xsite.css')) : '2.1' }}">
    @stack('styles')
    <script>
        (function() {
            var theme = localStorage.getItem('theme');
            if (theme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'dark');
            }
        })();
    </script>
</head>
<body>

    @if(request()->routeIs('checkout*'))
        @include('partials.checkout-navbar')
    @else
        @include('partials.navbar')
        @include('partials.category-nav')
    @endif

    <main>
        @yield('content')
    </main>

    @if(request()->routeIs('checkout*'))
        @include('partials.checkout-footer')
    @else
        <!-- International Standard Footer -->
        @include('partials.footer')
        
        <!-- Sales Popup Container -->
        <div id="sales-popup-container" style="position: fixed; bottom: 24px; left: 24px; z-index: 1050; pointer-events: auto;"></div>
    @endif

    <style>
        #sales-popup-container {
            pointer-events: auto;
        }
        .sales-toast {
            display: flex;
            align-items: center;
            gap: 12px;
            background: #ffffff;
            border: 1px solid #E2E8F0;
            border-left: 4px solid #4F46E5;
            border-radius: 12px;
            padding: 12px 16px;
            box-shadow: 0 12px 28px rgba(15, 27, 76, 0.15);
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            max-width: 320px;
            color: #1E293B;
        }
        .sales-toast.show {
            opacity: 1;
            transform: translateY(0);
        }
        .sales-toast img {
            width: 48px;
            height: 48px;
            object-fit: cover;
            border-radius: 8px;
            flex-shrink: 0;
            border: 1px solid #F1F5F9;
        }
        .sales-toast-text {
            min-width: 0;
        }
        .sales-toast-text h6 {
            font-size: 13px;
            font-weight: 700;
            color: #0F172A;
            margin: 0 0 2px 0;
            line-height: 1.3;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .sales-toast-text p {
            font-size: 11.5px;
            color: #475569;
            margin: 0 0 2px 0;
            line-height: 1.3;
        }
        .sales-toast-text small {
            font-size: 10.5px;
            color: #94A3B8;
            font-weight: 600;
        }
    </style>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            let salesQueue = [];
            let isTabActive = true;
            
            // Check tab visibility so popups don't pile up when tab is inactive
            document.addEventListener("visibilitychange", function() {
                isTabActive = !document.hidden;
            });
            
            function fetchSales() {
                fetch('/api/recent-sales')
                    .then(res => res.json())
                    .then(data => {
                        salesQueue = data;
                        if(salesQueue.length > 0) {
                            showNextSale();
                        }
                    })
                    .catch(err => console.error(err));
            }

            function showNextSale() {
                if(salesQueue.length === 0) return;
                
                if (!isTabActive) {
                    // Try again in a few seconds if tab is hidden
                    setTimeout(showNextSale, 5000);
                    return;
                }
                
                const sale = salesQueue.shift();
                salesQueue.push(sale); // Loop it back to the end
                
                const container = document.getElementById('sales-popup-container');
                container.innerHTML = `
                    <a href="${sale.product_url}" class="sales-toast text-decoration-none">
                        ${sale.image_url ? `<img src="${sale.image_url}" alt="">` : `<div style="width:50px;height:50px;border-radius:8px;background:#F3F4F6;display:flex;align-items:center;justify-content:center;"><i class="fas fa-box text-muted"></i></div>`}
                        <div class="sales-toast-text">
                            <h6>${sale.product_title}</h6>
                            <p>Someone from <b>${sale.location}</b> bought this</p>
                            <small>${sale.time_ago}</small>
                        </div>
                    </a>
                `;
                
                const toast = container.querySelector('.sales-toast');
                // Force reflow
                void toast.offsetWidth;
                toast.classList.add('show');
                
                // Hide after 5 seconds
                setTimeout(() => {
                    toast.classList.remove('show');
                    // Wait for 15-20 seconds before showing next
                    setTimeout(showNextSale, Math.floor(Math.random() * 5000) + 15000);
                }, 5000);
            }

            // Start polling slightly after page load to not block anything
            setTimeout(fetchSales, 3000);
        });
    </script>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            var themeToggle = document.getElementById('theme-toggle');
            var themeIcon = document.getElementById('theme-icon');
            if(themeToggle) {
                var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
                themeIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
                
                themeToggle.addEventListener('click', function() {
                    var currentTheme = document.documentElement.getAttribute('data-theme');
                    var newTheme = currentTheme === 'dark' ? 'light' : 'dark';
                    document.documentElement.setAttribute('data-theme', newTheme);
                    localStorage.setItem('theme', newTheme);
                    themeIcon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
                });
            }
        });
    </script>
    @stack('scripts')
    
    <script>
        function toggleWishlist(productId, btn) {
            @guest
                window.location.href = "{{ route('login') }}"; // Redirect to login if guest
                return;
            @endguest

            const icon = btn.querySelector('i');
            const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
            
            fetch('/customer/wishlist/toggle/' + productId, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                }
            })
            .then(res => {
                if (res.status === 401) {
                    window.location.href = "{{ route('login') }}";
                    return Promise.reject('Unauthorized');
                }
                return res.json();
            })
            .then(data => {
                if (data.status === 'added') {
                    icon.className = 'fas fa-heart';
                    icon.style.color = '#EF4444';
                } else if (data.status === 'removed') {
                    icon.className = 'far fa-heart';
                    icon.style.color = '#9CA3AF';
                }
            })
            .catch(err => console.error(err));
        }
    </script>
    <!-- Google Auth Modal for Guests -->
    @guest
    <div class="modal fade" id="googleAuthModal" tabindex="-1" aria-labelledby="googleAuthModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered" style="max-width: 420px;">
            <div class="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
                <!-- Decorative Header Background -->
                <div style="background: linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%); height: 80px; position: absolute; top: 0; left: 0; right: 0; z-index: 0;"></div>
                
                <div class="modal-header border-0 pb-0 position-relative" style="z-index: 1;">
                    <button type="button" class="btn-close shadow-none bg-white rounded-circle p-2" data-bs-dismiss="modal" aria-label="Close" style="opacity: 0.8; font-size: 10px;"></button>
                </div>
                
                <div class="modal-body text-center px-4 px-sm-5 pb-5 pt-0 position-relative" style="z-index: 1;">
                    <!-- Icon -->
                    <div class="mb-4 mt-2">
                        <div class="bg-white rounded-circle d-inline-flex align-items-center justify-content-center shadow-sm" style="width: 72px; height: 72px; border: 4px solid #F8FAFC;">
                            <i class="fas fa-shopping-bag" style="font-size: 28px; color: #4F46E5;"></i>
                        </div>
                    </div>
                    
                    <h4 class="fw-bold mb-2" style="color: #0F1B4C; font-size: 22px; letter-spacing: -0.5px;">Ready to Checkout?</h4>
                    <p class="text-muted mb-4" style="font-size: 14px; line-height: 1.6;">
                        Sign in to securely complete your purchase and instantly access your digital items.
                    </p>
                    
                    <div class="px-2">
                        <a href="{{ route('auth.google') }}" class="btn btn-light w-100 fw-semibold text-dark border-0 d-flex align-items-center justify-content-center text-decoration-none" style="border-radius: 12px; font-size: 15px; padding: 14px; background: #F8FAFC; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03); border: 1px solid #E2E8F0 !important; transition: all 0.2s ease;" onmouseover="this.style.background='#F1F5F9'; this.style.transform='translateY(-1px)';" onmouseout="this.style.background='#F8FAFC'; this.style.transform='translateY(0)';">
                            <svg class="me-3" xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" width="20">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                            </svg>
                            Continue with Google
                        </a>
                    </div>

                    <div class="mt-4 pt-3 border-top d-flex justify-content-center gap-4 text-muted" style="font-size: 11px; font-weight: 500;">
                        <div class="d-flex align-items-center gap-1"><i class="fas fa-shield-alt text-success"></i> Secure</div>
                        <div class="d-flex align-items-center gap-1"><i class="fas fa-bolt text-warning"></i> Instant</div>
                        <div class="d-flex align-items-center gap-1"><i class="fas fa-sync-alt text-primary"></i> Syncs Cart</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    @endguest

    @include('partials.cookie-banner')
</body>
</html>
