@extends('legal.layout')

@section('legal-content')
@if(isset($customPage) && !empty($customPage->content))
  <div class="custom-legal-body">
    {!! $customPage->content !!}
  </div>
@else
<div class="legal-highlight">
  ⚠️ Important: XSITE sells digital products.
  Due to the nature of digital goods, all sales are
  generally final once the product is delivered.
  Please read this policy carefully before purchasing.
</div>

<h2>Digital Products — General Policy</h2>
<p>
  All products sold on XSITE are digital goods
  (license keys, account credentials, downloadable files,
  access links, or subscription access). Once a digital
  product has been delivered to a customer, the sale is
  considered complete.
</p>
<p>
  <strong>Refunds are not automatically granted
  for delivered digital products.</strong>
  Each refund request is reviewed individually by
  the XSITE team.
</p>

<h2>When Refunds May Be Granted</h2>
<ul>
  <li>
    <strong>Product not delivered:</strong>
    If payment was confirmed but the product was never
    delivered within the stated timeframe, a full refund
    will be issued.
  </li>
  <li>
    <strong>Product not as described:</strong>
    If the delivered product is materially different from
    what was listed (e.g. wrong region, expired key),
    a refund may be granted after vendor review.
  </li>
  <li>
    <strong>Duplicate purchase:</strong>
    If you accidentally purchased the same product twice,
    contact support within 24 hours.
  </li>
  <li>
    <strong>Non-functional product:</strong>
    If a license key does not activate or credentials
    do not work, the vendor will first attempt to
    provide a replacement. If unable, a refund is issued.
  </li>
</ul>

<h2>When Refunds Are Not Granted</h2>
<ul>
  <li>You changed your mind after delivery</li>
  <li>You downloaded the file or viewed the key/credentials</li>
  <li>The product worked as described but did not meet
      your personal expectations</li>
  <li>You purchased the wrong plan or variant</li>
  <li>More than 7 days have passed since delivery</li>
</ul>

<h2>How to Request a Refund</h2>
<p>
  Log in to your account and visit My Orders.
  Find the relevant order and click "Request Refund".
  Provide a clear reason. Our team will review within
  48-72 hours and respond via your account portal.
</p>

<h2>Subscription Products</h2>
<p>
  Subscriptions are sold for a fixed duration.
  Cancelling a subscription does not result in a
  pro-rated refund for the remaining period unless
  the product was non-functional.
</p>
@endif
@endsection
