{{-- Shared Date Range Selector component for all report pages --}}
@php
    $presets = [
        '7'    => 'Last 7 Days',
        '30'   => 'Last 30 Days',
        '90'   => 'Last 90 Days',
        'year' => 'This Year',
    ];
    $activeRoute = request()->route()->getName();
@endphp

<div class="bento-box mb-4" style="padding:16px 24px; border: 1px solid var(--ad-border); background: var(--ad-bg-card); box-shadow: 0 4px 20px rgba(0,0,0,0.03);">
    <div class="d-flex align-items-center gap-3 flex-wrap">
        <span style="font-size:12px;font-weight:700;color:var(--ad-text-muted);flex-shrink:0;letter-spacing:1px;text-transform:uppercase;">
            <i class="fas fa-calendar-alt me-1" style="color:#818CF8;"></i> Date Range
        </span>

        {{-- Preset buttons --}}
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
            @foreach($presets as $key => $label)
            <a href="{{ request()->fullUrlWithQuery(['preset' => $key, 'from' => null, 'to' => null]) }}"
               class="neo-btn-sm {{ ($preset ?? '30') == $key ? 'neo-btn-primary' : 'neo-btn-outline' }}" style="padding:8px 16px;">
                {{ $label }}
            </a>
            @endforeach
        </div>

        {{-- Custom range --}}
        <form method="GET" action="{{ request()->url() }}" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-left:auto;">
            <input type="date" name="from" value="{{ $from ?? '' }}" class="neo-input" style="width:145px;padding:6px 12px;height:35px;">
            <span style="font-size:12px;color:var(--ad-text-muted);font-weight:600;">to</span>
            <input type="date" name="to" value="{{ $to ?? '' }}" class="neo-input" style="width:145px;padding:6px 12px;height:35px;">
            <button type="submit" class="neo-btn-primary neo-btn-sm" style="padding:8px 16px;height:35px;">Apply</button>
        </form>

        {{-- Showing period --}}
        <div style="font-size:12px;color:#818CF8;white-space:nowrap;font-weight:600;display:flex;align-items:center;gap:6px;background:rgba(99,102,241,0.1);border:1px solid rgba(99,102,241,0.2);padding:6px 12px;border-radius:8px;">
            <i class="fas fa-clock"></i>
            {{ \Carbon\Carbon::parse($from)->format('d M Y') }} &mdash; {{ \Carbon\Carbon::parse($to)->format('d M Y') }}
        </div>
    </div>
</div>

{{-- Report Sub-nav --}}
<div style="display:flex;gap:8px;margin-bottom:24px;flex-wrap:wrap;">
    @php
        $navItems = [
            ['route' => 'admin.reports.revenue',   'label' => 'Revenue',          'icon' => 'fa-chart-line'],
            ['route' => 'admin.reports.vendors',   'label' => 'Vendor Performance','icon' => 'fa-store'],
            ['route' => 'admin.reports.products',  'label' => 'Product Analytics', 'icon' => 'fa-box'],
            ['route' => 'admin.reports.orders',    'label' => 'Order Distribution','icon' => 'fa-diagram-project'],
            ['route' => 'admin.reports.customers', 'label' => 'Customer LTV',      'icon' => 'fa-users'],
        ];
    @endphp
    @foreach($navItems as $nav)
    <a href="{{ route($nav['route'], request()->only(['preset','from','to'])) }}"
       class="{{ $activeRoute === $nav['route'] || ($activeRoute === 'admin.reports.index' && $nav['route'] === 'admin.reports.revenue') ? 'neo-btn-primary' : 'neo-btn-outline' }}">
        <i class="fas {{ $nav['icon'] }} me-2"></i>{{ $nav['label'] }}
    </a>
    @endforeach
</div>
