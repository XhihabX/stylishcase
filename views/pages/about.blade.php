@extends('layouts.main')

@section('title', 'About Us — XSITE Digital Marketplace')

@section('content')
<div class="py-5" style="background:#F8FAFC; min-height:75vh;">
  <div class="container" style="max-width:960px;">
    
    <div class="bg-white rounded-4 shadow-sm p-4 p-md-5 border">
      <div class="text-center mb-4">
        <h1 class="fw-bold mb-2" style="color:#0F1B4C; font-size:28px;">About XSITE Digital Marketplace</h1>
        <p class="text-muted" style="max-width:600px; margin:0 auto;">The premier multivendor marketplace for instant software license keys, digital passes, and creator assets.</p>
      </div>

      <div style="font-size:14px; color:#475569; line-height:1.7;" class="mt-4">
        <p>XSITE connects verified software creators, digital vendors, and global buyers. Our platform is built for speed, security, and instant fulfillment — ensuring that every customer gets verified digital license keys and downloadable access immediately after payment.</p>

        <div class="row g-4 my-4">
          <div class="col-md-4 text-center">
            <div class="p-4 rounded-4 bg-light border">
              <i class="fas fa-bolt text-primary fs-2 mb-2"></i>
              <h5 class="fw-bold text-dark mb-1" style="font-size:16px;">Instant Delivery</h5>
              <div class="text-muted" style="font-size:12.5px;">Keys & credentials delivered instantly upon checkout.</div>
            </div>
          </div>

          <div class="col-md-4 text-center">
            <div class="p-4 rounded-4 bg-light border">
              <i class="fas fa-comments text-success fs-2 mb-2"></i>
              <h5 class="fw-bold text-dark mb-1" style="font-size:16px;">Direct Vendor Chat</h5>
              <div class="text-muted" style="font-size:12.5px;">Chat directly with sellers for instant setup support.</div>
            </div>
          </div>

          <div class="col-md-4 text-center">
            <div class="p-4 rounded-4 bg-light border">
              <i class="fas fa-shield-alt text-warning fs-2 mb-2"></i>
              <h5 class="fw-bold text-dark mb-1" style="font-size:16px;">Buyer Protection</h5>
              <div class="text-muted" style="font-size:12.5px;">100% verified keys & 48-hour replacement guarantee.</div>
            </div>
          </div>
        </div>

        <div class="mt-5 text-center pt-3 border-top">
          <a href="{{ route('home') }}" class="btn btn-primary rounded-pill px-4 fw-semibold me-2">Browse Marketplace</a>
          <a href="{{ route('faq') }}" class="btn btn-outline-secondary rounded-pill px-4 fw-semibold">Read FAQ</a>
        </div>
      </div>

    </div>

  </div>
</div>
@endsection
