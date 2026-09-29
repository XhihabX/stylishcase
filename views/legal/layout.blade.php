@extends('layouts.main')
@section('title', $title . ' — XSITE')

@section('content')
<div class="legal-page-wrapper">
  <div class="legal-container">

    {{-- Header --}}
    <div class="legal-header">
      <h1 class="legal-title">{{ $title }}</h1>
      <p class="legal-meta">
        Last updated: {{ $lastUpdated ?? 'September 2026' }}
        &nbsp;·&nbsp;
        Version {{ $version ?? '1.0' }}
      </p>
    </div>

    {{-- Table of Contents --}}
    @hasSection('toc')
      <div class="legal-toc">
        <div class="legal-toc-title">Table of Contents</div>
        @yield('toc')
      </div>
    @endif

    {{-- Content --}}
    <div class="legal-content">
      @yield('legal-content')
    </div>

    {{-- Footer Links --}}
    <div class="legal-footer-links">
      <a href="{{ route('legal.terms') }}">Terms of Service</a>
      <a href="{{ route('legal.privacy') }}">Privacy Policy</a>
      <a href="{{ route('legal.refund') }}">Refund Policy</a>
      <a href="{{ route('legal.vendor') }}">Vendor Agreement</a>
      <a href="{{ route('legal.prohibited') }}">Prohibited Items</a>
      <a href="{{ route('legal.cookies') }}">Cookie Policy</a>
    </div>

  </div>
</div>

<style>
.legal-page-wrapper {
  background: #F8FAFC;
  padding: 48px 16px 80px;
}
.legal-container {
  max-width: 760px;
  margin: 0 auto;
}
.legal-header {
  margin-bottom: 36px;
  padding-bottom: 24px;
  border-bottom: 1px solid #E2E8F0;
}
.legal-title {
  font-size: 30px;
  font-weight: 800;
  color: #0F172A;
  margin-bottom: 8px;
}
.legal-meta {
  font-size: 13px;
  color: #94A3B8;
}
.legal-toc {
  background: white;
  border: 1px solid #E2E8F0;
  border-radius: 10px;
  padding: 20px 24px;
  margin-bottom: 32px;
}
.legal-toc-title {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #64748B;
  margin-bottom: 12px;
}
.legal-toc a {
  display: block;
  font-size: 14px;
  color: #4F46E5;
  text-decoration: none;
  padding: 4px 0;
  transition: color 0.15s;
}
.legal-toc a:hover { color: #3730A3; }
.legal-content h2 {
  font-size: 20px;
  font-weight: 700;
  color: #0F172A;
  margin: 36px 0 14px;
  padding-top: 8px;
  border-top: 1px solid #F1F5F9;
}
.legal-content h3 {
  font-size: 16px;
  font-weight: 600;
  color: #0F172A;
  margin: 24px 0 10px;
}
.legal-content p {
  font-size: 15px;
  color: #475569;
  line-height: 1.8;
  margin-bottom: 16px;
}
.legal-content ul, .legal-content ol {
  padding-left: 20px;
  margin-bottom: 16px;
}
.legal-content li {
  font-size: 15px;
  color: #475569;
  line-height: 1.8;
  margin-bottom: 6px;
}
.legal-content strong { color: #0F172A; }
.legal-content a { color: #4F46E5; }
.legal-highlight {
  background: #FEF3C7;
  border: 1px solid #FDE68A;
  border-radius: 8px;
  padding: 16px 20px;
  margin: 20px 0;
  font-size: 14px;
  color: #78350F;
  line-height: 1.6;
}
.legal-footer-links {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid #E2E8F0;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.legal-footer-links a {
  font-size: 13px;
  color: #64748B;
  text-decoration: none;
  transition: color 0.2s;
}
.legal-footer-links a:hover { color: #4F46E5; }
</style>
@endsection
