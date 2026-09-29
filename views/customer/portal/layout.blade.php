@extends('layouts.main')

@section('title')
  @yield('title', 'Customer Portal — XSITE')
@endsection

@push('styles')
  <link rel="stylesheet" href="{{ asset('css/customer-portal.css') }}">
@endpush

@section('content')

@php
  $user = auth()->user();
  $userInitials = strtoupper(substr($user->name ?? 'User', 0, 2));
  $userAvatar = $user->avatar; // Google OAuth avatar URL if present
  
  $activeTab = match(true) {
    request()->routeIs('customer.portal.dashboard') => 'dashboard',
    request()->routeIs('customer.portal.orders*') => 'orders',
    request()->routeIs('customer.portal.subscriptions*') => 'subscriptions',
    request()->routeIs('customer.portal.tickets*') => 'messages',
    request()->routeIs('customer.portal.reviews*') => 'reviews',
    request()->routeIs('customer.portal.account*') => 'account',
    default => 'dashboard'
  };

  // Stat metrics fallback if not passed directly
  $ordersStat = $ordersCount ?? $user->orders()->whereIn('status', ['paid', 'delivered', 'completed'])->count();
  $subscriptionsStat = $activeSubscriptionsCount ?? \App\Models\Subscription::where('customer_id', $user->id)->where('status', 'active')->count();
  $reviewsStat = $reviewsCount ?? \App\Models\Review::where('customer_id', $user->id)->count();
  $hasReadAt = \Illuminate\Support\Facades\Schema::hasColumn('ticket_replies', 'read_at');
  $unreadCountStat = $unreadTicketsCount ?? \App\Models\SupportTicket::where('customer_id', $user->id)
      ->whereHas('replies', fn($q) => $q->where('is_staff', true)->when($hasReadAt, fn($sq) => $sq->whereNull('read_at')))
      ->count();
@endphp

<div class="portal-wrapper">
  
  {{-- Profile Header Panel --}}
  <div class="portal-profile-panel">
    <div class="portal-profile-container">
      <div class="portal-profile-inner">
        
        {{-- User Meta (Left) --}}
        <div class="portal-user-meta">
          <div class="portal-avatar-wrapper">
            @if($userAvatar && str_starts_with($userAvatar, 'http'))
              <img src="{{ $userAvatar }}" alt="{{ $user->name }}" class="portal-avatar-img">
              <div class="portal-google-badge" title="Google Authenticated">
                <svg width="12" height="12" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
              </div>
            @else
              <div class="portal-avatar-fallback">{{ $userInitials }}</div>
            @endif
          </div>
          <div>
            <h1 class="portal-user-name">{{ $user->name }}</h1>
            <div class="portal-user-email">{{ $user->email }}</div>
            <div class="portal-user-member">Member since {{ $user->created_at->format('M Y') }}</div>
          </div>
        </div>

        {{-- Stat Blocks & Sign Out (Right) --}}
        <div class="d-flex align-items-center gap-4 flex-wrap">
          <div class="portal-stats-row">
            <div class="portal-stat-block">
              <div class="portal-stat-val">{{ $ordersStat }}</div>
              <div class="portal-stat-lbl">Orders</div>
            </div>
            <div class="portal-stat-divider"></div>
            <div class="portal-stat-block">
              <div class="portal-stat-val">{{ $subscriptionsStat }}</div>
              <div class="portal-stat-lbl">Active</div>
            </div>
            <div class="portal-stat-divider"></div>
            <div class="portal-stat-block">
              <div class="portal-stat-val">{{ $reviewsStat }}</div>
              <div class="portal-stat-lbl">Reviews</div>
            </div>
          </div>

          <form method="POST" action="{{ route('customer.logout') }}" style="margin:0;">
            @csrf
            <button type="submit" class="btn-portal-ghost">
              <i class="fas fa-sign-out-alt me-1"></i> Sign Out
            </button>
          </form>
        </div>

      </div>
    </div>
  </div>

  {{-- Tab Navigation Bar --}}
  <div class="portal-tabs-wrapper">
    <div class="portal-tabs-container">
      
      <a href="{{ route('customer.portal.dashboard') }}" class="portal-tab-item {{ $activeTab === 'dashboard' ? 'active' : '' }}">
        <i class="fas fa-home"></i>
        <span class="portal-tab-text">Overview</span>
      </a>

      <a href="{{ route('customer.portal.orders') }}" class="portal-tab-item {{ $activeTab === 'orders' ? 'active' : '' }}">
        <i class="fas fa-shopping-bag"></i>
        <span class="portal-tab-text">My Orders</span>
      </a>

      <a href="{{ route('customer.portal.subscriptions') }}" class="portal-tab-item {{ $activeTab === 'subscriptions' ? 'active' : '' }}">
        <i class="fas fa-sync-alt"></i>
        <span class="portal-tab-text">Subscriptions</span>
      </a>

      <a href="{{ route('customer.portal.tickets') }}" class="portal-tab-item {{ $activeTab === 'messages' ? 'active' : '' }}">
        <i class="fas fa-comment-dots"></i>
        <span class="portal-tab-text">Messages</span>
        @if($unreadCountStat > 0)
          <span class="portal-tab-badge">{{ $unreadCountStat }}</span>
        @endif
      </a>

      <a href="{{ route('customer.portal.reviews') }}" class="portal-tab-item {{ $activeTab === 'reviews' ? 'active' : '' }}">
        <i class="fas fa-star"></i>
        <span class="portal-tab-text">Reviews</span>
      </a>

      <a href="{{ route('customer.portal.account') }}" class="portal-tab-item {{ $activeTab === 'account' ? 'active' : '' }}">
        <i class="fas fa-shield-alt"></i>
        <span class="portal-tab-text">Account</span>
      </a>

    </div>
  </div>

  {{-- Page Content Area --}}
  <div class="portal-content-area">

    {{-- Flash Notifications --}}
    @if(session('success'))
      <div class="portal-flash portal-flash-success">
        <i class="fas fa-check-circle fs-5"></i>
        <div>{{ session('success') }}</div>
      </div>
    @endif

    @if(session('error'))
      <div class="portal-flash portal-flash-error">
        <i class="fas fa-exclamation-circle fs-5"></i>
        <div>{{ session('error') }}</div>
      </div>
    @endif

    @yield('portal-content')
  </div>

</div>

@endsection

@push('scripts')
<script>
  // Auto-dismiss flash messages after 4 seconds
  setTimeout(function() {
    document.querySelectorAll('.portal-flash').forEach(function(el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      el.style.transition = 'all 0.3s ease';
      setTimeout(() => el.remove(), 300);
    });
  }, 4000);
</script>
@endpush
