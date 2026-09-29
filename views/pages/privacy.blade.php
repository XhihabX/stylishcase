@extends('layouts.main')

@section('title', 'Privacy Policy — XSITE Digital Marketplace')

@section('content')
<div class="py-5" style="background:#F8FAFC; min-height:75vh;">
  <div class="container" style="max-width:960px;">
    
    <div class="bg-white rounded-4 shadow-sm p-4 p-md-5 border">
      <h1 class="fw-bold mb-3" style="color:#0F1B4C; font-size:28px;">Privacy Policy</h1>
      <div class="text-muted small mb-4">Last Updated: August 24, 2026</div>

      <div style="font-size:14px; color:#475569; line-height:1.7;">
        <h5 class="fw-bold text-dark mt-4">1. Information We Collect</h5>
        <p>We collect essential information required to deliver your digital purchases, including your name, email address, IP address, and Google OAuth profile details when logging in via Google.</p>

        <h5 class="fw-bold text-dark mt-4">2. How Information Is Used</h5>
        <p>Your information is used strictly to process orders, deliver instant digital license keys, manage subscription memberships, facilitate customer-vendor chat communications, and protect against fraudulent transactions.</p>

        <h5 class="fw-bold text-dark mt-4">3. Data Sharing & Vendor Communication</h5>
        <p>To fulfill orders, necessary product order references are shared with the specific vendor who fulfills your digital asset. Vendors do not receive your payment credentials or private passwords.</p>

        <h5 class="fw-bold text-dark mt-4">4. Session Security & Google Authentication</h5>
        <p>XSITE uses Google OAuth authentication for fast and secure account access. You can manage your active device sessions and sign out of remote devices anytime from your Customer Portal Account page.</p>

        <h5 class="fw-bold text-dark mt-4">5. Cookies & Analytics</h5>
        <p>We use essential cookies to maintain your shopping cart, session authentication, and location preferences. No tracking cookies are sold to third-party advertisers.</p>

        <div class="mt-5 pt-3 border-top d-flex align-items-center justify-content-between">
          <a href="{{ route('terms') }}" class="text-decoration-none fw-semibold">&larr; Terms of Service</a>
          <a href="{{ route('refund-policy') }}" class="text-decoration-none fw-semibold">Refund Policy &rarr;</a>
        </div>
      </div>

    </div>

  </div>
</div>
@endsection
