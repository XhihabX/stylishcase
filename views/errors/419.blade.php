@extends('errors.layout')
@section('title', 'Session Expired')
@section('content')
<div class="error-code-circle"
     style="background:#FEF3C7;color:#92400E;">
  ⏱
</div>
<h1 class="error-title">Session Expired</h1>
<p class="error-message">
  Your session has expired for security reasons.
  This happens after a period of inactivity.
  Please go back and try your action again —
  your cart is still saved.
</p>
<div class="error-actions">
  <a href="javascript:history.back()" class="btn-primary">
    Go Back & Try Again
  </a>
  <a href="/" class="btn-secondary">Homepage</a>
</div>
@endsection
