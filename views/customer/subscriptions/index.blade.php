@extends('layouts.main')

@section('title', 'My Subscriptions | XSITE')

@section('content')
<style>
.subscription-card {
  background: #111827;
  border: 1px solid #1E293B;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
}
.sub-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}
.sub-product strong {
  font-size: 15px;
  color: #F1F5F9;
  display: block;
}
.sub-vendor {
  font-size: 12px;
  color: #64748B;
}
.sub-dates {
  font-size: 13px;
  color: #94A3B8;
  margin-bottom: 10px;
}
.sub-days-left {
  font-size: 13px;
  color: #10B981;
  font-weight: 600;
}
.sub-alert {
  font-size: 13px;
  padding: 8px 12px;
  border-radius: 6px;
  margin-top: 8px;
}
.alert-danger    { background: rgba(239,68,68,0.12);  color: #FCA5A5; border: 1px solid rgba(239,68,68,0.3); }
.alert-warning   { background: rgba(245,158,11,0.12); color: #FCD34D; border: 1px solid rgba(245,158,11,0.3); }
.alert-secondary { background: rgba(100,116,139,0.12); color: #94A3B8; border: 1px solid #334155; }
.btn-renew {
  display: inline-block;
  margin-top: 10px;
  padding: 7px 18px;
  background: #4F46E5;
  color: #FFFFFF;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s;
}
.btn-renew:hover { background: #3730A3; }
.badge-success   { background: #10B981; color: #fff; padding: 4px 10px; border-radius: 4px; font-size: 11px; }
.badge-danger    { background: #EF4444; color: #fff; padding: 4px 10px; border-radius: 4px; font-size: 11px; }
.badge-secondary { background: #475569; color: #fff; padding: 4px 10px; border-radius: 4px; font-size: 11px; }
.badge-purple    { background: #8B5CF6; color: #fff; padding: 4px 10px; border-radius: 4px; font-size: 11px; }
.empty-state {
  text-align: center;
  padding: 40px;
  background: #111827;
  border: 1px dashed #1E293B;
  border-radius: 12px;
  color: #94A3B8;
}
.empty-state span {
  font-size: 32px;
  display: block;
  margin-bottom: 12px;
}
</style>

<div class="container py-5" style="max-width:1000px;">
    @include('customer.partials.nav', ['title' => 'My Subscriptions'])

    <div class="row mt-4">
        <div class="col-12">
            @forelse($subscriptions as $subscription)
              <div class="subscription-card">
            
                <div class="sub-header">
                  <div class="sub-product">
                    <strong>{{ $subscription->product->title ?? 'Product Unavailable' }}</strong>
                    <span class="sub-vendor text-muted">
                      by {{ $subscription->product->vendor->vendorProfile->brand_name ?? 'Vendor' }}
                    </span>
                  </div>
            
                  @php
                    $badgeClass = match($subscription->status) {
                      'active'    => 'badge-success',
                      'expired'   => 'badge-secondary',
                      'suspended' => 'badge-danger',
                      'cancelled' => 'badge-purple',
                      default     => 'badge-secondary',
                    };
                  @endphp
                  <span class="badge {{ $badgeClass }}">
                    {{ ucfirst($subscription->status) }}
                  </span>
                </div>
            
                <div class="sub-dates">
                  <span>
                    📅 {{ $subscription->start_date->format('d M Y') }}
                    →
                    {{ $subscription->end_date->format('d M Y') }}
                  </span>
                </div>
            
                @if($subscription->status === 'active')
                  @php $daysLeft = now()->diffInDays($subscription->end_date, false); @endphp
            
                  @if($daysLeft <= 0)
                    <div class="sub-alert alert-danger">
                      ⛔ Expired — access has been revoked.
                    </div>
                  @elseif($daysLeft <= 3)
                    <div class="sub-alert alert-danger">
                      🔴 Expires in {{ $daysLeft }} day(s). Renew now to avoid interruption.
                    </div>
                  @elseif($daysLeft <= 7)
                    <div class="sub-alert alert-warning">
                      🟠 Expires in {{ $daysLeft }} day(s).
                    </div>
                  @else
                    <div class="sub-days-left">
                      ✅ {{ $daysLeft }} day(s) remaining
                    </div>
                  @endif
            
                @elseif($subscription->status === 'expired')
                  <div class="sub-alert alert-secondary">
                    ⛔ Expired on {{ $subscription->end_date->format('d M Y') }}.
                  </div>
                @endif
            
                @if(in_array($subscription->status, ['expired', 'cancelled']))
                  <a href="{{ route('product.show', $subscription->product->slug ?? '#') }}"
                     class="btn-renew">
                    🔄 Renew Access
                  </a>
                @endif
            
              </div>
            @empty
              <div class="empty-state">
                <span>📭</span>
                <p>You have no subscriptions yet.</p>
              </div>
            @endforelse
        </div>
    </div>
</div>
@endsection
