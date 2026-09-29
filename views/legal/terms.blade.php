@extends('legal.layout')

@section('toc')
  @if(!isset($customPage) || empty($customPage->content))
    <a href="#acceptance">1. Acceptance of Terms</a>
    <a href="#platform">2. About the Platform</a>
    <a href="#accounts">3. Accounts</a>
    <a href="#purchases">4. Purchases & Digital Products</a>
    <a href="#refunds">5. Refunds</a>
    <a href="#prohibited">6. Prohibited Content</a>
    <a href="#liability">7. Limitation of Liability</a>
    <a href="#contact">8. Contact</a>
  @endif
@endsection

@section('legal-content')
@if(isset($customPage) && !empty($customPage->content))
  <div class="custom-legal-body">
    {!! $customPage->content !!}
  </div>
@else
  <div class="legal-highlight">
    ⚠️ Please read these terms carefully before using XSITE.
    By creating an account or making a purchase, you agree
    to be bound by these terms.
  </div>

<h2 id="acceptance">1. Acceptance of Terms</h2>
<p>
  By accessing or using XSITE ("the Platform", "we", "us"),
  you agree to these Terms of Service and our Privacy Policy.
  If you do not agree, do not use the platform.
  These terms apply to all users including buyers,
  sellers, and visitors.
</p>
<p>
  You must be at least <strong>18 years of age</strong>
  to create an account or make purchases on XSITE.
</p>

<h2 id="platform">2. About the Platform</h2>
<p>
  XSITE is a marketplace where independent vendors sell
  digital products to customers. XSITE is a platform
  intermediary — we facilitate transactions but are not
  the seller of any product listed by vendors.
</p>
<p>
  XSITE charges a commission on each transaction.
  Commission rates are set in the vendor agreement
  and may vary by vendor.
</p>

<h2 id="accounts">3. Accounts</h2>
<p>
  Customer accounts are created via Google Sign-In.
  You are responsible for all activity on your account.
  You must not share your account credentials.
</p>
<p>
  Vendor accounts require identity verification (KYC).
  Providing false information during KYC will result
  in permanent account termination.
</p>
<p>
  XSITE reserves the right to suspend or terminate any
  account that violates these terms, without prior notice.
</p>

<h2 id="purchases">4. Purchases & Digital Products</h2>
<p>
  All sales on XSITE are final upon delivery of the
  digital product. Digital products include but are
  not limited to: software license keys, account
  credentials, downloadable files, access links,
  and subscription access.
</p>
<p>
  <strong>By completing a purchase, you acknowledge
  that you are buying a digital product and understand
  that refunds are subject to our Refund Policy.</strong>
</p>
<p>
  Prices are displayed in USD. XSITE uses Stripe for
  payment processing. Card details are never stored
  on XSITE servers.
</p>

<h2 id="refunds">5. Refunds</h2>
<p>
  Refunds for digital products are governed by our
  <a href="{{ route('legal.refund') }}">Refund Policy</a>.
  Once a digital product has been delivered (license key
  displayed, file downloaded, credentials provided,
  or access link sent), refunds are not guaranteed
  and are subject to admin review.
</p>

<h2 id="prohibited">6. Prohibited Content</h2>
<p>
  Vendors may not list products that violate our
  <a href="{{ route('legal.prohibited') }}">
  Prohibited Items Policy</a>, including but not
  limited to: stolen accounts, cracked software,
  malware, illegal content, or products that
  infringe intellectual property rights.
</p>

<h2 id="liability">7. Limitation of Liability</h2>
<p>
  XSITE is not liable for the quality, accuracy,
  or legality of products listed by vendors.
  XSITE's maximum liability for any claim is
  limited to the amount paid for the specific
  transaction giving rise to the claim.
</p>

<h2 id="contact">8. Contact</h2>
<p>
  For questions about these terms, contact us at
  <a href="mailto:{{ get_setting('support_email', 'legal@xhihab.com') }}">{{ get_setting('support_email', 'legal@xhihab.com') }}</a>.
</p>
@endif
@endsection
