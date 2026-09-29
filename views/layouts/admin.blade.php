<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('page_title', 'Dashboard') — {{ get_setting('platform_name', 'XSITE') }} Admin</title>

    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('css/xsite.css') }}">

    <script>
        (function() {
            const savedTheme = localStorage.getItem('xsite_admin_theme') || 'dark';
            if (savedTheme === 'light') {
                document.documentElement.classList.add('light-mode');
            }
        })();
    </script>

    <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        /* ─── THEME TOKENS ─── */
        :root {
            --ad-bg: #0B0F19;
            --ad-bg-card: #111827;
            --ad-bg-card-subtle: rgba(255, 255, 255, 0.02);
            --ad-bg-hover: rgba(255, 255, 255, 0.04);
            --ad-sidebar-bg: rgba(17, 24, 39, 0.95);
            --ad-topbar-bg: rgba(17, 24, 39, 0.85);
            --ad-border: rgba(255, 255, 255, 0.06);
            --ad-border-light: rgba(255, 255, 255, 0.1);
            --ad-text: #F8FAFC;
            --ad-text-muted: #9CA3AF;
            --ad-text-dim: #64748B;
            --ad-input-bg: rgba(255, 255, 255, 0.03);
            --ad-input-border: rgba(255, 255, 255, 0.1);
            --ad-table-th: #64748B;
            --ad-table-td: #CBD5E1;
            --ad-table-hover: rgba(255, 255, 255, 0.02);
            --ad-accent: #6366F1;
            --ad-accent-hover: #4F46E5;
            --ad-accent-light: rgba(99, 102, 241, 0.12);
            --ad-accent-border: rgba(99, 102, 241, 0.3);
            --ad-border-focus: #6366F1;
            --ad-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
            --ad-modal-bg: #111827;
            --ad-dropdown-bg: #111827;
            --ad-badge-muted-bg: rgba(255, 255, 255, 0.05);
            --ad-badge-muted-text: #9CA3AF;
        }

        html.light-mode {
            --ad-bg: #F8FAFC;
            --ad-bg-card: #FFFFFF;
            --ad-bg-card-subtle: #F1F5F9;
            --ad-bg-hover: #F1F5F9;
            --ad-sidebar-bg: #FFFFFF;
            --ad-topbar-bg: #FFFFFF;
            --ad-border: #E2E8F0;
            --ad-border-light: #CBD5E1;
            --ad-text: #0F172A;
            --ad-text-muted: #475569;
            --ad-text-dim: #64748B;
            --ad-input-bg: #F8FAFC;
            --ad-input-border: #CBD5E1;
            --ad-table-th: #475569;
            --ad-table-td: #1E293B;
            --ad-table-hover: rgba(99, 102, 241, 0.04);
            --ad-accent: #4F46E5;
            --ad-accent-hover: #4338CA;
            --ad-accent-light: rgba(79, 70, 229, 0.1);
            --ad-accent-border: rgba(79, 70, 229, 0.3);
            --ad-border-focus: #4F46E5;
            --ad-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
            --ad-modal-bg: #FFFFFF;
            --ad-dropdown-bg: #FFFFFF;
            --ad-badge-muted-bg: #E2E8F0;
            --ad-badge-muted-text: #475569;
        }

        html, body { height: 100%; font-family: 'Inter', sans-serif; background: var(--ad-bg); color: var(--ad-text); font-size: 14px; -webkit-font-smoothing: antialiased; transition: background 0.25s ease, color 0.25s ease; }
        a { text-decoration: none; color: inherit; }

        /* ─── SHELL ─── */
        .ad-shell { display: flex; min-height: 100vh; background: var(--ad-bg); color: var(--ad-text); }

        /* ─── SIDEBAR ─── */
        .ad-sidebar {
            width: 260px;
            flex-shrink: 0;
            background: var(--ad-sidebar-bg);
            backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
            border: 1px solid var(--ad-border);
            border-radius: 24px;
            display: flex;
            flex-direction: column;
            position: fixed;
            top: 16px; left: 16px; bottom: 16px;
            z-index: 1050;
            overflow-y: auto;
            transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.25s, border-color 0.25s;
            box-shadow: 0 20px 40px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.06);
        }
        .ad-sidebar::-webkit-scrollbar { width: 4px; }
        .ad-sidebar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }

        /* Logo */
        .ad-logo {
            padding: 24px 20px 20px;
            display: flex; align-items: center; gap: 12px;
            flex-shrink: 0;
            border-bottom: 1px solid var(--ad-border);
        }
        .ad-logo__icon {
            width: 40px; height: 40px;
            background: linear-gradient(135deg, #6366F1, #4F46E5);
            border-radius: 12px;
            display: flex; align-items: center; justify-content: center;
            color: #fff; font-size: 18px; font-weight: 900; flex-shrink: 0;
            box-shadow: 0 6px 16px rgba(99,102,241,0.35);
        }
        .ad-logo__text { color: var(--ad-text); font-size: 17px; font-weight: 800; letter-spacing: 0.3px; line-height: 1.1; }
        .ad-logo__sub  { color: var(--ad-text-muted); font-size: 11px; font-weight: 600; margin-top: 2px; }
        
        /* Nav section label */
        .ad-nav-section {
            padding: 18px 20px 6px;
            font-size: 10.5px; font-weight: 800;
            color: var(--ad-text-dim);
            text-transform: uppercase; letter-spacing: 1px;
        }

        /* Nav link */
        .ad-nav-link {
            display: flex; align-items: center; gap: 12px;
            padding: 11px 18px;
            margin: 3px 12px;
            border-radius: 14px;
            color: var(--ad-text-muted);
            font-size: 13.5px; font-weight: 500;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .ad-nav-link i { width: 18px; text-align: center; font-size: 14px; flex-shrink: 0; transition: transform 0.2s ease; }
        .ad-nav-link:hover { color: var(--ad-text); background: var(--ad-bg-hover); transform: translateX(2px); }
        .ad-nav-link.is-active {
            color: #fff !important;
            background: linear-gradient(135deg, rgba(99,102,241,0.9), rgba(79,70,229,0.9)) !important;
            font-weight: 600;
            border: 1px solid rgba(99,102,241,0.35);
            box-shadow: 0 4px 14px rgba(99,102,241,0.25);
        }
        .ad-nav-link.is-active i { color: #fff !important; }
        
        .ad-nav-link .ad-badge {
            margin-left: auto;
            background: #EF4444; color: #fff;
            font-size: 10px; font-weight: 800; min-width: 20px; height: 20px;
            border-radius: 10px; display: flex; align-items: center; justify-content: center;
            padding: 0 6px; flex-shrink: 0;
            box-shadow: 0 0 10px rgba(239,68,68,0.4);
        }
        .ad-nav-link .ad-badge.amber { background: #F59E0B; box-shadow: 0 0 10px rgba(245,158,11,0.4); }
        .ad-nav-link .ad-badge.blue  { background: #6366F1; box-shadow: 0 0 10px rgba(99,102,241,0.4); }

        .ad-sidebar-bottom { margin-top: auto; padding: 16px; flex-shrink: 0; border-top: 1px solid var(--ad-border); }

        /* ── MAIN AREA ── */
        .ad-main {
            margin-left: 292px; /* 260 width + 16 left + 16 right space */
            flex: 1; display: flex; flex-direction: column;
            min-height: 100vh; min-width: 0;
        }

        /* ── TOPBAR ── */
        .ad-topbar {
            background: var(--ad-topbar-bg);
            backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
            border: 1px solid var(--ad-border);
            border-radius: 20px;
            height: 64px;
            display: flex; align-items: center;
            padding: 0 20px; gap: 14px;
            margin: 16px 16px 0 0;
            position: sticky; top: 16px; z-index: 100;
            box-shadow: var(--ad-shadow);
            transition: background 0.25s, border-color 0.25s;
        }
        .ad-hamburger {
            display: none; background: none; border: none; cursor: pointer;
            color: var(--ad-text); font-size: 20px; padding: 4px; flex-shrink: 0;
        }
        .ad-topbar__title { font-size: 16px; font-weight: 800; color: var(--ad-text); flex-shrink: 0; letter-spacing: 0.3px; }
        .ad-topbar__spacer { flex: 1; }
        .ad-topbar-avatar {
            width: 38px; height: 38px; border-radius: 12px;
            background: linear-gradient(135deg, #6366F1, #4F46E5);
            display: flex; align-items: center; justify-content: center;
            color: #fff; font-size: 15px; font-weight: 800; flex-shrink: 0;
            box-shadow: 0 4px 14px rgba(99,102,241,0.35);
        }
        .ad-topbar-name { font-size: 13.5px; font-weight: 700; color: var(--ad-text); }
        .ad-topbar-role { font-size: 11px; color: var(--ad-text-muted); font-weight: 600; }
        
        .gs-trigger {
            display:flex;align-items:center;gap:8px;
            background:var(--ad-input-bg); border:1px solid var(--ad-input-border);
            border-radius:12px; padding:8px 16px; cursor:pointer;
            font-size:12.5px; color:var(--ad-text-muted); transition:all 0.2s;
        }
        .gs-trigger:hover { background:var(--ad-bg-hover); border-color:rgba(99,102,241,0.3); color:var(--ad-text); }

        .theme-toggle-btn {
            width: 38px; height: 38px; border-radius: 12px;
            background: var(--ad-input-bg); border: 1px solid var(--ad-input-border);
            display: flex; align-items: center; justify-content: center;
            color: var(--ad-text); font-size: 14px; cursor: pointer;
            transition: all 0.2s ease;
        }
        .theme-toggle-btn:hover {
            background: var(--ad-bg-hover); border-color: rgba(99,102,241,0.4); color: #6366F1;
            transform: scale(1.04);
        }

        /* ── CONTENT ── */
        .ad-content { padding: 20px 16px 20px 0; flex: 1; min-width: 0; }

        /* ── OVERLAY ── */
        .ad-overlay { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.65); backdrop-filter: blur(4px); z-index: 1040; }
        .ad-overlay.is-open { display: block; }

        /* ── MASTER THEME OVERRIDES FOR CARDS, TABLES, FORMS ACROSS ALL VIEWS ── */
        .card, .bento-card, .bento-box, .hub-kpi-card, .hub-chart-card, .hub-table-card, .kpi-card {
            background: var(--ad-bg-card) !important;
            border: 1px solid var(--ad-border) !important;
            border-radius: 20px;
            color: var(--ad-text) !important;
            box-shadow: var(--ad-shadow) !important;
        }
        .table, .neo-table, .ad-table {
            background: transparent !important;
            color: var(--ad-table-td) !important;
        }
        .table th, .neo-table th, .ad-table th {
            background: transparent !important;
            color: var(--ad-table-th) !important;
            border-bottom: 1px solid var(--ad-border) !important;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            font-weight: 700;
        }
        .table td, .neo-table td, .ad-table td {
            background: transparent !important;
            border-bottom: 1px solid var(--ad-border) !important;
            color: var(--ad-table-td) !important;
        }
        .table tbody tr:hover td, .neo-table tbody tr:hover td, .ad-table tbody tr:hover td {
            background: var(--ad-table-hover) !important;
        }

        /* ── STANDARD FILTER TABS COMPONENT ── */
        .filter-tabs {
            display: flex;
            gap: 8px;
            overflow-x: auto;
            padding-bottom: 8px;
            border-bottom: 1px solid var(--ad-border);
            margin-bottom: 20px;
        }
        .filter-tab {
            padding: 7px 14px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 700;
            text-decoration: none;
            color: var(--ad-text-muted);
            background: transparent;
            transition: all 0.2s ease;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            border: 1px solid transparent;
            white-space: nowrap;
        }
        .filter-tab:hover {
            color: var(--ad-text);
            background: var(--ad-hover-bg);
        }
        .filter-tab.active {
            color: #FFFFFF !important;
            background: var(--ad-accent) !important;
            border-color: var(--ad-accent) !important;
            box-shadow: 0 2px 8px rgba(79, 70, 229, 0.35);
        }
        .filter-tab .badge-count {
            background: rgba(0, 0, 0, 0.15);
            color: inherit;
            font-size: 10px;
            padding: 2px 7px;
            border-radius: 20px;
        }
        .filter-tab.active .badge-count {
            background: rgba(255, 255, 255, 0.25);
            color: #FFFFFF !important;
        }

        .form-control, .form-select {
            background: var(--ad-input-bg) !important;
            border: 1px solid var(--ad-input-border) !important;
            color: var(--ad-text) !important;
        }
        .form-control:focus, .form-select:focus {
            background: var(--ad-bg-card) !important;
            border-color: #6366F1 !important;
            color: var(--ad-text) !important;
            box-shadow: 0 0 0 3px rgba(99,102,241,0.2) !important;
        }
        .modal-content {
            background: var(--ad-modal-bg) !important;
            border: 1px solid var(--ad-border) !important;
            color: var(--ad-text) !important;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45) !important;
        }
        .dropdown-menu {
            background: var(--ad-dropdown-bg) !important;
            border: 1px solid var(--ad-border) !important;
            color: var(--ad-text) !important;
        }
        .dropdown-item {
            color: var(--ad-text) !important;
        }
        .dropdown-item:hover {
            background: var(--ad-bg-hover) !important;
        }

        /* Adapt hardcoded bootstrap dark/white classes and inline styles in light mode */
        html.light-mode .ad-main .text-white:not(.btn):not(.badge):not(.badge-pill):not([class*="bg-"]):not([style*="background"]),
        html.light-mode .ad-main .text-light:not(.btn):not(.badge):not(.badge-pill):not([class*="bg-"]):not([style*="background"]),
        html.light-mode .ad-main a.text-white:not(.btn):not(.badge):not([class*="bg-"]),
        html.light-mode .ad-main a.text-light:not(.btn):not(.badge):not([class*="bg-"]),
        html.light-mode .ad-main h1[style*="#F8FAFC"],
        html.light-mode .ad-main h2[style*="#F8FAFC"],
        html.light-mode .ad-main h3[style*="#F8FAFC"],
        html.light-mode .ad-main h4[style*="#F8FAFC"],
        html.light-mode .ad-main h5[style*="#F8FAFC"],
        html.light-mode .ad-main h6[style*="#F8FAFC"],
        html.light-mode .ad-main span[style*="#F8FAFC"],
        html.light-mode .ad-main div[style*="#F8FAFC"],
        html.light-mode .ad-main td[style*="#F8FAFC"],
        html.light-mode .ad-main p[style*="#F8FAFC"],
        html.light-mode .ad-main span[style*="#E2E8F0"],
        html.light-mode .ad-main div[style*="#E2E8F0"] {
            color: var(--ad-text) !important;
        }
        html.light-mode .ad-main span[style*="#9CA3AF"],
        html.light-mode .ad-main div[style*="#9CA3AF"],
        html.light-mode .ad-main span[style*="#6B7280"],
        html.light-mode .ad-main div[style*="#6B7280"] {
            color: var(--ad-text-muted) !important;
        }
        html.light-mode .ad-main .bg-dark {
            background-color: var(--ad-input-bg) !important;
            color: var(--ad-text) !important;
        }
        html.light-mode .ad-main .border-secondary,
        html.light-mode .ad-main .border-secondary-subtle {
            border-color: var(--ad-border) !important;
        }
        html.light-mode .ad-main .text-muted {
            color: var(--ad-text-muted) !important;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 991px) {
            .ad-sidebar { transform: translateX(-120%); box-shadow: 10px 0 40px rgba(0,0,0,0.6); }
            .ad-sidebar.is-open { transform: translateX(0); }
            .ad-main { margin-left: 0; }
            .ad-topbar { margin: 12px 12px 0 12px; top: 12px; }
            .ad-content { padding: 16px 12px; }
            .ad-hamburger { display: flex; }
        }
        @media (max-width: 576px) {
            .ad-topbar-name, .ad-topbar-role { display: none; }
            .gs-trigger span { display: none; }
        }
    </style>
    @stack('styles')
</head>
<body>

@php
    try {
        $pendingKycCount      = \App\Models\VendorProfile::where('kyc_status', 'pending')->count();
        $pendingProductCount  = \App\Models\Product::where('status', 'pending_review')->count();
        $hasRevisionCol       = \Illuminate\Support\Facades\Schema::hasColumn('products', 'has_pending_edit');
        $pendingRevisionCount = $hasRevisionCol ? \App\Models\Product::where('has_pending_edit', true)->count() : 0;
        $totalPendingProdOps  = $pendingProductCount + $pendingRevisionCount;
        $pendingWithdrawCount = \App\Models\Withdrawal::where('status', 'pending')->count();
        $openTicketCount      = \App\Models\SupportTicket::where('status', 'open')->count();
    } catch (\Throwable $e) {
        $pendingKycCount      = 0;
        $pendingProductCount  = 0;
        $pendingRevisionCount = 0;
        $totalPendingProdOps  = 0;
        $pendingWithdrawCount = 0;
        $openTicketCount      = 0;
    }
@endphp

<div class="ad-shell">

    <aside class="ad-sidebar" id="adSidebar">
        <div class="ad-logo">
            <div class="ad-logo__icon"><i class="fas fa-layer-group"></i></div>
            <div style="flex:1;min-width:0;">
                <div class="ad-logo__text">{{ get_setting('platform_name', 'XSITE') }}</div>
                <div class="ad-logo__sub d-flex align-items-center gap-1">
                    <span class="d-inline-block rounded-circle" style="width:6px;height:6px;background:#10B981;"></span>
                    <span>Admin Control</span>
                </div>
            </div>
            <a href="{{ url('/') }}" target="_blank" title="View Storefront" style="color:#9CA3AF;font-size:12px;padding:6px;border-radius:8px;background:rgba(255,255,255,0.04);transition:all 0.2s;" onmouseover="this.style.color='#fff';this.style.background='rgba(255,255,255,0.1)'" onmouseout="this.style.color='#9CA3AF';this.style.background='rgba(255,255,255,0.04)'">
                <i class="fas fa-external-link-alt"></i>
            </a>
        </div>

        <div class="ad-nav-section">Executive</div>
        @admincan('dashboard', 'view')
        <a href="{{ route('admin.dashboard') }}" class="ad-nav-link {{ request()->routeIs('admin.dashboard*') || request()->routeIs('admin.reports*') ? 'is-active' : '' }}">
            <i class="fas fa-chart-line"></i> <span>Dashboard</span>
        </a>
        @endadmincan

        <div class="ad-nav-section">Marketplace</div>

        @admincan('vendors', 'view')
        <a href="{{ route('admin.vendors.index') }}" class="ad-nav-link {{ request()->routeIs('admin.vendors*') ? 'is-active' : '' }}">
            <i class="fas fa-store"></i> <span>Vendors & KYC</span>
            @if($pendingKycCount > 0)<span class="ad-badge">{{ $pendingKycCount }}</span>@endif
        </a>
        @endadmincan

        @admincan('products', 'view')
        <a href="{{ route('admin.products.index') }}" class="ad-nav-link {{ request()->routeIs('admin.products*') ? 'is-active' : '' }}">
            <i class="fas fa-box-open"></i> <span>Digital Products</span>
            @if($totalPendingProdOps > 0)<span class="ad-badge amber">{{ $totalPendingProdOps }}</span>@endif
        </a>
        @endadmincan

        @admincan('categories', 'view')
        <a href="{{ route('admin.categories.index') }}" class="ad-nav-link {{ request()->routeIs('admin.categories*') ? 'is-active' : '' }}">
            <i class="fas fa-tags"></i> <span>Categories</span>
        </a>
        @endadmincan

        <div class="ad-nav-section">Commerce</div>

        @admincan('orders', 'view')
        <a href="{{ route('admin.orders.index') }}" class="ad-nav-link {{ request()->routeIs('admin.orders*') ? 'is-active' : '' }}">
            <i class="fas fa-receipt"></i> <span>Orders & Delivery</span>
        </a>
        @endadmincan

        @admincan('customers', 'view')
        <a href="{{ route('admin.customers.index') }}" class="ad-nav-link {{ request()->routeIs('admin.customers*') ? 'is-active' : '' }}">
            <i class="fas fa-users"></i> <span>Customers</span>
        </a>
        @endadmincan

        <div class="ad-nav-section">Finance</div>
        
        @admincan('financials', 'view')
        <a href="{{ route('admin.financials.index') }}" class="ad-nav-link {{ request()->routeIs('admin.financials*') ? 'is-active' : '' }}">
            <i class="fas fa-wallet"></i> <span>Financials</span>
        </a>
        @endadmincan

        @admincan('withdrawals', 'view')
        <a href="{{ route('admin.withdrawals') }}" class="ad-nav-link {{ request()->routeIs('admin.withdrawals*') ? 'is-active' : '' }}">
            <i class="fas fa-money-bill-transfer"></i> <span>Withdrawals</span>
            @if($pendingWithdrawCount > 0)<span class="ad-badge amber">{{ $pendingWithdrawCount }}</span>@endif
        </a>
        @endadmincan

        <div class="ad-nav-section">Support</div>
        
        @admincan('tickets', 'view')
        <a href="{{ route('admin.tickets.index') }}" class="ad-nav-link {{ request()->routeIs('admin.tickets*') ? 'is-active' : '' }}">
            <i class="fas fa-headset"></i> <span>Support Tickets</span>
            @if($openTicketCount > 0)<span class="ad-badge blue">{{ $openTicketCount }}</span>@endif
        </a>
        @endadmincan

        <div class="ad-nav-section">Administration</div>

        @admincan('sub_admins', 'view')
        <a href="{{ route('admin.sub-admins.index') }}" class="ad-nav-link {{ request()->routeIs('admin.sub-admins*') ? 'is-active' : '' }}">
            <i class="fas fa-user-shield"></i> <span>Administrators</span>
        </a>
        @endadmincan

        @admincan('audit_logs', 'view')
        <a href="{{ route('admin.audit-logs.index') }}" class="ad-nav-link {{ request()->routeIs('admin.audit-logs*') ? 'is-active' : '' }}">
            <i class="fas fa-terminal"></i> <span>Audit Logs</span>
        </a>
        @endadmincan

        @admincan('settings', 'view')
        <a href="{{ route('admin.pages.index') }}" class="ad-nav-link {{ request()->routeIs('admin.pages*') ? 'is-active' : '' }}">
            <i class="fas fa-file-alt"></i> <span>Pages</span>
        </a>
        <a href="{{ route('admin.settings.index') }}" class="ad-nav-link {{ request()->routeIs('admin.settings*') ? 'is-active' : '' }}">
            <i class="fas fa-gear"></i> <span>Settings</span>
        </a>
        @endadmincan

        <div class="ad-sidebar-bottom">
            <form action="/logout" method="POST">
                @csrf
                <button type="submit" class="ad-nav-link w-100 border-0 text-start"
                        style="background:rgba(239,68,68,0.1);color:#FCA5A5;padding:12px;font-family:'Inter',sans-serif;margin:0;">
                    <i class="fas fa-sign-out-alt"></i> Sign Out
                </button>
            </form>
        </div>
    </aside>

    <div class="ad-overlay" id="adOverlay" onclick="closeSidebar()"></div>

    <div class="ad-main">
        <header class="ad-topbar">
            <button class="ad-hamburger" onclick="openSidebar()"><i class="fas fa-bars"></i></button>
            <span class="ad-topbar__title">@yield('page_title', 'Dashboard')</span>
            <div class="ad-topbar__spacer"></div>
            
            @php
                $activeDriver = function_exists('get_setting') ? get_setting('payment_gateway_driver', 'mock') : 'mock';
                $stripeSecret = config('services.stripe.secret') ?? env('STRIPE_SECRET');
                $isStripeLive = ($activeDriver === 'stripe') && str_starts_with($stripeSecret ?? '', 'sk_live_');
                $isSandbox    = ($activeDriver === 'mock' || $activeDriver === 'sandbox' || !$isStripeLive);

                // Real System Health Check
                $isDbHealthy = true;
                try {
                    \Illuminate\Support\Facades\DB::select('SELECT 1');
                } catch (\Throwable $e) {
                    $isDbHealthy = false;
                }
            @endphp
            {{-- Dynamic Platform Operational Status --}}
            <div class="d-none d-lg-flex align-items-center gap-2 px-3 py-1 rounded-pill" style="background:var(--ad-input-bg);border:1px solid var(--ad-border);font-size:11px;font-weight:700;" title="System Status: Database & Services Connected">
                <span class="rounded-circle" style="width:7px;height:7px;background:{{ $isDbHealthy ? '#10B981' : '#EF4444' }};box-shadow:0 0 8px {{ $isDbHealthy ? '#10B981' : '#EF4444' }};"></span>
                <span style="color:{{ $isDbHealthy ? '#34D399' : '#F87171' }};letter-spacing:0.4px;">{{ $isDbHealthy ? 'OPERATIONAL' : 'DEGRADED' }}</span>
            </div>

            <div class="d-none d-md-flex align-items-center gap-2 px-3 py-1 rounded-pill" style="background:var(--ad-input-bg);border:1px solid var(--ad-border);font-size:11px;font-weight:700;">
                <span class="rounded-circle" style="width:7px;height:7px;background:{{ $isSandbox ? '#F59E0B' : '#10B981' }};box-shadow:0 0 8px {{ $isSandbox ? '#F59E0B' : '#10B981' }};"></span>
                <span style="color:{{ $isSandbox ? '#FBBF24' : '#34D399' }};letter-spacing:0.5px;">{{ $isSandbox ? 'GATEWAY: SANDBOX' : 'GATEWAY: LIVE' }}</span>
            </div>

            <button onclick="openSearch()" title="Global Search (Ctrl+K)" class="gs-trigger">
                <i class="fas fa-search" style="font-size:11px;"></i>
                <span>Search</span>
                <kbd style="background:var(--ad-bg-hover);border-radius:4px;padding:2px 6px;font-size:9px;font-weight:700;margin-left:6px;font-family:inherit;color:var(--ad-text-muted);">Ctrl K</kbd>
            </button>

            {{-- 1-Click Dark/Light Theme Switcher --}}
            <button id="themeToggleBtn" onclick="toggleAdminTheme()" class="theme-toggle-btn" title="Toggle Theme (Dark / Light)">
                <i class="fas fa-sun" id="themeIcon"></i>
            </button>
            
            <div style="width:1px;height:24px;background:var(--ad-border);margin:0 4px;"></div>

            <div class="d-flex align-items-center gap-3">
                <div class="text-end d-none d-sm-block">
                    <div class="ad-topbar-name">{{ auth()->user()->name ?? 'Admin' }}</div>
                    <div class="ad-topbar-role">{{ auth()->user()->isAdmin() ? 'Super Admin' : 'Sub-Admin' }}</div>
                </div>
                <div class="ad-topbar-avatar">{{ strtoupper(substr(auth()->user()->name ?? 'A', 0, 1)) }}</div>
            </div>
        </header>

        <main class="ad-content">
            @if(session('success'))
                <div class="alert border-0 rounded-4 mb-4 fw-medium d-flex align-items-center gap-2"
                     style="background:rgba(16, 185, 129, 0.1);color:#34D399;border:1px solid rgba(16, 185, 129, 0.2);">
                    <i class="fas fa-check-circle"></i> {{ session('success') }}
                </div>
            @endif
            @if(session('error'))
                <div class="alert border-0 rounded-4 mb-4 fw-medium d-flex align-items-center gap-2"
                     style="background:rgba(239, 68, 68, 0.1);color:#F87171;border:1px solid rgba(239, 68, 68, 0.2);">
                    <i class="fas fa-exclamation-circle"></i> {{ session('error') }}
                </div>
            @endif

            @yield('admin_content')

            <footer class="ad-footer py-3 px-3 mt-4 d-flex flex-wrap align-items-center justify-content-between gap-2 no-print" style="border-top:1px solid var(--ad-border);color:var(--ad-text-dim);font-size:12px;">
                <div>
                    &copy; {{ date('Y') }} {{ get_setting('platform_name', 'XSITE') }}. All rights reserved.
                </div>
                <div class="d-flex align-items-center gap-3">
                    <span>Platform v2.5</span>
                </div>
            </footer>
        </main>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>

{{-- â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• GLOBAL SEARCH OVERLAY â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• --}}
<div id="gsOverlay" onclick="if(event.target===this)closeSearch()"
     style="display:none;position:fixed;inset:0;z-index:10000;background:rgba(3,7,18,0.8);backdrop-filter:blur(8px);align-items:flex-start;justify-content:center;padding-top:80px;">
    <div style="background:#111827;border:1px solid rgba(255,255,255,0.1);border-radius:24px;width:min(640px,94vw);box-shadow:0 30px 80px rgba(0,0,0,0.5);overflow:hidden;">
        <div style="display:flex;align-items:center;gap:12px;padding:16px 24px;border-bottom:1px solid rgba(255,255,255,0.05);">
            <i class="fas fa-search" style="color:#9CA3AF;font-size:16px;"></i>
            <input id="gsInput" type="text" placeholder="Search orders, customers, vendors, productsâ€¦"
                   style="flex:1;border:none;outline:none;background:transparent;font-size:16px;font-family:'Inter',sans-serif;color:#F8FAFC;"
                   oninput="doSearch(this.value)" autocomplete="off">
            <kbd onclick="closeSearch()" style="background:rgba(255,255,255,0.1);border-radius:6px;padding:3px 8px;font-size:11px;font-weight:700;color:#9CA3AF;cursor:pointer;font-family:inherit;">Esc</kbd>
        </div>
        <div id="gsResults" style="max-height:420px;overflow-y:auto;padding:12px 0;"></div>
    </div>
</div>
<script>
    function openSidebar() {
        document.getElementById('adSidebar').classList.add('is-open');
        document.getElementById('adOverlay').classList.add('is-open');
        document.body.style.overflow = 'hidden';
    }
    function closeSidebar() {
        document.getElementById('adSidebar').classList.remove('is-open');
        document.getElementById('adOverlay').classList.remove('is-open');
        document.body.style.overflow = '';
    }
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') { closeSidebar(); closeSearch(); }
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); openSearch(); }
    });

    let _gsTimer;
    function openSearch() {
        const overlay = document.getElementById('gsOverlay');
        overlay.style.display = 'flex';
        document.getElementById('gsInput').focus();
        document.body.style.overflow = 'hidden';
    }
    function closeSearch() {
        document.getElementById('gsOverlay').style.display = 'none';
        document.getElementById('gsInput').value = '';
        document.getElementById('gsResults').innerHTML = '';
        document.body.style.overflow = '';
    }
    function doSearch(q) {
        clearTimeout(_gsTimer);
        if (q.trim().length < 2) { document.getElementById('gsResults').innerHTML = renderHint(); return; }
        _gsTimer = setTimeout(() => {
            fetch(`{{ route('admin.search') }}?q=${encodeURIComponent(q)}`, { headers: { 'Accept': 'application/json' } })
                .then(r => r.json())
                .then(data => renderResults(data.results))
                .catch(() => {});
        }, 220);
    }
    function renderHint() {
        return '<div style="padding:32px;text-align:center;color:#6B7280;font-size:14px;"><i class="fas fa-search" style="font-size:24px;opacity:0.3;display:block;margin-bottom:12px;"></i>Type to search across the platformâ€¦</div>';
    }
    function renderResults(groups) {
        const groupLabels = { orders:'Orders', customers:'Customers', vendors:'Vendors', products:'Products', tickets:'Tickets' };
        let html = '';
        let any = false;
        for (const [key, items] of Object.entries(groups)) {
            if (!items || items.length === 0) continue;
            any = true;
            html += `<div style="padding:8px 24px 4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#6B7280;">${groupLabels[key]||key}</div>`;
            html += items.map(item => `
                <a href="${item.url}" onclick="closeSearch()"
                   style="display:flex;align-items:center;gap:14px;padding:12px 24px;text-decoration:none;color:#F8FAFC;transition:background 0.15s;"
                   onmouseover="this.style.background='rgba(255,255,255,0.03)'" onmouseout="this.style.background=''">
                    <div style="width:36px;height:36px;border-radius:10px;background:${item.color}15;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                        <i class="fas ${item.icon}" style="font-size:14px;color:${item.color};"></i>
                    </div>
                    <div style="flex:1;min-width:0;">
                        <div style="font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.label}</div>
                        <div style="font-size:12px;color:#9CA3AF;">${item.sub}</div>
                    </div>
                    <i class="fas fa-chevron-right" style="font-size:10px;color:#4B5563;"></i>
                </a>`).join('');
        }
        document.getElementById('gsResults').innerHTML = any ? html
            : '<div style="padding:32px;text-align:center;color:#6B7280;font-size:14px;">No results found.</div>';
    }
    document.getElementById('gsInput').addEventListener('focus', () => {
        if (!document.getElementById('gsInput').value)
            document.getElementById('gsResults').innerHTML = renderHint();
    });

    // Theme Toggle Functionality
    function toggleAdminTheme() {
        const isLight = document.documentElement.classList.toggle('light-mode');
        const theme = isLight ? 'light' : 'dark';
        localStorage.setItem('xsite_admin_theme', theme);
        updateThemeIcon(theme);
        window.dispatchEvent(new CustomEvent('admin-theme-changed', { detail: { theme } }));
    }

    function updateThemeIcon(theme) {
        const icon = document.getElementById('themeToggleIcon');
        if (!icon) return;
        if (theme === 'light') {
            icon.className = 'fas fa-moon text-warning';
        } else {
            icon.className = 'fas fa-sun text-warning';
        }
    }

    // Ensure icon matches current initial state on load
    document.addEventListener('DOMContentLoaded', () => {
        const currentTheme = document.documentElement.classList.contains('light-mode') ? 'light' : 'dark';
        updateThemeIcon(currentTheme);
    });

    let _tx = 0;
    document.getElementById('adSidebar').addEventListener('touchstart', e => { _tx = e.touches[0].clientX; }, { passive: true });
    document.getElementById('adSidebar').addEventListener('touchend', e => {
        if (_tx - e.changedTouches[0].clientX > 60) closeSidebar();
    }, { passive: true });
</script>
@stack('scripts')
</body>
</html>

