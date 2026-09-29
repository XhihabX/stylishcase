@extends('emails.layout')
@section('subject', 'Withdrawal Request Update')

@section('content')
<div class="email-card-header" style="background:#EF4444;">
  <span class="email-card-header-icon">❌</span>
  <h1>Withdrawal Not Approved</h1>
  <p>Action required on your account.</p>
</div>

<div class="email-card-body">
  <p class="email-greeting">
    Hi {{ $vendor->name ?? 'there' }},
  </p>
  <p class="email-text">
    Your withdrawal request for
    <strong>${{ number_format($withdrawal->amount, 2) }} USD</strong>
    could not be processed at this time.
  </p>

  @if(!empty($reason))
  <div class="email-alert email-alert-warning">
    <strong>Reason:</strong> {{ $reason }}
  </div>
  @endif

  <p class="email-text">
    The amount has been returned to your available wallet balance.
    You can submit a new withdrawal request from your dashboard.
  </p>

  <a href="{{ route('vendor.wallet.index') }}" class="email-btn">
    Go to Wallet →
  </a>

  <hr class="email-divider">
  <p class="email-text" style="font-size:13px;color:#94A3B8;">
    If you have questions about this decision,
    please contact support.
  </p>
</div>
@endsection
