@extends('legal.layout')

@section('legal-content')
@if(isset($customPage) && !empty($customPage->content))
  <div class="custom-legal-body">
    {!! $customPage->content !!}
  </div>
@else
<div class="legal-highlight">
  Your privacy is important to us. This policy explains
  what data we collect, how we use it, and your rights.
</div>

<h2>1. Data We Collect</h2>
<h3>From Customers</h3>
<ul>
  <li>Name, email address, and profile photo from Google Sign-In</li>
  <li>Phone number (optional, provided by you)</li>
  <li>Purchase history and order details</li>
  <li>IP address and device information for security</li>
  <li>Session data for account security</li>
</ul>
<h3>From Vendors</h3>
<ul>
  <li>Full name, email, phone, business name</li>
  <li>National ID documents and selfie (for KYC verification)</li>
  <li>Bank account information (for payouts, encrypted at rest)</li>
  <li>Product listings and sales data</li>
</ul>

<h2>2. How We Use Your Data</h2>
<ul>
  <li>To process and fulfill your purchases</li>
  <li>To verify vendor identities (KYC compliance)</li>
  <li>To process vendor payouts</li>
  <li>To send transactional emails (order confirmations, etc.)</li>
  <li>To prevent fraud and ensure platform security</li>
  <li>To comply with legal obligations</li>
</ul>

<h2>3. Data Security</h2>
<p>
  Sensitive data including identity documents, bank account
  numbers, and delivery credentials are encrypted at rest.
  Payments are processed by Stripe — XSITE never stores
  card details. All data is transmitted over HTTPS.
</p>

<h2>4. Data Retention</h2>
<p>
  Order records are retained for 7 years for accounting
  and legal compliance. KYC documents are retained for
  the duration of the vendor relationship plus 5 years.
  You may request deletion of your account data
  subject to legal retention requirements.
</p>

<h2>5. Your Rights</h2>
<ul>
  <li>Right to access your personal data</li>
  <li>Right to correct inaccurate data</li>
  <li>Right to request deletion (subject to legal obligations)</li>
  <li>Right to data portability</li>
  <li>Right to withdraw consent at any time</li>
</ul>
<p>
  To exercise these rights, contact
  <a href="mailto:privacy@xhihab.com">privacy@xhihab.com</a>.
</p>

<h2>6. Cookies</h2>
<p>
  We use essential cookies for authentication and security.
  See our <a href="{{ route('legal.cookies') }}">Cookie Policy</a>
  for details.
</p>

<h2>7. Contact</h2>
<p>
  Data protection inquiries:
  <a href="mailto:{{ get_setting('support_email', 'privacy@xhihab.com') }}">{{ get_setting('support_email', 'privacy@xhihab.com') }}</a>
</p>
@endif
@endsection
