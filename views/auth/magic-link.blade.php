<x-guest-layout>
    <div class="text-center mb-4">
        <h2 class="fw-bold" style="color: #0F1B4C; font-size: 24px; letter-spacing: -0.5px;">Magic Sign In</h2>
        <p class="text-muted" style="font-size: 14px;">Enter your email to receive a passwordless sign-in link.</p>
    </div>

    <!-- Session Status -->
    @if (session('status'))
        <div class="alert alert-success rounded-3 border-0 bg-success bg-opacity-10 text-success fw-medium mb-4" style="font-size: 13px;">
            <i class="fas fa-check-circle me-1"></i> {{ session('status') }}
        </div>
    @endif

    <form method="POST" action="{{ route('magic.send') }}">
        @csrf

        <!-- Email Address -->
        <div class="mb-4">
            <label for="email" class="form-label text-muted fw-semibold" style="font-size: 13px;">Email Address</label>
            <input type="email" name="email" id="email" 
                class="form-control form-control-lg border-0 bg-light @error('email') is-invalid @enderror" 
                value="{{ old('email') }}" required autofocus autocomplete="username"
                placeholder="Enter your email"
                style="font-size: 14px; border-radius: 10px;">
            @error('email')
                <div class="invalid-feedback" style="font-size: 12px;">{{ $message }}</div>
            @enderror
        </div>

        <!-- Submit -->
        <button type="submit" class="btn btn-primary w-100 fw-bold border-0" 
            style="background: linear-gradient(135deg, #4F46E5, #3730A3); padding: 12px; border-radius: 10px; font-size: 15px; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25); transition: transform 0.2s, box-shadow 0.2s;"
            onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 16px rgba(79, 70, 229, 0.3)';"
            onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(79, 70, 229, 0.25)';">
            <i class="fas fa-magic me-2"></i> Send Magic Link
        </button>

        <p class="text-center text-muted mt-4 pt-2 mb-0" style="font-size: 13.5px;">
            Prefer to use a password? 
            <a href="{{ route('login') }}" class="text-decoration-none fw-bold" style="color: #4F46E5;">Log in</a>
        </p>
    </form>
</x-guest-layout>
