@extends('errors.layout')
@section('title', 'Page Not Found')
@section('content')
<div class="error-code-circle"
     style="background:#EEF2FF;color:#4F46E5;">
  404
</div>
<h1 class="error-title">Page Not Found</h1>
<p class="error-message">
  The page you are looking for does not exist or has been moved.
  Double-check the URL or go back to the marketplace.
</p>
<div class="error-actions">
  <a href="/" class="btn-primary">Browse Marketplace</a>
  <a href="javascript:history.back()" class="btn-secondary">Go Back</a>
</div>
@endsection
