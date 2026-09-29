@extends('emails.layout')
@section('subject', 'Withdrawal Approved — $' . number_format($withdrawal->amount, 2))

@section('content')
<div class="email-card-header" style="background:#10B981;">
  <span class="email-card-header-icon">💰</span>
  <h1>Withdrawal Approved</h1>
  <p>Your payout is on its way.</p>
</div>

<div class="email-card-body">
  <p class="email-greeting">
    Hi {{ $vendor->name ?? 'there' }},
  </p>
  <p class="email-text">
    Your withdrawal request has been approved and payment
    has been processed to your registered bank account.
  </p>

  <div class="email-data-box">
    <div class="email-data-row">
      <span class="email-data-label">Amount</span>
      <span class="email-data-value" style="color:#10B981;font-size:18px;">
        ${{ number_format($withdrawal->amount, 2) }} USD
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">Approved On</span>
      <span class="email-data-value">
        {{ now()->format('d M Y') }}
      </span>
    </div>
    <div class="email-data-row">
      <span class="email-data-label">Transfer To</span>
      <span class="email-data-value">
        Registered Bank Account
      </span>
    </div>
  </div>

  <div class="email-alert email-alert-info">
    ℹ️ Bank transfers typically arrive within 1-3 business days
    depending on your bank.
  </div>

  <a href="{{ route('vendor.wallet.index') }}" class="email-btn">
    View Wallet →
  </a>
</div>
@endsection
