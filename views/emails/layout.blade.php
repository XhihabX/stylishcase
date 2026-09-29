<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>@yield('subject') — XSITE</title>
<style>
  body {
    margin: 0; padding: 0;
    background: #F8FAFC;
    font-family: -apple-system, BlinkMacSystemFont,
                 'Segoe UI', 'Inter', Arial, sans-serif;
    font-size: 15px; color: #0F172A;
  }
  .email-wrapper {
    max-width: 600px; margin: 0 auto;
    padding: 32px 16px;
  }
  .email-header {
    text-align: center; margin-bottom: 24px;
  }
  .email-logo {
    display: inline-flex; align-items: center;
    gap: 10px; text-decoration: none;
  }
  .logo-icon {
    width: 38px; height: 38px;
    background: #4F46E5; border-radius: 9px;
    display: inline-flex; align-items: center;
    justify-content: center;
    color: white; font-size: 20px; font-weight: 800;
    text-decoration: none;
  }
  .logo-text {
    font-size: 20px; font-weight: 800; color: #0F172A;
  }
  .email-card {
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 16px;
    overflow: hidden;
  }
  .email-card-header {
    background: #4F46E5;
    padding: 28px 32px;
    text-align: center;
  }
  .email-card-header-icon {
    font-size: 40px; margin-bottom: 12px;
    display: block;
  }
  .email-card-header h1 {
    color: white; font-size: 22px;
    font-weight: 700; margin: 0;
  }
  .email-card-header p {
    color: rgba(255,255,255,0.85);
    font-size: 14px; margin: 8px 0 0;
  }
  .email-card-body { padding: 32px; }
  .email-greeting {
    font-size: 16px; color: #0F172A;
    margin-bottom: 20px;
  }
  .email-text {
    font-size: 15px; color: #475569;
    line-height: 1.7; margin-bottom: 16px;
  }
  .email-data-box {
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 20px 24px;
    margin: 20px 0;
  }
  .email-data-row {
    display: flex; justify-content: space-between;
    align-items: center; padding: 8px 0;
    border-bottom: 1px solid #F1F5F9;
    font-size: 14px;
  }
  .email-data-row:last-child { border-bottom: none; }
  .email-data-label { color: #64748B; font-weight: 500; }
  .email-data-value { color: #0F172A; font-weight: 600; }
  .email-delivery-box {
    background: #EEF2FF;
    border: 1px solid #C7D2FE;
    border-radius: 10px;
    padding: 20px 24px;
    margin: 20px 0;
  }
  .email-delivery-label {
    font-size: 11px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 0.8px;
    color: #4F46E5; margin-bottom: 10px;
  }
  .email-delivery-value {
    font-family: 'Courier New', monospace;
    font-size: 16px; font-weight: 700;
    color: #0F172A; word-break: break-all;
    background: white; border: 1px solid #E2E8F0;
    border-radius: 6px; padding: 10px 14px;
  }
  .email-btn {
    display: block; text-align: center;
    background: #4F46E5; color: white;
    text-decoration: none; font-weight: 700;
    font-size: 15px; padding: 14px 28px;
    border-radius: 8px; margin: 24px 0;
  }
  .email-btn-outline {
    display: block; text-align: center;
    background: white; color: #4F46E5;
    text-decoration: none; font-weight: 600;
    font-size: 14px; padding: 12px 24px;
    border-radius: 8px; margin: 12px 0;
    border: 1px solid #C7D2FE;
  }
  .email-alert {
    border-radius: 8px; padding: 14px 18px;
    margin: 16px 0; font-size: 14px;
    line-height: 1.6;
  }
  .email-alert-success {
    background: #D1FAE5; border: 1px solid #A7F3D0;
    color: #065F46;
  }
  .email-alert-warning {
    background: #FEF3C7; border: 1px solid #FDE68A;
    color: #78350F;
  }
  .email-alert-info {
    background: #EEF2FF; border: 1px solid #C7D2FE;
    color: #3730A3;
  }
  .email-footer {
    text-align: center; padding: 24px 16px;
    font-size: 12px; color: #94A3B8;
    line-height: 1.6;
  }
  .email-footer a { color: #64748B; text-decoration: none; }
  .email-divider {
    border: none; border-top: 1px solid #E2E8F0;
    margin: 24px 0;
  }
</style>
</head>
<body>
<div class="email-wrapper">

  {{-- Logo Header --}}
  <div class="email-header">
    <a href="{{ config('app.url') }}" class="email-logo">
      <span class="logo-icon">X</span>
      <span class="logo-text">XSITE</span>
    </a>
  </div>

  {{-- Main Card --}}
  <div class="email-card">
    @yield('content')
  </div>

  {{-- Footer --}}
  <div class="email-footer">
    <p>
      You received this email because you have an account on XSITE.<br>
      <a href="{{ config('app.url') }}/terms">Terms</a> &nbsp;·&nbsp;
      <a href="{{ config('app.url') }}/privacy">Privacy</a> &nbsp;·&nbsp;
      <a href="{{ config('app.url') }}">Visit XSITE</a>
    </p>
    <p style="margin-top:8px;">
      © {{ date('Y') }} XSITE. All rights reserved.
    </p>
  </div>

</div>
</body>
</html>
