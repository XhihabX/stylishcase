<header class="checkout-header py-3" style="background: rgba(15, 27, 76, 0.95); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid rgba(255, 255, 255, 0.1); position: sticky; top: 0; z-index: 1000; box-shadow: 0 4px 20px rgba(15, 27, 76, 0.15);">
    <div class="xs-wrap d-flex align-items-center justify-content-between">
        
        <!-- Left: Platform Logo -->
        <div class="d-flex align-items-center gap-3">
            @if(get_setting('logo_url'))
                <a href="{{ route('home') }}" class="d-inline-flex align-items-center text-decoration-none transition-transform" onmouseover="this.style.transform='scale(1.02)';" onmouseout="this.style.transform='scale(1)';">
                    <img style="max-height: 36px;" src="{{ get_setting('logo_url') }}" alt="{{ get_setting('platform_name', 'XSITE') }}">
                </a>
            @else
                <a href="{{ route('home') }}" class="d-inline-flex align-items-center gap-2 text-decoration-none transition-transform" onmouseover="this.style.transform='scale(1.02)';" onmouseout="this.style.transform='scale(1)';">
                    <div style="width: 36px; height: 36px; background: linear-gradient(135deg, #4F46E5 0%, #6366F1 100%); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-weight: 800; font-size: 19px; box-shadow: 0 4px 14px rgba(79, 70, 229, 0.45);">
                        X
                    </div>
                    <span style="font-weight: 800; font-size: 21px; letter-spacing: -0.5px; color: #FFFFFF;">
                        {{ get_setting('platform_name', 'XSITE') }}
                    </span>
                </a>
            @endif
        </div>

        <!-- Center: Authentic Security & Speed Indicator (Desktop) -->
        <div class="d-none d-md-flex align-items-center gap-2.5 px-3.5 py-1.5 rounded-pill" style="background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.14); backdrop-filter: blur(8px);">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: #10B981; display: inline-block; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);"></span>
            <span style="font-size: 12px; font-weight: 700; color: #E2E8F0; letter-spacing: 0.2px;">
                <i class="fas fa-lock text-success me-1"></i> 256-Bit SSL Encrypted Checkout
            </span>
            <span style="color: rgba(255,255,255,0.3); font-size: 10px;">•</span>
            <span style="font-size: 11.5px; font-weight: 600; color: #A5B4FC;">
                <i class="fas fa-bolt text-warning me-1"></i> Instant Delivery
            </span>
        </div>

        <!-- Right: Return to Cart & Account Status -->
        <div class="d-flex align-items-center gap-3">
            <a href="{{ route('cart.index') }}" class="text-decoration-none d-flex align-items-center gap-2 px-3 py-1.5 rounded-pill text-white transition-all" style="background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.15); font-size: 12.5px; font-weight: 600;" onmouseover="this.style.background='rgba(255, 255, 255, 0.18)';" onmouseout="this.style.background='rgba(255, 255, 255, 0.1)';">
                <i class="fas fa-arrow-left" style="font-size: 11px;"></i>
                <span class="d-none d-sm-inline">Return to Cart</span>
                <span class="d-sm-none">Cart</span>
            </a>

            @auth
                <div class="dropdown">
                    <a href="#" class="text-decoration-none d-flex align-items-center gap-2" data-bs-toggle="dropdown" aria-expanded="false">
                        <div class="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm" style="width: 34px; height: 34px; font-size: 13px; background: linear-gradient(135deg, #4F46E5, #6366F1); border: 2px solid rgba(255,255,255,0.2);">
                            {{ strtoupper(substr(auth()->user()->name, 0, 1)) }}
                        </div>
                    </a>
                    <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-3 mt-2" style="font-size: 13px; min-width: 200px;">
                        <li class="px-3 py-2 border-bottom">
                            <div class="fw-bold text-dark text-truncate">{{ auth()->user()->name }}</div>
                            <div class="text-muted small text-truncate">{{ auth()->user()->email }}</div>
                        </li>
                        <li>
                            <a class="dropdown-item py-2" href="{{ route('customer.portal.orders') }}">
                                <i class="fas fa-box me-2 text-muted"></i> My Orders
                            </a>
                        </li>
                        <li><hr class="dropdown-divider my-1"></li>
                        <li>
                            <form method="POST" action="/logout" class="m-0">
                                @csrf
                                <button type="submit" class="dropdown-item text-danger py-2 border-0 bg-transparent w-100 text-start">
                                    <i class="fas fa-sign-out-alt me-2"></i> Log out
                                </button>
                            </form>
                        </li>
                    </ul>
                </div>
            @else
                <a href="{{ route('customer.login') }}" class="text-decoration-none text-white small fw-bold px-2.5 py-1.5 rounded-pill" style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15);">
                    Sign in
                </a>
            @endauth
        </div>

    </div>
</header>
