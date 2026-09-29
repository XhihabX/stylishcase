@extends('errors.layout')
@section('title', 'Too Many Requests')
@section('content')
<div class="error-code-circle"
     style="background:#FEE2E2;color:#991B1B;">
  ⚡
</div>
<h1 class="error-title">Slow Down a Moment</h1>
<p class="error-message">
  You have made too many requests in a short period.
  This is a security measure to protect the platform.
  Please wait 60 seconds and try again.
</p>
<div class="error-actions">
  <a href="javascript:history.back()" class="btn-primary">
    Go Back
  </a>
  <a href="/" class="btn-secondary">Homepage</a>
</div>
@endsection
