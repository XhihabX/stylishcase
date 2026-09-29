@extends('customer.portal.layout')
@section('title', 'My Account Overview')

@section('portal-content')

{{-- Welcome Row --}}
<div class="dash-welcome">
  <div>
    <h2 class="dash-welcome-name">
      Welcome back, {{ Auth::user()->name }}
    </h2>
    <p class="dash-welcome-sub">
      Here is a summary of your account activity.
    </p>
  </div>
</div>

{{-- Alerts --}}
@if($unreadMessages > 0)
  <div class="dash-alert dash-alert-info">
    <span>💬</span>
    <div>
      You have
      <strong>{{ $unreadMessages }}
      unread {{ Str::plural('message', $unreadMessages) }}</strong>
      from vendors.
      <a href="{{ route('customer.portal.tickets') }}">
        View Messages →
      </a>
    </div>
  </div>
@endif

@if($expiringDownloads > 0)
  <div class="dash-alert dash-alert-warning">
    <span>⏰</span>
    <div>
      <strong>
        {{ $expiringDownloads }}
        {{ Str::plural('download link', $expiringDownloads) }}
      </strong>
      expire within 24 hours.
      <a href="{{ route('customer.portal.orders') }}">
        Refresh Now →
      </a>
    </div>
  </div>
@endif

{{-- Stats Row --}}
<div class="dash-stats-grid">
  <div class="dash-stat-card">
    <div class="dash-stat-value">{{ $stats['total_orders'] }}</div>
    <div class="dash-stat-label">Total Orders</div>
  </div>
  <div class="dash-stat-card">
    <div class="dash-stat-value">
      {{ $stats['active_subscriptions'] }}
    </div>
    <div class="dash-stat-label">Active Subscriptions</div>
  </div>
  <div class="dash-stat-card">
    <div class="dash-stat-value">{{ $stats['total_reviews'] }}</div>
    <div class="dash-stat-label">Reviews Written</div>
  </div>
  <div class="dash-stat-card
    {{ $stats['unread_messages'] > 0 ? 'dash-stat-alert' : '' }}">
    <div class="dash-stat-value">
      {{ $stats['unread_messages'] }}
    </div>
    <div class="dash-stat-label">Unread Messages</div>
  </div>
</div>

{{-- Two Column Grid --}}
<div class="dash-grid">

  {{-- Recent Orders --}}
  <div class="dash-section-card">
    <div class="dash-section-header">
      <div class="dash-section-title">Recent Orders</div>
      <a href="{{ route('customer.portal.orders') }}"
         class="dash-section-link">View All →</a>
    </div>

    @forelse($recentOrders as $order)
      <div class="dash-order-row">
        <div class="dash-order-info">
          <div class="dash-order-number">
            #{{ $order->order_number }}
          </div>
          <div class="dash-order-date">
            {{ $order->created_at->format('d M Y') }}
          </div>
        </div>
        <div class="dash-order-right">
          <span class="dash-status-badge
            dash-status-{{ $order->status }}">
            {{ ucfirst($order->status) }}
          </span>
          <span class="dash-order-amount">
            ${{ number_format($order->total_amount, 2) }}
          </span>
        </div>
      </div>
    @empty
      <div class="dash-empty">
        <div class="dash-empty-icon">📦</div>
        <div class="dash-empty-text">No orders yet</div>
        <a href="{{ route('home') }}"
           class="dash-empty-action">
          Browse Marketplace
        </a>
      </div>
    @endforelse
  </div>

  {{-- Active Subscriptions --}}
  <div class="dash-section-card">
    <div class="dash-section-header">
      <div class="dash-section-title">Active Subscriptions</div>
      <a href="{{ route('customer.portal.subscriptions') }}"
         class="dash-section-link">View All →</a>
    </div>

    @forelse($activeSubscriptions as $sub)
      @php
        $days = max(0, now()->diffInDays($sub->end_date, false));
        $urgency = $days <= 3 ? 'urgent'
                 : ($days <= 7 ? 'warning' : 'normal');
      @endphp
      <div class="dash-sub-row">
        <div class="dash-sub-info">
          <div class="dash-sub-name">
            {{ $sub->product->title ?? 'Subscription' }}
          </div>
          <div class="dash-sub-expiry dash-sub-{{ $urgency }}">
            @if($days <= 0) Expires today
            @elseif($days === 1) 1 day remaining
            @else {{ $days }} days remaining
            @endif
          </div>
        </div>
        <div class="dash-sub-bar-wrap">
          @php
            $total = max(1, $sub->start_date->diffInDays($sub->end_date));
            $pct   = max(3, min(100, ($days / $total) * 100));
            $barColor = $days <= 3 ? '#EF4444'
                      : ($days <= 7 ? '#F59E0B' : '#10B981');
          @endphp
          <div class="dash-sub-bar">
            <div class="dash-sub-fill"
                 style="width:{{ $pct }}%;
                        background:{{ $barColor }};">
            </div>
          </div>
        </div>
      </div>
    @empty
      <div class="dash-empty">
        <div class="dash-empty-icon">🔄</div>
        <div class="dash-empty-text">No active subscriptions</div>
      </div>
    @endforelse
  </div>

</div>

{{-- Quick Links --}}
<div class="dash-quick-links">
  <a href="{{ route('customer.portal.orders') }}"
     class="dash-quick-link">
    <span class="dash-quick-icon">📦</span>
    <span>My Orders</span>
  </a>
  <a href="{{ route('customer.portal.tickets') }}"
     class="dash-quick-link">
    <span class="dash-quick-icon">💬</span>
    <span>Messages</span>
    @if($unreadMessages > 0)
      <span class="dash-quick-badge">{{ $unreadMessages }}</span>
    @endif
  </a>
  <a href="{{ route('customer.portal.subscriptions') }}"
     class="dash-quick-link">
    <span class="dash-quick-icon">🔄</span>
    <span>Subscriptions</span>
  </a>
  <a href="{{ route('customer.portal.reviews') }}"
     class="dash-quick-link">
    <span class="dash-quick-icon">⭐</span>
    <span>My Reviews</span>
  </a>
  <a href="{{ route('customer.portal.account') }}"
     class="dash-quick-link">
    <span class="dash-quick-icon">🛡️</span>
    <span>Account</span>
  </a>
  <a href="{{ route('home') }}"
     class="dash-quick-link">
    <span class="dash-quick-icon">🛒</span>
    <span>Shop More</span>
  </a>
</div>

<style>
.dash-welcome { margin-bottom: 24px; }
.dash-welcome-name {
  font-size: 22px; font-weight: 700; color: #0F172A; margin-bottom: 4px;
}
.dash-welcome-sub { font-size: 14px; color: #64748B; }
.dash-alert {
  display: flex; align-items: flex-start; gap: 12px;
  padding: 14px 18px; border-radius: 8px;
  font-size: 14px; margin-bottom: 16px;
}
.dash-alert span:first-child { font-size: 18px; flex-shrink: 0; margin-top: 1px; }
.dash-alert a { font-weight: 600; margin-left: 6px; }
.dash-alert-info {
  background: #EEF2FF; border: 1px solid #C7D2FE; color: #3730A3;
}
.dash-alert-info a { color: #4F46E5; }
.dash-alert-warning {
  background: #FFFBEB; border: 1px solid #FDE68A; color: #78350F;
}
.dash-alert-warning a { color: #92400E; }
.dash-stats-grid {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 12px; margin-bottom: 24px;
}
@media (max-width: 640px) {
  .dash-stats-grid { grid-template-columns: repeat(2, 1fr); }
}
.dash-stat-card {
  background: white; border: 1px solid #E2E8F0;
  border-radius: 10px; padding: 16px 20px; text-align: center;
}
.dash-stat-card.dash-stat-alert {
  border-color: #C7D2FE; background: #EEF2FF;
}
.dash-stat-value {
  font-size: 28px; font-weight: 800; color: #0F172A;
  line-height: 1; margin-bottom: 6px;
}
.dash-stat-alert .dash-stat-value { color: #4F46E5; }
.dash-stat-label {
  font-size: 12px; color: #94A3B8;
  text-transform: uppercase; letter-spacing: 0.4px;
}
.dash-grid {
  display: grid; grid-template-columns: 1fr 1fr;
  gap: 16px; margin-bottom: 24px;
}
@media (max-width: 768px) {
  .dash-grid { grid-template-columns: 1fr; }
}
.dash-section-card {
  background: white; border: 1px solid #E2E8F0;
  border-radius: 12px; padding: 20px;
}
.dash-section-header {
  display: flex; justify-content: space-between;
  align-items: center; margin-bottom: 16px;
  padding-bottom: 12px; border-bottom: 1px solid #F1F5F9;
}
.dash-section-title {
  font-size: 14px; font-weight: 700; color: #0F172A;
}
.dash-section-link {
  font-size: 13px; color: #4F46E5;
  text-decoration: none; font-weight: 600;
}
.dash-order-row {
  display: flex; justify-content: space-between;
  align-items: center; padding: 10px 0;
  border-bottom: 1px solid #F8FAFC;
}
.dash-order-row:last-child { border-bottom: none; }
.dash-order-number {
  font-size: 13px; font-weight: 600; color: #0F172A;
}
.dash-order-date { font-size: 12px; color: #94A3B8; margin-top: 2px; }
.dash-order-right {
  display: flex; align-items: center; gap: 10px;
}
.dash-order-amount {
  font-size: 14px; font-weight: 700; color: #0F172A;
}
.dash-status-badge {
  font-size: 11px; font-weight: 700; padding: 2px 8px;
  border-radius: 20px; text-transform: capitalize;
}
.dash-status-paid      { background:#DBEAFE; color:#1E40AF; }
.dash-status-delivered { background:#D1FAE5; color:#065F46; }
.dash-status-pending   { background:#FEF3C7; color:#92400E; }
.dash-status-refunded  { background:#EDE9FE; color:#5B21B6; }
.dash-sub-row {
  padding: 10px 0; border-bottom: 1px solid #F8FAFC;
}
.dash-sub-row:last-child { border-bottom: none; }
.dash-sub-name {
  font-size: 13px; font-weight: 600; color: #0F172A;
  margin-bottom: 4px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dash-sub-expiry {
  font-size: 12px; font-weight: 500; margin-bottom: 6px;
}
.dash-sub-normal  { color: #10B981; }
.dash-sub-warning { color: #F59E0B; }
.dash-sub-urgent  { color: #EF4444; }
.dash-sub-bar-wrap { width: 100%; }
.dash-sub-bar {
  height: 4px; background: #F1F5F9;
  border-radius: 2px; overflow: hidden;
}
.dash-sub-fill {
  height: 100%; border-radius: 2px;
  transition: width 0.3s ease;
}
.dash-empty {
  text-align: center; padding: 24px 16px; color: #94A3B8;
}
.dash-empty-icon { font-size: 32px; margin-bottom: 8px; }
.dash-empty-text { font-size: 13px; margin-bottom: 10px; }
.dash-empty-action {
  font-size: 13px; color: #4F46E5;
  text-decoration: none; font-weight: 600;
}
.dash-quick-links {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
@media (max-width: 480px) {
  .dash-quick-links { grid-template-columns: repeat(2, 1fr); }
}
.dash-quick-link {
  display: flex; flex-direction: column;
  align-items: center; gap: 8px;
  background: white; border: 1px solid #E2E8F0;
  border-radius: 10px; padding: 16px 12px;
  text-decoration: none; color: #475569;
  font-size: 13px; font-weight: 600;
  transition: all 0.2s; position: relative;
}
.dash-quick-link:hover {
  border-color: #4F46E5; color: #4F46E5;
  background: #FAFAFE;
}
.dash-quick-icon { font-size: 24px; }
.dash-quick-badge {
  position: absolute; top: 8px; right: 8px;
  background: #EF4444; color: white;
  font-size: 10px; font-weight: 700;
  padding: 2px 6px; border-radius: 10px;
  min-width: 18px; text-align: center;
}
</style>
@endsection
