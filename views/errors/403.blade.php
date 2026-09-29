@extends('errors.layout')
@section('title', 'Access Denied')
@section('content')
<div class="error-code-circle"
     style="background:#FEF3C7;color:#92400E;">
  403
</div>
<h1 class="error-title">Access Denied</h1>
<p class="error-message">
  You do not have permission to view this page.
  If you believe this is a mistake, please sign in
  with the correct account or contact support.
</p>
<div class="error-actions">
  <a href="/" class="btn-primary">Go to Homepage</a>
  <a href="{{ route('customer.login') }}" class="btn-secondary">
    Sign In
  </a>
</div>
@endsection
