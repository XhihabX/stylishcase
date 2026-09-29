@extends('layouts.main')

@section('title', 'Refund & Replacement Policy — XSITE')

@section('content')
<div class="py-5" style="background:#F8FAFC; min-height:75vh;">
  <div class="container" style="max-width:960px;">
    
    <div class="bg-white rounded-4 shadow-sm p-4 p-md-5 border">
      <h1 class="fw-bold mb-3" style="color:#0F1B4C; font-size:28px;">Refund & Replacement Policy</h1>
      <div class="text-muted small mb-4">Last Updated: August 24, 2026</div>

      <div style="font-size:14px; color:#475569; line-height:1.7;">
        <h5 class="fw-bold text-dark mt-4">1. Digital Asset Guarantee</h5>
        <p>Because XSITE sells instant digital products (software keys, account credentials, download files), refunds are handled under our Buyer Protection Policy to protect both buyers and verified sellers.</p>

        <h5 class="fw-bold text-dark mt-4">2. Eligible Circumstances for Replacement / Refund</h5>
        <ul>
          <li><strong>Defective or Invalid Key</strong>: The license key provided is invalid, previously used, or blocked by the software publisher.</li>
          <li><strong>Product Not as Described</strong>: The delivered asset substantially differs from the vendor's product listing details.</li>
          <li><strong>Non-Delivery</strong>: The digital asset was not generated due to a payment gateway processing delay.</li>
        </ul>

        <h5 class="fw-bold text-dark mt-4">3. How to Request a Replacement / Refund</h5>
        <p>1. Open your <strong>Customer Portal &gt; My Orders</strong> or <strong>Messages</strong> tab.<br>
        2. Click <strong>"Chat Vendor"</strong> on the order item and describe the activation issue.<br>
        3. Attach a screenshot showing the activation error.<br>
        4. Vendors are required to issue a working replacement key or process a full refund within 48 hours.</p>

        <h5 class="fw-bold text-dark mt-4">4. Ineligible Circumstances</h5>
        <p>Refunds will not be granted if the customer simply changes their mind after revealing a valid, working license key or downloading the full asset file.</p>

        <div class="mt-5 pt-3 border-top d-flex align-items-center justify-content-between">
          <a href="{{ route('privacy') }}" class="text-decoration-none fw-semibold">&larr; Privacy Policy</a>
          <a href="{{ route('about') }}" class="text-decoration-none fw-semibold">About XSITE &rarr;</a>
        </div>
      </div>

    </div>

  </div>
</div>
@endsection
