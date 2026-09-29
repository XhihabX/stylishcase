@extends('emails.layout')
@section('subject', 'KYC Verification Update — Action Required')

@section('content')
<div class="email-card-header" style="background:#F59E0B;">
  <span class="email-card-header-icon">📋</span>
  <h1>Verification Needs Attention</h1>
  <p>Please resubmit with updated documents.</p>
</div>

<div class="email-card-body">
  <p class="email-greeting">
    Hi {{ $vendor->name ?? 'there' }},
  </p>
  <p class="email-text">
    We reviewed your identity verification submission and
    could not approve it at this time.
  </p>

  @if(!empty($reason))
  <div class="email-alert email-alert-warning">
    <strong>Reason:</strong> {{ $reason }}
  </div>
  @endif

  <p class="email-text">
    You can resubmit your KYC documents from your
    seller dashboard. Make sure your documents are:
  </p>

  <div class="email-data-box">
    <div class="email-data-row">
      <span class="email-data-label">✓</span>
      <span class="email-data-value">
        Clear and fully visible (no blur or cutoff)
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">✓</span>
      <span class="email-data-value">
        Valid and not expired
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">✓</span>
      <span class="email-data-value">
        JPG or PNG format, under 5MB
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">✓</span>
      <span class="email-data-value">
        Selfie clearly shows your face
      </span>
    </div>
  </div>

  <a href="{{ route('vendor.kyc.form') }}" class="email-btn">
    Resubmit Documents →
  </a>
</div>
@endsection
