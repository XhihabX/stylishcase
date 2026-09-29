@extends('legal.layout')

@section('legal-content')
@if(isset($customPage) && !empty($customPage->content))
  <div class="custom-legal-body">
    {!! $customPage->content !!}
  </div>
@else
<div class="legal-highlight">
  This agreement governs your use of XSITE as a seller.
  You must read and agree to this before listing products.
</div>

<h2>1. Seller Eligibility</h2>
<ul>
  <li>You must be 18 years of age or older</li>
  <li>You must complete identity verification (KYC)</li>
  <li>You must provide accurate business information</li>
  <li>You must have the legal right to sell the products you list</li>
</ul>

<h2>2. Commission & Fees</h2>
<p>
  XSITE charges a commission on every sale.
  Your applicable commission rate is displayed in
  your vendor dashboard. Commission is deducted
  automatically from each transaction before
  crediting your wallet.
</p>
<p>
  Commission rates may be updated with 30 days notice.
  Continued use of the platform after notice constitutes
  acceptance of new rates.
</p>

<h2>3. Payouts</h2>
<p>
  Earnings are held in your XSITE wallet.
  You may request withdrawal when your available
  balance meets the minimum threshold.
  Withdrawals are processed manually within 3-5 business days.
  XSITE is not liable for bank transfer delays.
</p>

<h2>4. Product Requirements</h2>
<ul>
  <li>All products must be accurately described</li>
  <li>You must own or have the right to sell listed products</li>
  <li>Products must comply with the Prohibited Items Policy</li>
  <li>Product files and keys must be functional at delivery</li>
  <li>Account credentials must be valid at delivery</li>
</ul>

<h2>5. Prohibited Products</h2>
<p>
  See our <a href="{{ route('legal.prohibited') }}">
  Prohibited Items Policy</a> for the complete list.
  Violations result in immediate account termination
  and forfeiture of pending wallet balance.
</p>

<h2>6. Refunds & Chargebacks</h2>
<p>
  If a customer successfully disputes a transaction,
  the disputed amount will be deducted from your
  wallet balance. If balance is insufficient,
  it will be deducted from future earnings.
</p>

<h2>7. Termination</h2>
<p>
  XSITE may terminate your seller account for
  violation of this agreement, fraudulent activity,
  repeated refund/chargeback incidents, or selling
  prohibited items. Upon termination, approved
  wallet balances will be paid out minus any
  outstanding disputes, within 30 days.
</p>
@endif
@endsection
