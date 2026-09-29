@extends('legal.layout')

@section('legal-content')
@if(isset($customPage) && !empty($customPage->content))
  <div class="custom-legal-body">
    {!! $customPage->content !!}
  </div>
@else
<div class="legal-highlight">
  ⛔ Listing prohibited items results in immediate
  account termination. When in doubt, contact support
  before listing.
</div>

<h2>Absolutely Prohibited</h2>
<ul>
  <li>Stolen or fraudulently obtained accounts or license keys</li>
  <li>Cracked, pirated, or illegally modified software</li>
  <li>Malware, viruses, spyware, or any harmful code</li>
  <li>Content that infringes intellectual property rights</li>
  <li>Hacking tools, exploit kits, or unauthorized access tools</li>
  <li>Personal data, databases, or lists of individuals</li>
  <li>Counterfeit goods or fake identity documents</li>
  <li>Any product that facilitates illegal activity</li>
  <li>Adult or explicit content</li>
  <li>Products targeting minors</li>
</ul>

<h2>Controlled — Requires Admin Approval</h2>
<ul>
  <li>Security research tools</li>
  <li>VPN or privacy software</li>
  <li>Account reselling (streaming, SaaS)
      — must comply with platform ToS</li>
</ul>

<h2>Reporting Violations</h2>
<p>
  If you encounter a listing that violates this policy,
  report it via the product page or contact
  <a href="mailto:{{ get_setting('support_email', 'trust@xhihab.com') }}">{{ get_setting('support_email', 'trust@xhihab.com') }}</a>.
</p>
@endif
@endsection
