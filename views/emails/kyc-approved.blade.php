@extends('emails.layout')
@section('subject', 'KYC Approved — Welcome to XSITE Sellers')

@section('content')
<div class="email-card-header" style="background:#10B981;">
  <span class="email-card-header-icon">🎉</span>
  <h1>You're Approved!</h1>
  <p>Start selling on XSITE today.</p>
</div>

<div class="email-card-body">
  <p class="email-greeting">
    Hi {{ $vendor->name ?? 'there' }},
  </p>
  <p class="email-text">
    Congratulations! Your identity verification has been
    approved. You are now a verified XSITE seller and can
    start listing your digital products immediately.
  </p>

  <div class="email-alert email-alert-success">
    ✅ Your seller account is fully activated.
    Customers across the marketplace can now purchase your products.
  </div>

  <p class="email-text">Here is what to do next:</p>

  <div class="email-data-box">
    <div class="email-data-row">
      <span class="email-data-label">Step 1</span>
      <span class="email-data-value">
        Add your bank account for withdrawals
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">Step 2</span>
      <span class="email-data-value">
        Create your first product listing
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">Step 3</span>
      <span class="email-data-value">
        Set up your public store profile
      </span>
    </div>
  </div>

  <a href="{{ route('vendor.dashboard') }}" class="email-btn">
    Go to Seller Dashboard →
  </a>
</div>
@endsection
