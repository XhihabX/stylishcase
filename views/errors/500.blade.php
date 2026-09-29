@extends('errors.layout')
@section('title', 'Something Went Wrong')
@section('content')
<div class="error-code-circle"
     style="background:#FEE2E2;color:#991B1B;">
  500
</div>
<h1 class="error-title">Something Went Wrong</h1>
<p class="error-message">
  We hit an unexpected error. Our team has been notified
  and is working on a fix. Please try again in a few minutes.
  Your cart and account data are safe.
</p>
<div class="error-actions">
  <a href="/" class="btn-primary">Go to Homepage</a>
  <a href="javascript:location.reload()" class="btn-secondary">
    Try Again
  </a>
</div>
@endsection
