<x-guest-layout>
    <div class="text-center mb-5 mt-3">
        <div class="mb-4 d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 rounded-circle" style="width: 72px; height: 72px;">
            <i class="fas fa-store text-primary" style="font-size: 30px;"></i>
        </div>
        <h2 class="fw-bold" style="color: #0F1B4C; font-size: 26px; letter-spacing: -0.5px;">Join the Marketplace</h2>
        <p class="text-muted mt-2" style="font-size: 15px;">Choose your account type and continue with Google to get started.</p>
    </div>

    <!-- Account Type Selector -->
    <div class="mb-4 px-2">
        <label class="form-label text-muted fw-bold mb-3" style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">I want to...</label>
        <div class="d-flex gap-3">
            <input type="radio" class="btn-check" name="role" id="role_customer" value="customer" checked autocomplete="off" onchange="updateGoogleLink()">
            <label class="btn btn-outline-primary w-50 d-flex flex-column align-items-center py-4 role-btn shadow-sm position-relative" for="role_customer" style="border-radius: 16px; border-color: #E2E8F0; border-width: 2px;">
                <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                <i class="fas fa-shopping-bag mb-3" style="font-size: 28px;"></i>
                <span class="fw-bold" style="font-size: 15px;">Buy Products</span>
            </label>

            <input type="radio" class="btn-check" name="role" id="role_vendor" value="vendor" autocomplete="off" onchange="updateGoogleLink()">
            <label class="btn btn-outline-primary w-50 d-flex flex-column align-items-center py-4 role-btn shadow-sm position-relative" for="role_vendor" style="border-radius: 16px; border-color: #E2E8F0; border-width: 2px;">
                <div class="check-indicator"><i class="fas fa-check-circle"></i></div>
                <i class="fas fa-store mb-3" style="font-size: 28px;"></i>
                <span class="fw-bold" style="font-size: 15px;">Sell Products</span>
            </label>
        </div>
    </div>

    <style>
        .role-btn { color: #64748B; background: #ffffff; transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1); border: 2px solid #E2E8F0 !important; cursor: pointer; }
        .role-btn:hover { background: #F8FAFC; color: #475569; transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05) !important; }
        .check-indicator { position: absolute; top: 12px; right: 12px; opacity: 0; color: #4F46E5; font-size: 18px; transition: 0.2s; transform: scale(0.5); }
        
        .btn-check:checked + .role-btn { 
            background: #EEF2FF !important; 
            border-color: #4F46E5 !important; 
            color: #4F46E5 !important;
            box-shadow: 0 4px 12px rgba(79, 70, 229, 0.15) !important;
            transform: translateY(-2px);
        }
        .btn-check:checked + .role-btn .check-indicator {
            opacity: 1;
            transform: scale(1);
        }
    </style>

    <div class="px-2 pb-3 mt-4">
        <a href="{{ route('auth.google') }}" id="google-auth-btn" class="btn btn-light w-100 fw-semibold text-dark border-0 d-flex align-items-center justify-content-center text-decoration-none shadow-sm" style="border-radius: 12px; font-size: 16px; padding: 16px; background: #ffffff; border: 1px solid #E2E8F0 !important; transition: all 0.2s ease;" onmouseover="this.style.background='#F8FAFC'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)';" onmouseout="this.style.background='#ffffff'; this.style.transform='translateY(0)'; this.style.boxShadow='0 1px 2px 0 rgba(0, 0, 0, 0.05)';">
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
            Already have an account? 
            <a href="{{ route('login') }}" class="text-decoration-none fw-bold" style="color: #4F46E5;">Log in</a>
        </p>
    </div>

    <script>
        function updateGoogleLink() {
            const role = document.querySelector('input[name="role"]:checked').value;
            const btn = document.getElementById('google-auth-btn');
            // Assuming the base route is /auth/google
            btn.href = "{{ route('auth.google') }}?role=" + role;
        }
        
        // Run once on load to ensure it's set correctly based on default selection
        document.addEventListener('DOMContentLoaded', updateGoogleLink);
    </script>
</x-guest-layout>
