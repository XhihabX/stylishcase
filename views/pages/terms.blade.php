@extends('layouts.main')

@section('title', 'Terms of Service — XSITE Digital Marketplace')

@section('content')
<div class="py-5" style="background:#F8FAFC; min-height:75vh;">
  <div class="container" style="max-width:960px;">
    
    <div class="bg-white rounded-4 shadow-sm p-4 p-md-5 border">
      <h1 class="fw-bold mb-3" style="color:#0F1B4C; font-size:28px;">Terms of Service</h1>
      <div class="text-muted small mb-4">Last Updated: August 24, 2026</div>

      <div style="font-size:14px; color:#475569; line-height:1.7;">
        <h5 class="fw-bold text-dark mt-4">1. Acceptance of Terms</h5>
        <p>By accessing or using XSITE Digital Marketplace (xhihab.com), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.</p>

        <h5 class="fw-bold text-dark mt-4">2. Digital Product License & Access</h5>
        <p>XSITE is a multivendor marketplace for digital software license keys, account credentials, subscription passes, and downloadable assets. Upon completion of payment, customers are granted a non-exclusive, non-transferable license to access the purchased product for personal or authorized business use.</p>

        <h5 class="fw-bold text-dark mt-4">3. Customer & Guest Orders</h5>
        <p>Customers may complete purchases as registered users or guest checkout users. All digital deliveries (keys, downloads, credentials) are delivered instantly via our Delivery Engine upon verified payment gateway confirmation.</p>

        <h5 class="fw-bold text-dark mt-4">4. Vendor Responsibilities</h5>
        <p>Vendors selling digital assets on XSITE warrant that all license keys, subscriptions, and products offered are legitimate, authorized, and non-infringing. Vendors are required to provide prompt customer assistance via the integrated Customer Chat System for key activation issues.</p>

        <h5 class="fw-bold text-dark mt-4">5. Payments & Security</h5>
        <p>All financial transactions are processed securely through authorized payment gateways (SSLCommerz, bKash, Stripe). XSITE does not store raw payment credentials or credit card numbers.</p>

        <h5 class="fw-bold text-dark mt-4">6. Limitation of Liability</h5>
        <p>XSITE shall not be liable for indirect, incidental, or consequential damages resulting from product misuse, third-party platform changes, or unauthorized redistribution of license keys.</p>

        <div class="mt-5 pt-3 border-top d-flex align-items-center justify-content-between">
          <a href="{{ route('home') }}" class="btn btn-outline-primary rounded-pill px-4 fw-semibold">Back to Marketplace</a>
          <a href="{{ route('privacy') }}" class="text-decoration-none fw-semibold">Privacy Policy &rarr;</a>
        </div>
      </div>

    </div>

  </div>
</div>
@endsection
