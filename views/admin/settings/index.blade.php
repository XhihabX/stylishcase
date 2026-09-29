@extends('layouts.admin')
@section('page_title', 'System Settings Workstation')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }

    /* ── BUTTONS ── */
    .neo-btn-primary { background: linear-gradient(135deg, #4F46E5, #7C3AED); color: #fff !important; border: none; padding: 11px 20px; border-radius: 12px; font-size: 13px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; justify-content: center; }
    .neo-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(99,102,241,0.4); color: #fff !important; }
    .neo-btn-danger { background: linear-gradient(135deg, #DC2626, #B91C1C); color: #fff !important; border: none; padding: 11px 20px; border-radius: 12px; font-size: 13px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(220,38,38,0.3); text-decoration: none; justify-content: center; }
    .neo-btn-danger:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(220,38,38,0.4); color: #fff !important; }

    /* ── BENTO CARD ── */
    .bento-box { background: var(--ad-bg-card); border-radius: 20px; border: 1px solid var(--ad-border); box-shadow: var(--ad-shadow); padding: 22px; margin-bottom: 22px; position: relative; }
    .bento-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid var(--ad-border); }
    .bento-title { font-size: 15px; font-weight: 800; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── FORMS ── */
    .form-control, .form-select { background: var(--ad-input-bg) !important; border: 1px solid var(--ad-input-border) !important; color: var(--ad-text) !important; border-radius: 10px !important; font-size: 13px !important; padding: 10px 14px !important; transition: all 0.2s !important; }
    .form-control:focus, .form-select:focus { background: var(--ad-bg-card) !important; border-color: #6366F1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important; color: var(--ad-text) !important; }
    .form-control::placeholder { color: var(--ad-text-muted); }
    .form-label { font-size: 12px; font-weight: 700; color: var(--ad-text); margin-bottom: 6px; display: block; }
    .form-hint { font-size: 11px; color: var(--ad-text-muted); margin-top: 4px; display: block; line-height: 1.4; }

    /* ── SHOPIFY/WORDPRESS NAVIGATION RAIL ── */
    .settings-nav-rail {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 18px;
        padding: 14px;
        position: sticky;
        top: 85px;
        box-shadow: var(--ad-shadow);
    }
    .rail-header {
        font-size: 10.5px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        color: var(--ad-text-muted);
        padding: 8px 12px 4px 12px;
    }
    .rail-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 9px 12px;
        border-radius: 12px;
        text-decoration: none;
        color: var(--ad-text);
        transition: all 0.2s ease;
        margin-bottom: 3px;
        border: 1px solid transparent;
    }
    .rail-item:hover {
        background: var(--ad-bg-hover);
        color: var(--ad-text);
        transform: translateX(2px);
    }
    .rail-item.active {
        background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(79,70,229,0.08));
        border-color: rgba(99,102,241,0.3);
        color: #6366F1;
        font-weight: 700;
    }
    .rail-icon {
        width: 32px;
        height: 32px;
        border-radius: 9px;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        color: var(--ad-text-muted);
        flex-shrink: 0;
        transition: all 0.2s ease;
    }
    .rail-item.active .rail-icon {
        background: #6366F1;
        color: #fff;
        border-color: #6366F1;
        box-shadow: 0 2px 8px rgba(99,102,241,0.4);
    }
    .rail-meta {
        display: flex;
        flex-direction: column;
        min-width: 0;
        line-height: 1.25;
    }
    .rail-title {
        font-size: 12.5px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .rail-desc {
        font-size: 10.5px;
        color: var(--ad-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .rail-item.active .rail-desc {
        color: #818CF8;
    }

    /* ── TOGGLE ROW ── */
    .toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        margin-bottom: 8px;
        transition: all 0.2s;
    }
    .toggle-row:hover { background: var(--ad-bg-hover); }
    .toggle-label { font-size: 13px; font-weight: 600; color: var(--ad-text); }
    .form-switch .form-check-input { width: 40px; height: 22px; background-color: var(--ad-border); border-color: transparent; }
    .form-switch .form-check-input:checked { background-color: #10B981; box-shadow: 0 0 8px rgba(16,185,129,0.3); }

    /* ── MISC ── */
    .test-btn { display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px; border: 1px solid var(--ad-border); border-radius: 10px; font-size: 12px; font-weight: 600; cursor: pointer; background: var(--ad-input-bg); color: var(--ad-text); transition: all 0.2s; }
    .test-btn:hover { background: rgba(99,102,241,0.1); border-color: rgba(99,102,241,0.3); color: #818CF8; }
    .neo-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .neo-badge.amber { background: rgba(245,158,11,0.15); color: #F59E0B; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }
    .neo-badge.red   { background: rgba(239,68,68,0.15); color: #EF4444; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }
    .neo-badge.emerald { background: rgba(16,185,129,0.15); color: #10B981; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .settings-section { margin-bottom: 24px; padding-bottom: 24px; border-bottom: 1px solid var(--ad-border); }
    .settings-section:last-child { border: none; margin-bottom: 0; padding-bottom: 0; }
    .settings-section-title { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: var(--ad-text-muted); margin-bottom: 14px; }
</style>
@endpush

@section('admin_content')

@php
    $tab = request('tab', 'general');
    // Map existing tabs smoothly
    if ($tab === 'localization') { $tab = 'general'; }
@endphp

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-sliders text-indigo"></i> Settings & Control Center</h1>
        <p class="mb-0 mt-1" style="font-size: 13px; color: var(--ad-text-muted);">
            Manage marketplace parameters, payment channels, transaction fees, and system security controls.
        </p>
    </div>
</div>

<div class="row g-4">
    {{-- ═══════════════════════════════════════════════════════════════════════
         LEFT SIDEBAR: SHOPIFY/WORDPRESS NAVIGATION RAIL (10 PANELS)
         ═══════════════════════════════════════════════════════════════════════ --}}
    <div class="col-lg-3 col-xl-3 col-xxl-3">
        <div class="settings-nav-rail">
            {{-- Category 1: Platform & Commerce --}}
            <div class="rail-header">Platform & Commerce</div>

            <a href="?tab=general" class="rail-item {{ $tab === 'general' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-store"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">General Store</span>
                    <span class="rail-desc">Profile, branding & currency</span>
                </div>
            </a>

            <a href="?tab=commission" class="rail-item {{ $tab === 'commission' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-percent"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">Marketplace & Fees</span>
                    <span class="rail-desc">Take rate, caps & payouts</span>
                </div>
            </a>

            <a href="?tab=payment" class="rail-item {{ $tab === 'payment' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-credit-card"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">Payment Gateways</span>
                    <span class="rail-desc">SSLCommerz, Stripe & Mock</span>
                </div>
            </a>

            <a href="?tab=smtp" class="rail-item {{ $tab === 'smtp' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-envelope"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">Email & SMTP</span>
                    <span class="rail-desc">Mail servers & test sender</span>
                </div>
            </a>

            <a href="?tab=storage" class="rail-item {{ $tab === 'storage' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-database"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">Storage & Backups</span>
                    <span class="rail-desc">Disks, limits & retention</span>
                </div>
            </a>

            {{-- Category 2: Governance & Trust --}}
            <div class="rail-header mt-3">Governance & Trust</div>

            <a href="?tab=security" class="rail-item {{ $tab === 'security' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-shield-halved"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">Security & 2FA</span>
                    <span class="rail-desc">Auth, lockouts & sessions</span>
                </div>
            </a>

            <a href="?tab=kyc" class="rail-item {{ $tab === 'kyc' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-id-card"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">KYC Requirements</span>
                    <span class="rail-desc">Merchant verification rules</span>
                </div>
            </a>

            <a href="?tab=notifications" class="rail-item {{ $tab === 'notifications' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-bell"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">Notifications & Hooks</span>
                    <span class="rail-desc">Alerts, Webhooks & events</span>
                </div>
            </a>

            {{-- Category 3: System & Optimization --}}
            <div class="rail-header mt-3">System & Optimization</div>

            <a href="?tab=maintenance" class="rail-item {{ $tab === 'maintenance' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-screwdriver-wrench"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">Maintenance Mode</span>
                    <span class="rail-desc">Lockout, bypass & notices</span>
                </div>
            </a>

            <a href="?tab=seo" class="rail-item {{ $tab === 'seo' ? 'active' : '' }}">
                <div class="rail-icon"><i class="fas fa-magnifying-glass"></i></div>
                <div class="rail-meta">
                    <span class="rail-title">SEO & Meta</span>
                    <span class="rail-desc">Meta tags, G-Tag & pixels</span>
                </div>
            </a>
        </div>
    </div>

    {{-- ═══════════════════════════════════════════════════════════════════════
         RIGHT WORKSTATION: ACTIVE PANEL CONTENT
         ═══════════════════════════════════════════════════════════════════════ --}}
    <div class="col-lg-9 col-xl-9 col-xxl-9">

        {{-- ── 1. GENERAL STORE PANEL ── --}}
        @if($tab === 'general')
        <form method="POST" action="{{ route('admin.settings.update', 'general') }}" enctype="multipart/form-data">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-store text-indigo"></i> General Store & Branding</span>
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-save"></i> Save General</button>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Marketplace Identity</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Platform Name</label>
                            <input type="text" name="platform_name" value="{{ $data['general']['platform_name'] ?? 'XSITE' }}" class="form-control" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Support Email Address</label>
                            <input type="email" name="support_email" value="{{ $data['general']['support_email'] ?? 'support@xsite.com' }}" class="form-control" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Support Hotline / Phone</label>
                            <input type="text" name="support_phone" value="{{ $data['general']['support_phone'] ?? '+1 (800) 555-0199' }}" class="form-control">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Platform Tagline</label>
                            <input type="text" name="tagline" value="{{ $data['general']['tagline'] ?? 'Next-Gen Digital Asset Marketplace' }}" class="form-control">
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Branding Assets</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Storefront Logo URL</label>
                            <input type="url" name="logo_url" value="{{ $data['general']['logo_url'] ?? '' }}" class="form-control" placeholder="https://xhihab.com/assets/images/logo.png">
                            <span class="form-hint">Direct link to high-resolution PNG/SVG logo.</span>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Browser Favicon URL</label>
                            <input type="url" name="favicon_url" value="{{ $data['general']['favicon_url'] ?? '' }}" class="form-control" placeholder="https://xhihab.com/favicon.ico">
                            <span class="form-hint">Standard 32x32px or 64x64px favicon icon.</span>
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Currency & Regional Standards</div>
                    <div class="row g-3">
                        <div class="col-md-4">
                            <label class="form-label">Default Base Currency</label>
                            <select name="currency" class="form-select">
                                <option value="USD" {{ ($data['general']['currency'] ?? 'USD') === 'USD' ? 'selected' : '' }}>USD ($ - United States Dollar)</option>
                                <option value="BDT" {{ ($data['general']['currency'] ?? '') === 'BDT' ? 'selected' : '' }}>BDT (৳ - Bangladeshi Taka)</option>
                                <option value="EUR" {{ ($data['general']['currency'] ?? '') === 'EUR' ? 'selected' : '' }}>EUR (€ - Euro)</option>
                                <option value="GBP" {{ ($data['general']['currency'] ?? '') === 'GBP' ? 'selected' : '' }}>GBP (£ - British Pound)</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label">System Timezone</label>
                            <select name="timezone" class="form-select">
                                <option value="UTC" {{ ($data['general']['timezone'] ?? 'UTC') === 'UTC' ? 'selected' : '' }}>UTC (Coordinated Universal Time)</option>
                                <option value="Asia/Dhaka" {{ ($data['general']['timezone'] ?? '') === 'Asia/Dhaka' ? 'selected' : '' }}>Asia/Dhaka (BST, UTC+6)</option>
                                <option value="America/New_York" {{ ($data['general']['timezone'] ?? '') === 'America/New_York' ? 'selected' : '' }}>America/New York (EST/EDT)</option>
                                <option value="Europe/London" {{ ($data['general']['timezone'] ?? '') === 'Europe/London' ? 'selected' : '' }}>Europe/London (GMT/BST)</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label">VIP Support Spend Threshold ($)</label>
                            <input type="number" name="vip_support_threshold" value="{{ $data['general']['vip_support_threshold'] ?? '50' }}" min="0" step="1" class="form-control">
                            <span class="form-hint">Spending needed to unlock vendor priority support.</span>
                        </div>
                    </div>
                </div>
            </div>
        </form>

        {{-- ── 2. MARKETPLACE & COMMISSION PANEL ── --}}
        @elseif($tab === 'commission')
        <form method="POST" action="{{ route('admin.settings.update', 'commission') }}">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-percent text-success"></i> Marketplace & Commission Controls</span>
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-save"></i> Save Commission</button>
                </div>

                {{-- Platform Base Take Rate --}}
                <div class="settings-section">
                    <div class="settings-section-title">Standard Marketplace Take Rate</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Default Commission Rate (%)</label>
                            <div style="position:relative;">
                                <input type="number" name="default_commission" id="defaultCommissionInput"
                                       value="{{ $data['commission']['default_commission'] ?? '10' }}"
                                       min="0" max="100" step="0.1" class="form-control fw-bold" style="padding-right:40px;">
                                <span style="position:absolute;right:14px;top:50%;transform:translateY(-50%);font-weight:700;color:var(--ad-text-muted);">%</span>
                            </div>
                            <span class="form-hint">Default percentage deducted on order completion unless an individual seller has a custom override.</span>
                        </div>
                    </div>
                </div>

                {{-- Commission Cap Protection --}}
                <div class="settings-section">
                    <div class="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                        <div class="settings-section-title mb-0"><i class="fas fa-shield-halved text-indigo me-1"></i> Maximum Commission Cap Protection</div>
                        <span class="neo-badge {{ ($data['commission']['commission_cap_enabled'] ?? '1') == '1' ? 'emerald' : 'amber' }}" id="capStatusBadge">
                            <i class="fas {{ ($data['commission']['commission_cap_enabled'] ?? '1') == '1' ? 'fa-circle-check' : 'fa-circle-pause' }} me-1"></i>
                            {{ ($data['commission']['commission_cap_enabled'] ?? '1') == '1' ? 'Active' : 'Disabled' }}
                        </span>
                    </div>

                    <div class="p-3 mb-3 rounded-3" style="background: rgba(99, 102, 241, 0.05); border: 1px solid rgba(99, 102, 241, 0.15);">
                        <div class="form-check form-switch m-0 d-flex align-items-center justify-content-between">
                            <div>
                                <label class="form-check-label fw-bold" for="capEnabledSwitch" style="font-size:13px; color:var(--ad-text); cursor:pointer;">
                                    Enable Maximum Commission Cap Ceiling
                                </label>
                                <div style="font-size:11.5px; color:var(--ad-text-muted);">
                                    Platform fee will never exceed this configured dollar ceiling, even on high-value transactions.
                                </div>
                            </div>
                            <input class="form-check-input ms-3" type="checkbox" name="commission_cap_enabled" id="capEnabledSwitch" value="1"
                                   {{ ($data['commission']['commission_cap_enabled'] ?? '1') == '1' ? 'checked' : '' }} style="cursor:pointer; width:44px; height:24px;">
                        </div>
                    </div>

                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Max Commission Cap Ceiling ($)</label>
                            <div style="position:relative;">
                                <span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);font-weight:700;color:var(--ad-text-muted);">$</span>
                                <input type="number" name="commission_cap" id="commissionCapInput"
                                       value="{{ $data['commission']['commission_cap'] ?? '50' }}"
                                       min="0" step="0.01" class="form-control fw-bold" style="padding-left:32px;" placeholder="e.g. 50.00">
                            </div>
                            <span class="form-hint">Leave blank or set to 0 to disable capping.</span>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Cap Application Mode</label>
                            <select name="commission_cap_mode" id="capModeSelect" class="form-select fw-bold">
                                <option value="per_item" {{ ($data['commission']['commission_cap_mode'] ?? 'per_item') === 'per_item' ? 'selected' : '' }}>Per Product Item (Recommended)</option>
                                <option value="per_order" {{ ($data['commission']['commission_cap_mode'] ?? 'per_item') === 'per_order' ? 'selected' : '' }}>Per Entire Checkout Order</option>
                            </select>
                            <span class="form-hint" id="capModeHint">Each digital item in the cart is independently capped.</span>
                        </div>
                    </div>
                </div>

                {{-- Withdrawal Controls --}}
                <div class="settings-section">
                    <div class="settings-section-title">Vendor Payout & Withdrawal Policies</div>
                    <div class="row g-3">
                        <div class="col-md-4">
                            <label class="form-label">Minimum Payout Request ($)</label>
                            <div style="position:relative;">
                                <span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);font-weight:700;color:var(--ad-text-muted);">$</span>
                                <input type="number" name="min_withdrawal" value="{{ $data['commission']['min_withdrawal'] ?? '10' }}" min="1" step="0.01" class="form-control" style="padding-left:32px;">
                            </div>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label">Auto-Approval Threshold ($)</label>
                            <div style="position:relative;">
                                <span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);font-weight:700;color:var(--ad-text-muted);">$</span>
                                <input type="number" name="auto_approve_threshold" value="{{ $data['commission']['auto_approve_threshold'] ?? '' }}" min="0" step="0.01" class="form-control" style="padding-left:32px;" placeholder="Disabled">
                            </div>
                            <span class="form-hint">Withdrawals below this amount auto-approve.</span>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label">Withdrawal Cycle</label>
                            <select name="withdrawal_cycle" class="form-select">
                                <option value="instant" {{ ($data['commission']['withdrawal_cycle'] ?? 'instant') === 'instant' ? 'selected' : '' }}>Instant On-Demand</option>
                                <option value="weekly" {{ ($data['commission']['withdrawal_cycle'] ?? '') === 'weekly' ? 'selected' : '' }}>Weekly Batch</option>
                                <option value="monthly" {{ ($data['commission']['withdrawal_cycle'] ?? '') === 'monthly' ? 'selected' : '' }}>Monthly Settlement</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {{-- Live Simulation Bento --}}
            <div class="bento-box">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-calculator text-emerald-400"></i> Interactive Commission Calculator</span>
                </div>
                <div class="row g-3 align-items-center">
                    <div class="col-md-4">
                        <label class="form-label">Test Sale Value ($)</label>
                        <input type="number" id="simSaleAmount" class="form-control fw-bold" value="1000" min="10" step="10">
                    </div>
                    <div class="col-md-8">
                        <div class="p-3 rounded-3" style="background: var(--ad-input-bg); border: 1px solid var(--ad-border);">
                            <div class="d-flex justify-content-between mb-1" style="font-size: 12.5px;">
                                <span class="text-muted">Uncapped Base Fee (<span id="simRateLabel">10</span>%):</span>
                                <span class="fw-bold" id="simUncappedFee">$100.00</span>
                            </div>
                            <div class="d-flex justify-content-between mb-1" style="font-size: 12.5px;">
                                <span class="text-muted">Cap Status:</span>
                                <span class="fw-bold" id="simCapStatus">Max $50.00</span>
                            </div>
                            <hr class="my-2" style="border-color: var(--ad-border);">
                            <div class="d-flex justify-content-between">
                                <span class="fw-bold text-indigo">Platform Commission Taken: <span id="simFinalFee">$50.00</span></span>
                                <span class="fw-bold text-success">Vendor Net Payout: <span id="simVendorEarnings">$950.00</span></span>
                            </div>
                        </div>
                        <div class="mt-2 p-2 rounded text-center small fw-bold" id="simSavingsCallout" style="background: rgba(16,185,129,0.1); color: #10B981;">
                            🎉 Cap saved vendor $50.00 on this transaction!
                        </div>
                    </div>
                </div>
            </div>
        </form>

        {{-- ── 3. PAYMENT GATEWAYS PANEL ── --}}
        @elseif($tab === 'payment')
        <form method="POST" action="{{ route('admin.settings.update', 'payment') }}">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-credit-card text-indigo"></i> Payment Gateways & Processing Drivers</span>
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-save"></i> Save Payment</button>
                </div>

                {{-- Runtime Active Driver --}}
                <div class="settings-section">
                    <div class="settings-section-title">Runtime Default Driver</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Active Default Checkout Gateway</label>
                            @php $currentDriver = $data['payment']['payment_gateway_driver'] ?? env('PAYMENT_GATEWAY_DRIVER', 'stripe'); @endphp
                            <select name="payment_gateway_driver" class="form-select fw-bold">
                                <option value="stripe" {{ $currentDriver === 'stripe' ? 'selected' : '' }}>Stripe (Credit / Debit Cards, Apple Pay, Google Pay)</option>
                                <option value="sslcommerz" {{ $currentDriver === 'sslcommerz' ? 'selected' : '' }}>SSLCommerz (bKash, Nagad, Cards - Bangladesh)</option>
                                <option value="sandbox" {{ in_array($currentDriver, ['sandbox', 'mock']) ? 'selected' : '' }}>Mock / Sandbox Driver (Local Demo Simulator)</option>
                            </select>
                            <span class="form-hint">Determines which payment processor handles live customer checkout.</span>
                        </div>
                    </div>
                </div>

                {{-- SSLCommerz --}}
                <div class="settings-section">
                    <div class="d-flex align-items-center justify-content-between mb-3">
                        <div class="settings-section-title mb-0">SSLCommerz (Bangladesh Gateway)</div>
                        <div class="d-flex gap-2 align-items-center">
                            <button type="button" class="test-btn" onclick="testGateway('sslcommerz')" id="sslTestBtn">
                                <i class="fas fa-plug"></i> Test Connection
                            </button>
                            <span id="sslTestResult" class="small fw-bold"></span>
                        </div>
                    </div>

                    <div class="row g-3 mb-3">
                        <div class="col-md-6">
                            <label class="form-label">Store ID</label>
                            <input type="text" name="sslcommerz_store_id" value="{{ $data['payment']['sslcommerz_store_id'] ?? '' }}" class="form-control font-monospace" placeholder="testbox123">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Store Password</label>
                            <input type="password" name="sslcommerz_store_pass" value="{{ $data['payment']['sslcommerz_store_pass'] ?? '' }}" class="form-control font-monospace">
                        </div>
                    </div>

                    <div class="d-flex gap-4 p-3 rounded-3" style="background: var(--ad-input-bg); border: 1px solid var(--ad-border);">
                        <div class="form-check form-switch m-0">
                            <input class="form-check-input" type="checkbox" name="sslcommerz_sandbox" id="sslSandbox" value="1" {{ ($data['payment']['sslcommerz_sandbox'] ?? '1') == '1' ? 'checked' : '' }}>
                            <label class="form-check-label ms-2 small fw-bold" for="sslSandbox">Sandbox Mode</label>
                        </div>
                        <div class="form-check form-switch m-0">
                            <input class="form-check-input" type="checkbox" name="sslcommerz_active" id="sslActive" value="1" {{ ($data['payment']['sslcommerz_active'] ?? '1') == '1' ? 'checked' : '' }}>
                            <label class="form-check-label ms-2 small fw-bold" for="sslActive">Enable Gateway</label>
                        </div>
                    </div>
                </div>

                {{-- Stripe --}}
                <div class="settings-section">
                    <div class="settings-section-title">Stripe (Global Standard)</div>
                    <div class="row g-3 mb-3">
                        <div class="col-md-6">
                            <label class="form-label">Stripe Publishable Key</label>
                            <input type="text" name="stripe_public_key" value="{{ $data['payment']['stripe_public_key'] ?? '' }}" class="form-control font-monospace" placeholder="pk_live_...">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Stripe Secret Key</label>
                            <input type="password" name="stripe_secret_key" value="{{ $data['payment']['stripe_secret_key'] ?? '' }}" class="form-control font-monospace" placeholder="sk_live_...">
                        </div>
                        <div class="col-12">
                            <label class="form-label">Stripe Webhook Secret</label>
                            <input type="password" name="stripe_webhook_secret" value="{{ $data['payment']['stripe_webhook_secret'] ?? '' }}" class="form-control font-monospace" placeholder="whsec_...">
                        </div>
                    </div>
                    <div class="p-3 rounded-3" style="background: var(--ad-input-bg); border: 1px solid var(--ad-border);">
                        <div class="form-check form-switch m-0">
                            <input class="form-check-input" type="checkbox" name="stripe_active" id="stripeActive" value="1" {{ ($data['payment']['stripe_active'] ?? '0') == '1' ? 'checked' : '' }}>
                            <label class="form-check-label ms-2 small fw-bold" for="stripeActive">Enable Stripe</label>
                        </div>
                    </div>
                </div>
            </div>
        </form>

        {{-- ── 4. EMAIL & SMTP PANEL ── --}}
        @elseif($tab === 'smtp')
        <form method="POST" action="{{ route('admin.settings.update', 'smtp') }}">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-envelope text-primary"></i> Email & SMTP Delivery Configuration</span>
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-save"></i> Save SMTP</button>
                </div>

                <div class="settings-section">
                    <div class="d-flex align-items-center justify-content-between mb-3">
                        <div class="settings-section-title mb-0">Mail Transport Credentials</div>
                        <div class="d-flex gap-2 align-items-center">
                            <button type="button" class="test-btn" onclick="testSmtp()" id="smtpTestBtn">
                                <i class="fas fa-paper-plane"></i> Send Test Email
                            </button>
                            <span id="smtpTestResult" class="small fw-bold"></span>
                        </div>
                    </div>

                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Mail Protocol / Driver</label>
                            <select name="mail_driver" class="form-select">
                                @foreach(['smtp'=>'SMTP Server','sendgrid'=>'SendGrid API','mailgun'=>'Mailgun API','log'=>'Local Log (Development)'] as $k=>$v)
                                <option value="{{ $k }}" {{ ($data['smtp']['mail_driver'] ?? 'smtp') === $k ? 'selected' : '' }}>{{ $v }}</option>
                                @endforeach
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Sender Email Address</label>
                            <input type="email" name="mail_from" value="{{ $data['smtp']['mail_from'] ?? 'no-reply@xsite.com' }}" class="form-control" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">SMTP Hostname</label>
                            <input type="text" name="smtp_host" value="{{ $data['smtp']['smtp_host'] ?? '' }}" class="form-control font-monospace" placeholder="smtp.mailgun.org">
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Port</label>
                            <input type="number" name="smtp_port" value="{{ $data['smtp']['smtp_port'] ?? '587' }}" class="form-control">
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Encryption</label>
                            <select name="smtp_encryption" class="form-select">
                                <option value="tls" {{ ($data['smtp']['smtp_encryption'] ?? 'tls') === 'tls' ? 'selected' : '' }}>TLS</option>
                                <option value="ssl" {{ ($data['smtp']['smtp_encryption'] ?? '') === 'ssl' ? 'selected' : '' }}>SSL</option>
                                <option value="none" {{ ($data['smtp']['smtp_encryption'] ?? '') === 'none' ? 'selected' : '' }}>None</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">SMTP Username</label>
                            <input type="text" name="smtp_username" value="{{ $data['smtp']['smtp_username'] ?? '' }}" class="form-control font-monospace">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">SMTP Password</label>
                            <input type="password" name="smtp_password" value="{{ $data['smtp']['smtp_password'] ?? '' }}" class="form-control font-monospace">
                        </div>
                    </div>
                </div>
            </div>
        </form>

        {{-- ── 5. STORAGE & BACKUPS PANEL ── --}}
        @elseif($tab === 'storage')
        <form method="POST" action="{{ route('admin.settings.update', 'storage') }}">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-database text-cyan"></i> Storage & Backup Controls</span>
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-save"></i> Save Storage</button>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Digital Asset Storage Disks</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Default Storage Disk</label>
                            <select name="default_disk" class="form-select">
                                <option value="local" {{ ($data['storage']['default_disk'] ?? 'local') === 'local' ? 'selected' : '' }}>Local Private (Secure Signed Downloads)</option>
                                <option value="public" {{ ($data['storage']['default_disk'] ?? '') === 'public' ? 'selected' : '' }}>Public Web (Images & Thumbnails)</option>
                                <option value="s3" {{ ($data['storage']['default_disk'] ?? '') === 's3' ? 'selected' : '' }}>Amazon S3 / DigitalOcean Spaces</option>
                            </select>
                            <span class="form-hint">Digital fulfillment files are strictly served via signed temporary URLs.</span>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Max Product File Upload Limit (MB)</label>
                            <input type="number" name="max_upload_size" value="{{ $data['storage']['max_upload_size'] ?? '100' }}" min="5" max="1024" class="form-control">
                            <span class="form-hint">Maximum file size vendors can upload per digital product item.</span>
                        </div>
                        <div class="col-12">
                            <label class="form-label">Allowed Digital File Extensions</label>
                            <input type="text" name="allowed_extensions" value="{{ $data['storage']['allowed_extensions'] ?? 'zip, pdf, txt, key, json, apk' }}" class="form-control font-monospace">
                            <span class="form-hint">Comma-separated file extensions permitted for vendor product attachments.</span>
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Automated Backup Retention</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Database Backup Frequency</label>
                            <select name="backup_frequency" class="form-select">
                                <option value="daily" {{ ($data['storage']['backup_frequency'] ?? 'daily') === 'daily' ? 'selected' : '' }}>Daily Snapshot (Automated Cron)</option>
                                <option value="weekly" {{ ($data['storage']['backup_frequency'] ?? '') === 'weekly' ? 'selected' : '' }}>Weekly Archive</option>
                                <option value="manual" {{ ($data['storage']['backup_frequency'] ?? '') === 'manual' ? 'selected' : '' }}>Manual Only</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Backup Retention Period (Days)</label>
                            <input type="number" name="backup_retention_days" value="{{ $data['storage']['backup_retention_days'] ?? '30' }}" min="1" max="365" class="form-control">
                            <span class="form-hint">Older database dumps beyond this window will be purged automatically.</span>
                        </div>
                    </div>
                </div>
            </div>
        </form>

        {{-- ── 6. SECURITY & 2FA PANEL ── --}}
        @elseif($tab === 'security')
        <form method="POST" action="{{ route('admin.settings.update', 'security') }}">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-shield-halved text-danger"></i> Platform Security & Access Governance</span>
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-save"></i> Save Security</button>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Admin Route Obfuscation</div>
                    <label class="form-label">Admin Sign-in Path Slug</label>
                    <div class="d-flex align-items-center">
                        <span class="p-2 px-3 rounded-start border border-end-0 text-muted" style="background: var(--ad-input-bg); font-size: 13px;">{{ url('/') }}/</span>
                        <input type="text" name="admin_login_slug" value="{{ $data['security']['admin_login_slug'] ?? 'admin/login' }}" class="form-control rounded-0 rounded-end font-monospace" style="border-left:none;">
                    </div>
                    <span class="form-hint mt-1">Configure custom path to obfuscate the default administrator login URL.</span>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Lockout & Rate Limiting Rules</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Max Failed Login Attempts</label>
                            <input type="number" name="max_login_attempts" value="{{ $data['security']['max_login_attempts'] ?? '5' }}" min="3" max="20" class="form-control">
                            <span class="form-hint">Accounts lock out temporarily after consecutive failures.</span>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Lockout Duration (Minutes)</label>
                            <input type="number" name="lockout_minutes" value="{{ $data['security']['lockout_minutes'] ?? '15' }}" min="1" max="1440" class="form-control">
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Session & Token Expiry</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Session Idle Lifetime (Minutes)</label>
                            <input type="number" name="session_lifetime" value="{{ $data['security']['session_lifetime'] ?? '120' }}" min="15" max="10080" class="form-control">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Customer Magic Link Expiry (Minutes)</label>
                            <input type="number" name="magic_link_ttl" value="{{ $data['security']['magic_link_ttl'] ?? '15' }}" min="5" max="60" class="form-control">
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Two-Factor Authentication (2FA) & IP Whitelist</div>
                    <div class="toggle-row">
                        <div>
                            <div class="toggle-label">Enforce 2FA for Staff & Administrators</div>
                            <div class="small text-muted">Requires TOTP authenticator app verification upon login.</div>
                        </div>
                        <div class="form-check form-switch m-0">
                            <input class="form-check-input" type="checkbox" name="enforce_2fa" id="enforce_2fa" value="1" {{ ($data['security']['enforce_2fa'] ?? '0') == '1' ? 'checked' : '' }}>
                        </div>
                    </div>

                    <div class="mt-3">
                        <label class="form-label">Administrator IP Whitelist (Optional)</label>
                        <input type="text" name="admin_ip_whitelist" value="{{ $data['security']['admin_ip_whitelist'] ?? '' }}" class="form-control font-monospace" placeholder="e.g. 192.168.1.1, 203.0.113.10">
                        <span class="form-hint">Leave blank to permit administrative access from any network location.</span>
                    </div>
                </div>
            </div>
        </form>

        {{-- ── 7. KYC REQUIREMENTS PANEL ── --}}
        @elseif($tab === 'kyc')
        <form method="POST" action="{{ route('admin.settings.update', 'kyc') }}">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-id-card text-warning"></i> Vendor KYC & Verification Policies</span>
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-save"></i> Save KYC</button>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Mandatory Enforcement Rules</div>
                    <div class="toggle-row">
                        <div>
                            <div class="toggle-label">Require Approved KYC to Publish Products</div>
                            <div class="small text-muted">Vendors cannot activate listings or accept sales until identity is verified.</div>
                        </div>
                        <div class="form-check form-switch m-0">
                            <input class="form-check-input" type="checkbox" name="kyc_required_for_products" value="1" {{ ($data['kyc']['kyc_required_for_products'] ?? '1') == '1' ? 'checked' : '' }}>
                        </div>
                    </div>
                    <div class="toggle-row">
                        <div>
                            <div class="toggle-label">Require Approved KYC for Wallet Payouts</div>
                            <div class="small text-muted">Prevent withdrawal requests from being filed without approved government documentation.</div>
                        </div>
                        <div class="form-check form-switch m-0">
                            <input class="form-check-input" type="checkbox" name="kyc_required_for_withdrawals" value="1" {{ ($data['kyc']['kyc_required_for_withdrawals'] ?? '1') == '1' ? 'checked' : '' }}>
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Required Documents & Verification SLA</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Review Target SLA (Hours)</label>
                            <input type="number" name="kyc_review_sla_hours" value="{{ $data['kyc']['kyc_review_sla_hours'] ?? '24' }}" min="1" max="168" class="form-control">
                            <span class="form-hint">Displayed to merchants as the maximum promised review window.</span>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Maximum Rejection Re-attempts</label>
                            <input type="number" name="kyc_max_attempts" value="{{ $data['kyc']['kyc_max_attempts'] ?? '3' }}" min="1" max="10" class="form-control">
                            <span class="form-hint">Maximum times a seller can resubmit before manual escalation.</span>
                        </div>
                    </div>
                </div>
            </div>
        </form>

        {{-- ── 8. NOTIFICATIONS & WEBHOOKS PANEL ── --}}
        @elseif($tab === 'notifications')
        <form method="POST" action="{{ route('admin.settings.update', 'notifications') }}">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-bell text-indigo"></i> Notifications, Events & Webhooks</span>
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-save"></i> Save Notifications</button>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Automated Event Triggers</div>
                    @php
                        $events = [
                            'notify_order_placed'      => 'New Customer Order Placed',
                            'notify_payment_confirmed' => 'Payment Confirmed / Instant Settlement',
                            'notify_delivery_sent'     => 'Digital Delivery Engine Dispatched',
                            'notify_refund_approved'   => 'Customer Refund Processed',
                            'notify_kyc_approved'      => 'Merchant KYC Verification Approved',
                            'notify_withdrawal_paid'   => 'Vendor Withdrawal Dispatched',
                            'notify_ticket_reply'      => 'Support Ticket Interaction Reply',
                        ];
                    @endphp
                    @foreach($events as $k => $label)
                    <div class="toggle-row">
                        <div class="toggle-label">{{ $label }}</div>
                        <div class="form-check form-switch m-0">
                            <input class="form-check-input" type="checkbox" name="{{ $k }}" value="1" {{ ($data['notifications'][$k] ?? '1') == '1' ? 'checked' : '' }}>
                        </div>
                    </div>
                    @endforeach
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">External Administrator Webhooks</div>
                    <div class="row g-3">
                        <div class="col-12">
                            <label class="form-label">Discord Notification Webhook URL</label>
                            <input type="url" name="discord_webhook_url" value="{{ $data['notifications']['discord_webhook_url'] ?? '' }}" class="form-control font-monospace" placeholder="https://discord.com/api/webhooks/...">
                            <span class="form-hint">Instant channel alerts for high-value sales and pending approvals.</span>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Telegram Bot Token (Optional)</label>
                            <input type="text" name="telegram_bot_token" value="{{ $data['notifications']['telegram_bot_token'] ?? '' }}" class="form-control font-monospace">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Telegram Chat ID</label>
                            <input type="text" name="telegram_chat_id" value="{{ $data['notifications']['telegram_chat_id'] ?? '' }}" class="form-control font-monospace">
                        </div>
                    </div>
                </div>
            </div>
        </form>

        {{-- ── 9. MAINTENANCE MODE PANEL ── --}}
        @elseif($tab === 'maintenance')
        <form method="POST" action="{{ route('admin.settings.update', 'maintenance') }}">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-screwdriver-wrench text-danger"></i> Storefront Maintenance Mode</span>
                    <button type="submit" class="neo-btn-danger"><i class="fas fa-tools"></i> Save Maintenance</button>
                </div>

                <div class="p-4 mb-4 rounded-3" style="background: var(--ad-input-bg); border: 1px solid var(--ad-border);">
                    <div class="form-check form-switch m-0 d-flex align-items-center justify-content-between">
                        <div>
                            <label class="form-check-label fw-bold" for="mToggle" style="font-size:14px; color:var(--ad-text); cursor:pointer;">
                                Enable Marketplace Maintenance Mode
                            </label>
                            <div class="text-muted" style="font-size:12px;">
                                When enabled, customer access to the storefront is blocked with a maintenance notice. Staff bypass via cookie or IP.
                            </div>
                        </div>
                        <input class="form-check-input ms-3" type="checkbox" name="maintenance_mode" id="mToggle" value="1" {{ ($data['maintenance']['maintenance_mode'] ?? '0') == '1' ? 'checked' : '' }} style="width:48px;height:26px;cursor:pointer;">
                    </div>
                </div>

                <div class="row g-3">
                    <div class="col-12">
                        <label class="form-label">Maintenance Notice HTML Message</label>
                        <textarea name="maintenance_message" class="form-control font-monospace" rows="4" placeholder="&lt;h2&gt;Under Scheduled Maintenance&lt;/h2&gt;&lt;p&gt;We will return shortly.&lt;/p&gt;">{{ $data['maintenance']['maintenance_message'] ?? '' }}</textarea>
                    </div>
                    <div class="col-12">
                        <label class="form-label">Whitelisted IPs (Comma-separated)</label>
                        <input type="text" name="maintenance_allowed_ips" value="{{ $data['maintenance']['maintenance_allowed_ips'] ?? '' }}" class="form-control font-monospace" placeholder="127.0.0.1, 203.0.113.5">
                        <span class="form-hint">These IP addresses can view and interact with the storefront normally.</span>
                    </div>
                </div>
            </div>
        </form>

        {{-- ── 10. SEO & META PANEL ── --}}
        @elseif($tab === 'seo')
        <form method="POST" action="{{ route('admin.settings.update', 'seo') }}">
            @csrf
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-magnifying-glass text-emerald-400"></i> Global SEO, Meta Tags & Analytics</span>
                    <button type="submit" class="neo-btn-primary"><i class="fas fa-save"></i> Save SEO</button>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Search Engine Metadata</div>
                    <div class="row g-3">
                        <div class="col-12">
                            <label class="form-label">Default Meta Title</label>
                            <input type="text" name="meta_title" value="{{ $data['seo']['meta_title'] ?? 'XSITE | Premium Digital Marketplace' }}" class="form-control">
                        </div>
                        <div class="col-12">
                            <label class="form-label">Global Meta Description</label>
                            <textarea name="meta_description" class="form-control" rows="3">{{ $data['seo']['meta_description'] ?? 'Discover verified software licenses, digital assets, accounts, and subscriptions on XSITE with instant signed delivery.' }}</textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label">OpenGraph Social Preview Image URL</label>
                            <input type="url" name="og_image" value="{{ $data['seo']['og_image'] ?? '' }}" class="form-control" placeholder="https://xhihab.com/assets/images/og-banner.jpg">
                            <span class="form-hint">Shared thumbnail image on Twitter/X, Discord, and WhatsApp links (1200x630px recommended).</span>
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Analytics & Verification Codes</div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Google Analytics 4 (G-Tag ID)</label>
                            <input type="text" name="google_analytics_id" value="{{ $data['seo']['google_analytics_id'] ?? '' }}" class="form-control font-monospace" placeholder="G-XXXXXXXXXX">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Meta / Facebook Pixel ID</label>
                            <input type="text" name="facebook_pixel_id" value="{{ $data['seo']['facebook_pixel_id'] ?? '' }}" class="form-control font-monospace" placeholder="1234567890">
                        </div>
                    </div>
                </div>
            </div>
        </form>

        @endif

    </div>
</div>

@push('scripts')
<script>
function testGateway(gateway) {
    const btn    = document.getElementById('sslTestBtn');
    const result = document.getElementById('sslTestResult');
    if (!btn || !result) return;

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Testing...';
    result.textContent = '';

    fetch('{{ route("admin.settings.test-gateway") }}', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]').content
        },
        body: 'gateway=' + gateway
    })
    .then(r => r.json())
    .then(data => {
        result.textContent = data.message;
        result.style.color = data.success ? '#10B981' : '#EF4444';
    })
    .catch(() => { result.textContent = 'Request failed'; result.style.color = '#EF4444'; })
    .finally(() => { btn.disabled = false; btn.innerHTML = '<i class="fas fa-plug"></i> Test Connection'; });
}

function testSmtp() {
    const btn    = document.getElementById('smtpTestBtn');
    const result = document.getElementById('smtpTestResult');
    if (!btn || !result) return;

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    fetch('{{ route("admin.settings.test-smtp") }}', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]').content
        },
        body: ''
    })
    .then(r => r.json())
    .then(data => {
        result.textContent = data.message;
        result.style.color = data.success ? '#10B981' : '#EF4444';
    })
    .catch(() => { result.textContent = 'Request failed'; result.style.color = '#EF4444'; })
    .finally(() => { btn.disabled = false; btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Test Email'; });
}

// ─── Commission Cap & Live Simulator ───
document.addEventListener('DOMContentLoaded', function() {
    const defaultCommInput = document.getElementById('defaultCommissionInput');
    const capEnabledSwitch = document.getElementById('capEnabledSwitch');
    const capInput         = document.getElementById('commissionCapInput');
    const capModeSelect    = document.getElementById('capModeSelect');
    const capStatusBadge   = document.getElementById('capStatusBadge');
    const capModeHint      = document.getElementById('capModeHint');
    const simSaleAmount    = document.getElementById('simSaleAmount');

    if (!defaultCommInput || !simSaleAmount) return;

    function updateSimulation() {
        const rate = parseFloat(defaultCommInput.value) || 0;
        const isCapEnabled = capEnabledSwitch ? capEnabledSwitch.checked : false;
        const capAmount = parseFloat(capInput ? capInput.value : 0) || 0;
        const mode = capModeSelect ? capModeSelect.value : 'per_item';
        const sale = parseFloat(simSaleAmount.value) || 0;

        if (capStatusBadge) {
            if (isCapEnabled && capAmount > 0) {
                capStatusBadge.className = 'neo-badge emerald';
                capStatusBadge.innerHTML = '<i class="fas fa-circle-check me-1"></i> Active ($' + capAmount.toFixed(2) + ')';
            } else if (isCapEnabled) {
                capStatusBadge.className = 'neo-badge amber';
                capStatusBadge.innerHTML = '<i class="fas fa-circle-pause me-1"></i> Enabled (No Amount Set)';
            } else {
                capStatusBadge.className = 'neo-badge red';
                capStatusBadge.innerHTML = '<i class="fas fa-circle-xmark me-1"></i> Disabled';
            }
        }

        if (capModeHint) {
            capModeHint.textContent = mode === 'per_order'
                ? 'Total combined order fee capped across the entire cart order.'
                : 'Each digital item in the cart is independently capped (ideal for multi-vendor carts).';
        }

        const uncappedFee = sale * (rate / 100);
        let finalFee = uncappedFee;
        let isCapped = false;

        if (isCapEnabled && capAmount > 0 && uncappedFee > capAmount) {
            finalFee = capAmount;
            isCapped = true;
        }

        const vendorNet = Math.max(0, sale - finalFee);
        const savings = Math.max(0, uncappedFee - finalFee);

        const rateLabel = document.getElementById('simRateLabel');
        const uncappedEl = document.getElementById('simUncappedFee');
        const capStatusEl = document.getElementById('simCapStatus');
        const finalFeeEl = document.getElementById('simFinalFee');
        const vendorNetEl = document.getElementById('simVendorEarnings');
        const savingsCallout = document.getElementById('simSavingsCallout');

        if (rateLabel) rateLabel.textContent = rate;
        if (uncappedEl) uncappedEl.textContent = '$' + uncappedFee.toFixed(2);
        if (capStatusEl) {
            if (!isCapEnabled) {
                capStatusEl.textContent = 'Disabled';
                capStatusEl.className = 'fw-bold text-muted';
            } else if (capAmount <= 0) {
                capStatusEl.textContent = 'No Cap Set';
                capStatusEl.className = 'fw-bold text-muted';
            } else {
                capStatusEl.textContent = 'Max $' + capAmount.toFixed(2) + ' (' + (mode === 'per_order' ? 'Per-Order' : 'Per-Item') + ')';
                capStatusEl.className = 'fw-bold text-indigo';
            }
        }

        if (finalFeeEl) finalFeeEl.textContent = '$' + finalFee.toFixed(2);
        if (vendorNetEl) vendorNetEl.textContent = '$' + vendorNet.toFixed(2);

        if (savingsCallout) {
            if (isCapped && savings > 0) {
                savingsCallout.style.display = 'block';
                savingsCallout.innerHTML = '🎉 Cap saved the vendor <strong>$' + savings.toFixed(2) + '</strong> (' + Math.round((savings / uncappedFee) * 100) + '% discount)!';
            } else {
                savingsCallout.style.display = 'none';
            }
        }
    }

    [defaultCommInput, capInput, simSaleAmount].forEach(el => {
        if (el) el.addEventListener('input', updateSimulation);
    });
    if (capEnabledSwitch) capEnabledSwitch.addEventListener('change', updateSimulation);
    if (capModeSelect) capModeSelect.addEventListener('change', updateSimulation);

    updateSimulation();
});
</script>
@endpush

@endsection
