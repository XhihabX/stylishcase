@extends('legal.layout')

@section('legal-content')
@if(isset($customPage) && !empty($customPage->content))
  <div class="custom-legal-body">
    {!! $customPage->content !!}
  </div>
@else
<h2>What Are Cookies</h2>
<p>
  Cookies are small text files stored on your device
  when you visit a website. They help the website
  remember your preferences and maintain your session.
</p>

<h2>Cookies We Use</h2>
<h3>Essential Cookies (Always Active)</h3>
<ul>
  <li>
    <strong>Session cookie:</strong>
    Keeps you logged in during your visit.
    Required for all authenticated functionality.
  </li>
  <li>
    <strong>CSRF token cookie:</strong>
    Security cookie that prevents cross-site
    request forgery attacks. Required.
  </li>
</ul>

<h3>Functional Cookies</h3>
<ul>
  <li>
    <strong>Cart cookie:</strong>
    Remembers items in your shopping cart.
  </li>
  <li>
    <strong>Preference cookie:</strong>
    Remembers display preferences.
  </li>
</ul>

<h2>Third-Party Cookies</h2>
<ul>
  <li>
    <strong>Google (Sign-In):</strong>
    If you use Google Sign-In, Google may set cookies
    as part of their authentication service.
    See Google's privacy policy for details.
  </li>
  <li>
    <strong>Stripe (Payments):</strong>
    Stripe sets cookies on their hosted checkout page
    for fraud prevention. XSITE does not control
    these cookies.
  </li>
</ul>

<h2>Managing Cookies</h2>
<p>
  Essential cookies cannot be disabled as they are
  required for the platform to function.
  You can clear cookies at any time via your
  browser settings, which will log you out.
</p>
@endif
@endsection
