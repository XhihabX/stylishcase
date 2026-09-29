@extends('customer.portal.layout')

@section('title', 'Account & Security — XSITE Customer Portal')

@section('portal-content')

@php
  $user = auth()->user();
  $userInitials = strtoupper(substr($user->name ?? 'User', 0, 2));
  $userAvatar = $user->avatar;
@endphp

<div class="mb-4">
  <h2 class="m-0 fw-bold" style="font-size:20px; color:var(--portal-text-primary);">Account & Security</h2>
  <div style="font-size:13px; color:var(--portal-text-secondary); margin-top:2px;">Manage your profile info, authentication, and active device sessions.</div>
</div>

<div class="row g-4">
  
  {{-- LEFT COLUMN: Profile & Connected Account --}}
  <div class="col-12 col-lg-6">
    
    {{-- Card 1: Profile Information --}}
    <div class="portal-card p-4 mb-4">
      <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
        <h3 class="m-0 fw-bold" style="font-size:14px; color:var(--portal-text-primary);">
          <i class="fas fa-user-edit me-2 text-primary"></i> Profile Information
        </h3>
      </div>

      <form method="POST" action="{{ route('customer.portal.account.update') }}">
        @csrf
        @method('PUT')

        <div class="d-flex align-items-center gap-3 mb-4">
          <div class="portal-avatar-wrapper" style="width:80px; height:80px;">
            @if($userAvatar && str_starts_with($userAvatar, 'http'))
              <img src="{{ $userAvatar }}" alt="{{ $user->name }}" class="portal-avatar-img" style="width:80px; height:80px;">
            @else
              <div class="portal-avatar-fallback" style="width:80px; height:80px; font-size:28px;">{{ $userInitials }}</div>
            @endif
          </div>
          <div>
            <div class="fw-bold" style="font-size:15px; color:var(--portal-text-primary);">{{ $user->name }}</div>
            <div style="font-size:12px; color:var(--portal-text-secondary);">Customer Account</div>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label fw-semibold" style="font-size:13px;">Full Name</label>
          <input type="text" name="name" class="form-control" value="{{ old('name', $user->name) }}" style="font-size:13px; border-radius:var(--radius-sm);" required>
        </div>

        <div class="mb-3">
          <label class="form-label fw-semibold" style="font-size:13px;">Phone Number (Optional)</label>
          <input type="text" name="phone" class="form-control" value="{{ old('phone', $user->phone) }}" placeholder="+1 (555) 000-0000" style="font-size:13px; border-radius:var(--radius-sm);">
        </div>

        <div class="mb-4">
          <label class="form-label fw-semibold" style="font-size:13px;">Email Address</label>
          <input type="email" class="form-control bg-light" value="{{ $user->email }}" disabled style="font-size:13px; border-radius:var(--radius-sm);">
          <div class="form-text" style="font-size:11px; color:var(--portal-text-muted);">
            <i class="fas fa-lock me-1"></i> Managed by Google Authentication
          </div>
        </div>

        <button type="submit" class="btn-portal-primary w-100 justify-content-center">
          Save Changes <i class="fas fa-check ms-1"></i>
        </button>
      </form>
    </div>

    {{-- Card 2: Connected Google Account --}}
    <div class="portal-card p-4">
      <div class="d-flex align-items-center gap-3 mb-3">
        <div style="width:40px; height:40px; border-radius:50%; background:#FFFFFF; border:1px solid var(--portal-border); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
        </div>
        <div>
          <h3 class="m-0 fw-bold" style="font-size:14px; color:var(--portal-text-primary);">Google Account</h3>
          <div style="font-size:12px; color:var(--portal-success);" class="fw-semibold">
            <i class="fas fa-check-circle me-1"></i> Connected as {{ $user->email }}
          </div>
        </div>
      </div>

      <p style="font-size:12.5px; color:var(--portal-text-secondary); line-height:1.5;" class="mb-3">
        Your account authentication and passwords are secured by Google. To change your email address or security settings, visit Google Account Management.
      </p>

      <a href="https://myaccount.google.com" target="_blank" class="btn-portal-ghost text-decoration-none" style="font-size:12.5px;">
        Google Account Settings <i class="fas fa-external-link-alt ms-1" style="font-size:11px;"></i>
      </a>
    </div>

  </div>

  {{-- RIGHT COLUMN: Active Devices & Security --}}
  <div class="col-12 col-lg-6">
    
    <div class="portal-card p-4">
      <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom flex-wrap gap-2">
        <h3 class="m-0 fw-bold" style="font-size:14px; color:var(--portal-text-primary);">
          <i class="fas fa-laptop me-2 text-primary"></i> Active Devices
        </h3>

        @if(isset($sessions) && count($sessions) > 1)
          <form method="POST" action="{{ route('customer.portal.sessions.revoke-all') }}" style="margin:0;">
            @csrf
            <button type="submit" class="btn-portal-ghost" style="font-size:11px; padding:3px 8px; color:var(--portal-error); border-color:var(--portal-error-light);" onclick="return confirm('Sign out all other devices?')">
              Sign Out All Other Devices
            </button>
          </form>
        @endif
      </div>

      <div class="portal-sessions-list">
        @forelse($sessions ?? [] as $sess)
          <div class="d-flex align-items-center justify-content-between py-3 border-bottom {{ $sess['is_current'] ? 'bg-light rounded px-2' : '' }}" style="gap:12px; transition:var(--transition);" onmouseover="if(!{{ $sess['is_current'] ? 'true' : 'false' }}) this.style.background='#FEF2F2';" onmouseout="if(!{{ $sess['is_current'] ? 'true' : 'false' }}) this.style.background='transparent';">
            
            <div class="d-flex align-items-center gap-3">
              <div style="width:36px; height:36px; border-radius:50%; background:var(--portal-surface-2); display:flex; align-items:center; justify-content:center; font-size:16px; color:var(--portal-text-secondary); flex-shrink:0;">
                <i class="fas {{ str_contains(strtolower($sess['device']), 'mobile') ? 'fa-mobile-alt' : 'fa-desktop' }}"></i>
              </div>
              <div>
                <div class="d-flex align-items-center gap-2">
                  <span style="font-size:13px; font-weight:600; color:var(--portal-text-primary);">{{ $sess['device'] }}</span>
                  @if($sess['is_current'])
                    <span class="order-status-badge badge-paid" style="font-size:9px; padding:1px 6px;">This Device</span>
                  @endif
                </div>
                <div style="font-size:11px; color:var(--portal-text-muted); margin-top:2px;">
                  IP: {{ $sess['ip_address'] }} &bull; {{ $sess['last_activity'] }}
                </div>
              </div>
            </div>

            @if(!$sess['is_current'])
              <form method="POST" action="{{ route('customer.portal.sessions.revoke', $sess['id']) }}" style="margin:0;">
                @csrf
                @method('DELETE')
                <button type="submit" class="btn-portal-ghost" style="font-size:11px; padding:3px 8px; color:var(--portal-error);" title="Sign out device">
                  Sign Out
                </button>
              </form>
            @endif

          </div>
        @empty
          <div class="py-3 text-muted" style="font-size:13px;">
            <i class="fas fa-info-circle me-1"></i> Current session active.
          </div>
        @endforelse
      </div>

    </div>

    {{-- Card 3: Account Deletion Request --}}
    <div class="portal-card p-4 mt-4" style="border: 1px solid #FCA5A5; background: #FEF2F2;">
      <div class="d-flex align-items-center gap-2 mb-2">
        <i class="fas fa-exclamation-triangle text-danger"></i>
        <h3 class="m-0 fw-bold" style="font-size:14px; color:#991B1B;">Request Account Deletion</h3>
      </div>
      <p style="font-size:12.5px; color:#7F1D1D; line-height:1.5;" class="mb-3">
        Request permanent deletion of your account and personal data. Under GDPR and privacy laws, we will process your request within 30 days. Order records will be retained as required by financial regulations.
      </p>

      <button type="button" class="btn btn-outline-danger btn-sm fw-semibold" data-bs-toggle="collapse" data-bs-target="#deleteAccountForm" style="font-size:12px; border-radius:6px;">
        Request Account Deletion
      </button>

      <div class="collapse mt-3" id="deleteAccountForm">
        <form method="POST" action="{{ route('customer.portal.account.delete-request') }}" class="p-3 rounded-3" style="background: white; border: 1px solid #FECACA;">
          @csrf

          <div class="mb-3">
            <label class="form-label text-dark fw-semibold" style="font-size:12.5px;">Reason for leaving (optional)</label>
            <textarea name="deletion_reason" class="form-control" rows="2" placeholder="Tell us why you are deleting your account..." style="font-size:12.5px; border-radius:6px;"></textarea>
          </div>

          <div class="form-check mb-3">
            <input class="form-check-input" type="checkbox" name="confirm_delete" id="confirm_delete" value="1" required style="accent-color:#DC2626;">
            <label class="form-check-label text-dark" for="confirm_delete" style="font-size:12.5px; cursor:pointer;">
              I understand that account deletion is permanent and cannot be undone.
            </label>
          </div>

          <button type="submit" class="btn btn-danger btn-sm fw-bold px-3 py-2" style="font-size:12.5px; border-radius:6px;" onclick="return confirm('Are you sure you want to submit an account deletion request?')">
            Confirm &amp; Submit Deletion Request
          </button>
        </form>
      </div>
    </div>

  </div>

</div>

@endsection
