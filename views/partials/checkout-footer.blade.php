<footer class="checkout-footer py-4" style="background: #F8FAFC; border-top: 1px solid #E2E8F0; color: #64748B; font-size: 12.5px;">
    <div class="xs-wrap text-center">
        <div class="d-flex align-items-center justify-content-center gap-2 mb-2.5 flex-wrap">
            <span class="d-inline-flex align-items-center gap-1.5 fw-semibold" style="color: #0F172A;">
                <i class="fas fa-shield-halved text-success"></i> Guaranteed Safe & 256-Bit Encrypted Checkout
            </span>
            <span class="text-muted d-none d-sm-inline">&bull;</span>
            <span class="text-muted">Direct Stripe Payment Gateway</span>
        </div>
        
        <div class="d-flex align-items-center justify-content-center gap-3 flex-wrap mb-2">
            <a href="{{ route('legal.refund') }}" target="_blank" class="text-secondary text-decoration-none transition-colors" onmouseover="this.style.color='#4F46E5';" onmouseout="this.style.color='#64748B';">Refund Policy</a>
            <span class="text-muted">&bull;</span>
            <a href="{{ route('legal.terms') }}" target="_blank" class="text-secondary text-decoration-none transition-colors" onmouseover="this.style.color='#4F46E5';" onmouseout="this.style.color='#64748B';">Terms of Service</a>
            <span class="text-muted">&bull;</span>
            <a href="{{ route('legal.privacy') }}" target="_blank" class="text-secondary text-decoration-none transition-colors" onmouseover="this.style.color='#4F46E5';" onmouseout="this.style.color='#64748B';">Privacy Policy</a>
            <span class="text-muted">&bull;</span>
            <a href="{{ route('customer.portal.tickets') }}" target="_blank" class="text-secondary text-decoration-none transition-colors" onmouseover="this.style.color='#4F46E5';" onmouseout="this.style.color='#64748B';">Customer Support</a>
        </div>
        
        <div class="text-muted" style="font-size: 11.5px;">
            &copy; {{ date('Y') }} {{ get_setting('platform_name', 'XSITE') }} Digital Marketplace. All rights reserved.
        </div>
    </div>
</footer>
