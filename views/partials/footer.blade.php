<footer class="site-footer">
    <div class="xs-wrap">
        <div class="row g-4 text-start">
            
            <!-- Brand Info (Spans 100% on Mobile) -->
            <div class="col-12 col-lg-4 text-start mb-2 mb-lg-0">
                @if(get_setting('logo_url'))
                    <a href="{{ url('/') }}" class="hdr-logo mb-3 d-inline-flex">
                        <img style="max-height: 40px;" src="{{ get_setting('logo_url') }}" alt="{{ get_setting('platform_name', 'XSITE') }}">
                    </a>
                @else
                    <a href="{{ url('/') }}" class="hdr-logo mb-3 d-inline-flex text-decoration-none">
                        <div class="hdr-logo__icon" style="box-shadow: 0 4px 10px rgba(108,59,252,0.3); width: 36px; height: 36px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; display: flex; align-items: center; justify-content: center; border-radius: 10px; font-weight: 800; font-size: 18px;">X</div>
                        <span class="fs-4 fw-bold ms-2 text-white">{{ get_setting('platform_name', 'XSITE') }}</span>
                    </a>
                @endif
                <p class="text-muted small pe-lg-4 mb-3" style="font-size: 13px; line-height: 1.6;">
                    {!! nl2br(e(get_setting('footer_about', 'The ultimate international marketplace for digital assets, subscriptions, and software licenses. Instant delivery and 100% secure payments.'))) !!}
                </p>
                <div class="footer-socials d-flex align-items-center gap-2">
                    <a href="{{ get_setting('social_facebook', '#') }}" target="_blank" class="social-link" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="{{ get_setting('social_twitter', '#') }}" target="_blank" class="social-link" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
                    <a href="{{ get_setting('social_instagram', '#') }}" target="_blank" class="social-link" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
                    <a href="{{ get_setting('social_discord', '#') }}" target="_blank" class="social-link" aria-label="Discord"><i class="fab fa-discord"></i></a>
                </div>
            </div>

            <!-- Marketplace -->
            <div class="col-6 col-md-4 col-lg-2 text-start">
                <h5 class="footer-heading">Marketplace</h5>
                <ul class="footer-link-list">
                    <li><a href="{{ url('/') }}">All Products</a></li>
                    <li><a href="{{ url('/') }}">Digital Items</a></li>
                    <li><a href="{{ url('/') }}">Virtual Assets</a></li>
                    <li><a href="{{ url('/') }}">Trending Now</a></li>
                </ul>
            </div>

            <!-- Sellers -->
            <div class="col-6 col-md-4 col-lg-3 text-start">
                <h5 class="footer-heading">Sellers</h5>
                <ul class="footer-link-list">
                    <li><a href="{{ route('vendor.dashboard') }}">Vendor Dashboard</a></li>
                    <li><a href="{{ route('vendor.login') }}">Start Selling</a></li>
                    <li><a href="{{ get_setting('footer_link_seller_policies', '#') }}">Seller Policies</a></li>
                    <li><a href="{{ get_setting('footer_link_seller_help', '#') }}">Seller Help Center</a></li>
                </ul>
            </div>

            <!-- Support & Legal -->
            <div class="col-12 col-md-4 col-lg-3 text-start">
                <h5 class="footer-heading">Support &amp; Legal</h5>
                <ul class="footer-link-list d-flex flex-wrap flex-md-column gap-md-0 gap-2">
                    <li><a href="{{ route('faq') }}">Help &amp; FAQ</a></li>
                    <li><a href="{{ route('legal.terms') }}">Terms of Service</a></li>
                    <li><a href="{{ route('legal.privacy') }}">Privacy Policy</a></li>
                    <li><a href="{{ route('legal.refund') }}">Refund Policy</a></li>
                    <li><a href="{{ route('legal.vendor') }}">Vendor Agreement</a></li>
                    <li><a href="{{ route('legal.prohibited') }}">Prohibited Items</a></li>
                    <li><a href="{{ route('legal.cookies') }}">Cookie Policy</a></li>
                    <li><a href="{{ route('about') }}">About Us</a></li>
                </ul>
            </div>

        </div>
        
        <hr class="my-4" style="border-color: rgba(255, 255, 255, 0.08) !important;">
        
        <!-- Bottom Row: Copyright & Payment Icons -->
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 text-center text-md-start">
            <div class="text-muted small">
                {!! get_setting('footer_copyright', '&copy; ' . date('Y') . ' XSITE Marketplace. All rights reserved.') !!}
            </div>
            <div class="d-flex gap-3 align-items-center justify-content-center flex-wrap">
                <div class="d-flex gap-2 align-items-center">
                    <i class="fab fa-cc-visa fs-3 text-muted"></i>
                    <i class="fab fa-cc-mastercard fs-3 text-muted"></i>
                    <i class="fab fa-cc-paypal fs-3 text-muted"></i>
                    <i class="fab fa-cc-stripe fs-3 text-muted"></i>
                </div>
                <span class="badge bg-secondary bg-opacity-25 text-light px-2 py-1.5 rounded-2" style="font-size: 11px; border: 1px solid rgba(255,255,255,0.1);">
                    <i class="fas fa-shield-alt text-success me-1"></i>256-Bit SSL Encrypted
                </span>
            </div>
        </div>
    </div>
</footer>
