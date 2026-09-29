<x-guest-layout>
    <div class="text-center mb-5 mt-3">
        <div class="mb-4 d-inline-flex align-items-center justify-content-center rounded-circle" style="width: 72px; height: 72px; background: linear-gradient(135deg, #4F46E5, #3b82f6); box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);">
            <i class="fas fa-store text-white" style="font-size: 32px;"></i>
        </div>
        <h2 class="fw-bold" style="color: #0F1B4C; font-size: 26px; letter-spacing: -0.5px;">Vendor Portal</h2>
        <p class="text-muted mt-2" style="font-size: 15px;">Sign in to your vendor dashboard to manage products and sales.</p>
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

    <form method="POST" action="{{ route('login') }}" class="px-2">
        @csrf
        <div class="mb-3 text-start">
            <label for="email" class="form-label text-muted fw-bold" style="font-size: 13px;">Email Address</label>
            <input id="email" class="form-control form-control-lg border-0 shadow-sm" type="email" name="email" value="{{ old('email') }}" required autofocus autocomplete="username" style="font-size: 15px; border-radius: 10px; background-color: #F8FAFC; border: 1px solid #E2E8F0 !important;" />
            @error('email')
                <div class="text-danger mt-1 fw-medium" style="font-size: 12px;">{{ $message }}</div>
            @enderror
        </div>

        <div class="mb-4 text-start">
            <label for="password" class="form-label text-muted fw-bold" style="font-size: 13px;">Password</label>
            <input id="password" class="form-control form-control-lg border-0 shadow-sm" type="password" name="password" required autocomplete="current-password" style="font-size: 15px; border-radius: 10px; background-color: #F8FAFC; border: 1px solid #E2E8F0 !important;" />
            @error('password')
                <div class="text-danger mt-1 fw-medium" style="font-size: 12px;">{{ $message }}</div>
            @enderror
        </div>

        <div class="mb-4 form-check text-start">
            <input type="checkbox" class="form-check-input" id="remember" name="remember" style="border-color: #CBD5E1; cursor: pointer;">
            <label class="form-check-label text-muted" for="remember" style="font-size: 13px; cursor: pointer;">Remember me</label>
        </div>

        <button type="submit" class="btn btn-primary w-100 fw-bold border-0 py-3 shadow" style="border-radius: 10px; background: linear-gradient(135deg, #4F46E5, #3b82f6); font-size: 15px; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
            Sign In to Dashboard
        </button>
    </form>

    <div class="text-center mt-4">
        <p class="text-muted mb-0" style="font-size: 13.5px;">
            Want to become a seller? 
            <a href="{{ route('vendor.register') }}" class="text-decoration-none fw-bold" style="color: #4F46E5;">Apply Now</a>
        </p>
        <p class="text-muted mt-2" style="font-size: 13.5px;">
            Not a vendor? 
            <a href="{{ route('login') }}" class="text-decoration-none fw-bold" style="color: #4F46E5;">Customer Login</a>
        </p>
    </div>
</x-guest-layout>
