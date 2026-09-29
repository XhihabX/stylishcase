<x-guest-layout>
    <div class="text-center mb-4">
        <h2 class="fw-bold" style="color: #0F1B4C; font-size: 24px; letter-spacing: -0.5px;">Become a Vendor</h2>
        <p class="text-muted" style="font-size: 14px;">Register your store on XSITE and start selling digital products globally.</p>
    </div>

    @if ($errors->any())
        <div class="alert alert-danger rounded-3 border-0 bg-danger bg-opacity-10 text-danger fw-medium mb-4 shadow-sm" style="font-size: 13px;">
            <ul class="mb-0 ps-3">
                @foreach ($errors->all() as $error)
                    <li>{{ $error }}</li>
                @endforeach
            </ul>
        </div>
    @endif

    <form action="/vendor/register" method="POST">
        @csrf
        
        <div class="mb-3">
            <label class="form-label text-muted fw-semibold" style="font-size: 13px;">Full Name</label>
            <input type="text" name="name" class="form-control form-control-lg bg-light border-0" value="{{ old('name') }}" required style="font-size: 14px; border-radius: 10px;">
        </div>
        
        <div class="mb-3">
            <label class="form-label text-muted fw-semibold" style="font-size: 13px;">Email Address</label>
            <input type="email" name="email" class="form-control form-control-lg bg-light border-0" value="{{ old('email') }}" required style="font-size: 14px; border-radius: 10px;">
        </div>
        
        <div class="mb-3">
            <label class="form-label text-muted fw-semibold" style="font-size: 13px;">Brand / Store Name</label>
            <input type="text" name="brand_name" class="form-control form-control-lg bg-light border-0" value="{{ old('brand_name') }}" required style="font-size: 14px; border-radius: 10px;">
        </div>

        <div class="row">
            <div class="col-md-6 mb-3">
                <label class="form-label text-muted fw-semibold" style="font-size: 13px;">Password</label>
                <input type="password" name="password" class="form-control form-control-lg bg-light border-0" required style="font-size: 14px; border-radius: 10px;">
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label text-muted fw-semibold" style="font-size: 13px;">Confirm Password</label>
                <input type="password" name="password_confirmation" class="form-control form-control-lg bg-light border-0" required style="font-size: 14px; border-radius: 10px;">
            </div>
        </div>

        {{-- Consent Checkboxes --}}
        <div class="reg-consent-section mb-4 p-3 rounded-3" style="background: #F8FAFC; border: 1px solid #E2E8F0;">
          <div class="reg-consent-title fw-semibold text-secondary mb-3 pb-2 border-bottom" style="font-size: 13px;">
            Before creating your account, please confirm:
          </div>

          {{-- Age Verification --}}
          <div class="form-check mb-2">
            <input class="form-check-input" type="checkbox" name="age_confirmed" id="age_confirmed" value="1" {{ old('age_confirmed') ? 'checked' : '' }} required style="accent-color: #4F46E5;">
            <label class="form-check-label text-dark" for="age_confirmed" style="font-size: 13px; cursor: pointer;">
              I confirm I am at least <strong>18 years of age</strong>.
            </label>
            @error('age_confirmed')
              <div class="text-danger small mt-1">{{ $message }}</div>
            @enderror
          </div>

          {{-- Terms of Service --}}
          <div class="form-check mb-2">
            <input class="form-check-input" type="checkbox" name="terms_confirmed" id="terms_confirmed" value="1" {{ old('terms_confirmed') ? 'checked' : '' }} required style="accent-color: #4F46E5;">
            <label class="form-check-label text-dark" for="terms_confirmed" style="font-size: 13px; cursor: pointer;">
              I have read and agree to the
              <a href="{{ route('legal.terms') }}" target="_blank" style="color: #4F46E5; text-decoration: underline;">Terms of Service</a>
              and
              <a href="{{ route('legal.privacy') }}" target="_blank" style="color: #4F46E5; text-decoration: underline;">Privacy Policy</a>.
            </label>
            @error('terms_confirmed')
              <div class="text-danger small mt-1">{{ $message }}</div>
            @enderror
          </div>

          {{-- Vendor Agreement --}}
          <div class="form-check mb-2">
            <input class="form-check-input" type="checkbox" name="vendor_agreement_confirmed" id="vendor_agreement_confirmed" value="1" {{ old('vendor_agreement_confirmed') ? 'checked' : '' }} required style="accent-color: #4F46E5;">
            <label class="form-check-label text-dark" for="vendor_agreement_confirmed" style="font-size: 13px; cursor: pointer;">
              I have read and agree to the
              <a href="{{ route('legal.vendor') }}" target="_blank" style="color: #4F46E5; text-decoration: underline;">Vendor Agreement</a>
              including commission rates and payout terms.
            </label>
            @error('vendor_agreement_confirmed')
              <div class="text-danger small mt-1">{{ $message }}</div>
            @enderror
          </div>

          {{-- Prohibited Items --}}
          <div class="form-check mb-0">
            <input class="form-check-input" type="checkbox" name="rules_confirmed" id="rules_confirmed" value="1" {{ old('rules_confirmed') ? 'checked' : '' }} required style="accent-color: #4F46E5;">
            <label class="form-check-label text-dark" for="rules_confirmed" style="font-size: 13px; cursor: pointer;">
              I understand that selling prohibited items will result in permanent account termination. I have reviewed the
              <a href="{{ route('legal.prohibited') }}" target="_blank" style="color: #4F46E5; text-decoration: underline;">Prohibited Items Policy</a>.
            </label>
            @error('rules_confirmed')
              <div class="text-danger small mt-1">{{ $message }}</div>
            @enderror
          </div>
        </div>

        <button type="submit" class="btn btn-primary w-100 py-3 fw-bold border-0 mt-2 shadow-sm" 
            style="background: linear-gradient(135deg, #4F46E5, #3730A3); border-radius: 12px; font-size: 15px; transition: transform 0.2s, box-shadow 0.2s;"
            onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 16px rgba(79, 70, 229, 0.3)';"
            onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(0, 0, 0, 0.05)';">
            <i class="fas fa-store me-2"></i> Register as Vendor
        </button>

        <p class="text-center text-muted mt-4 pt-2 mb-0" style="font-size: 13.5px;">
            Already have an account? 
            <a href="{{ route('login') }}" class="text-decoration-none fw-bold" style="color: #4F46E5;">Log in</a>
        </p>
    </form>
</x-guest-layout>
