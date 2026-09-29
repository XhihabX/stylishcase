<x-guest-layout>
    <div class="text-center mb-5 mt-3">
        <div class="mb-4 d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 rounded-circle" style="width: 72px; height: 72px;">
            <i class="fas fa-user-circle text-primary" style="font-size: 32px;"></i>
        </div>
        <h2 class="fw-bold" style="color: #0F1B4C; font-size: 26px; letter-spacing: -0.5px;">Welcome to XSITE</h2>
        <p class="text-muted mt-2" style="font-size: 15px;">Sign in quickly and securely using your Google account to access your purchases and dashboard.</p>
    </div>

    <!-- Session Status -->
    @if (session('status'))
        <div class="alert alert-success rounded-3 border-0 bg-success bg-opacity-10 text-success fw-medium mb-4 text-center" style="font-size: 14px;">
            <i class="fas fa-check-circle me-1"></i> {{ session('status') }}
        </div>
    @endif
    @if (session('error'))
        <div class="alert alert-danger rounded-3 border-0 bg-danger bg-opacity-10 text-danger fw-medium mb-4 text-center" style="font-size: 14px;">
            <i class="fas fa-exclamation-circle me-1"></i> {{ session('error') }}
        </div>
    @endif

    <div class="px-2 pb-3">
        <a href="{{ route('auth.google') }}" class="btn btn-light w-100 fw-semibold text-dark border-0 d-flex align-items-center justify-content-center text-decoration-none shadow-sm" style="border-radius: 12px; font-size: 16px; padding: 16px; background: #ffffff; border: 1px solid #E2E8F0 !important; transition: all 0.2s ease;" onmouseover="this.style.background='#F8FAFC'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)';" onmouseout="this.style.background='#ffffff'; this.style.transform='translateY(0)'; this.style.boxShadow='0 1px 2px 0 rgba(0, 0, 0, 0.05)';">
            <svg class="me-3" xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
        </a>
    </div>

    <div class="text-center mt-4">
        <p class="text-muted mb-0" style="font-size: 13.5px;">
            Want to become a seller? 
            <a href="{{ route('vendor.register') }}" class="text-decoration-none fw-bold" style="color: #4F46E5;">Join as a Vendor</a>
        </p>
        <p class="text-muted mt-2" style="font-size: 13.5px;">
            Already a vendor? 
            <a href="{{ route('vendor.login') }}" class="text-decoration-none fw-bold" style="color: #4F46E5;">Vendor Login</a>
        </p>
    </div>
</x-guest-layout>
