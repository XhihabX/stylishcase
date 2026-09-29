@extends('layouts.main')

@section('content')
@push('styles')
    <style>
        .checkout-page-padding {
            padding: 32px 0 80px;
            background: 
                radial-gradient(1200px circle at 15% 10%, rgba(99, 102, 241, 0.08) 0%, transparent 60%),
                radial-gradient(1000px circle at 85% 85%, rgba(16, 185, 129, 0.06) 0%, transparent 50%),
                radial-gradient(800px circle at 50% 30%, rgba(238, 242, 255, 0.65) 0%, transparent 80%),
                #F8FAFC;
            min-height: calc(100vh - 140px);
            position: relative;
        }
        .checkout-page-padding::before {
            content: "";
            position: absolute;
            top: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 100%;
            max-width: 1200px;
            height: 480px;
            background: radial-gradient(ellipse at top, rgba(99, 102, 241, 0.12) 0%, transparent 70%);
            pointer-events: none;
            z-index: 0;
        }
        
        /* Main Container */
        .checkout-container { max-width: 1100px; margin: 0 auto; position: relative; z-index: 1; }

        /* Live Marketplace Confidence Pulse Bar */
        .checkout-pulse-strip {
            background: rgba(255, 255, 255, 0.92);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid rgba(226, 232, 240, 0.9);
            border-radius: 16px;
            padding: 11px 20px;
            margin-bottom: 22px;
            box-shadow: 0 4px 20px rgba(15, 23, 42, 0.03);
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
            transition: all 0.2s ease;
        }
        .checkout-pulse-strip:hover {
            border-color: #CBD5E1;
            box-shadow: 0 6px 24px rgba(15, 23, 42, 0.05);
        }
        .live-pulse-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #10B981;
            display: inline-block;
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
            animation: livePulse 2s infinite;
        }
        @keyframes livePulse {
            0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
            70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
            100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }

        /* 3-Stage Step Journey Breadcrumb */
        .checkout-journey-bar {
            background: #F8FAFC;
            border: 1px solid #EEF2FF;
            border-radius: 14px;
            padding: 12px 18px;
            margin-bottom: 26px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: relative;
        }
        .journey-step-item {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 12px;
            font-weight: 700;
            color: #64748B;
            position: relative;
            z-index: 2;
        }
        .journey-step-item.active {
            color: #4F46E5;
        }
        .journey-step-bubble {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            background: #E2E8F0;
            color: #475569;
            font-size: 10.5px;
            font-weight: 800;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
        }
        .journey-step-item.active .journey-step-bubble {
            background: #4F46E5;
            color: #FFFFFF;
            box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.2);
        }
        .journey-step-divider {
            flex-grow: 1;
            height: 2px;
            background: #E2E8F0;
            margin: 0 10px;
        }
        .journey-step-divider.active {
            background: linear-gradient(90deg, #4F46E5, #CBD5E1);
        }

        /* Mobile Collapsible Summary Bar (Shopify Standard) */
        .mobile-summary-bar {
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 14px;
            padding: 14px 18px;
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            cursor: pointer;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
            transition: all 0.2s ease;
        }
        .mobile-summary-bar:hover {
            border-color: #CBD5E1;
            background: #FAFBFD;
        }
        .mobile-summary-drawer {
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 16px;
            padding: 20px;
            margin-bottom: 24px;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
        }
        
        /* Main Dual-Column Box */
        .checkout-box {
            background: #ffffff;
            border-radius: 28px;
            border: 1px solid rgba(226, 232, 240, 0.85);
            box-shadow: 
                0 25px 65px -15px rgba(15, 23, 42, 0.08),
                0 0 0 1px rgba(255, 255, 255, 0.9) inset,
                0 4px 12px rgba(0, 0, 0, 0.02);
            overflow: hidden;
            display: flex;
            flex-direction: column;
            position: relative;
        }
        
        @media (min-width: 992px) {
            .checkout-box { flex-direction: row; align-items: stretch; }
            .checkout-left { flex: 0 0 57%; max-width: 57%; padding: 42px 46px; }
            .checkout-right { 
                flex: 0 0 43%; 
                max-width: 43%; 
                padding: 42px 38px; 
                background: #FAFBFD; 
                border-left: 1px solid #F1F5F9; 
            }
            .checkout-right-sticky {
                position: sticky;
                top: 28px;
            }
        }
        @media (max-width: 991px) {
            .checkout-page-padding { padding: 16px 0 40px !important; }
            .checkout-box { border-radius: 20px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04); }
            .checkout-left { padding: 28px 20px; }
            .checkout-right { display: none; }
        }

        /* Express Mood Banner */
        .checkout-express-banner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 16px;
            border-radius: 12px;
            background: #EEF2FF;
            border: 1px solid #C7D2FE;
            margin-bottom: 26px;
        }
        .checkout-express-banner .express-title {
            font-size: 13px;
            font-weight: 700;
            color: #3730A3;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .checkout-express-banner .express-pill {
            font-size: 11px;
            font-weight: 700;
            background: #4F46E5;
            color: #FFFFFF;
            padding: 3px 10px;
            border-radius: 20px;
            letter-spacing: 0.2px;
        }

        /* Step Section Headers */
        .checkout-step-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 18px;
            margin-top: 32px;
        }
        .checkout-step-header:first-of-type { margin-top: 0; }
        .step-bubble {
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: linear-gradient(135deg, #4F46E5 0%, #6366F1 100%);
            color: #FFFFFF;
            font-size: 13px;
            font-weight: 800;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            box-shadow: 0 4px 10px rgba(79, 70, 229, 0.25);
        }
        .step-heading-text {
            font-size: 16px;
            font-weight: 700;
            color: #0F1B4C;
            letter-spacing: -0.3px;
            margin: 0;
        }
        
        /* Modern Minimalist Floating Inputs */
        .form-floating > .form-control,
        .form-floating > .form-select {
            border-radius: 12px;
            border: 1px solid #E2E8F0;
            height: 52px;
            background: #FFFFFF;
            font-weight: 500;
            font-size: 13.5px;
            color: #0F172A;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
            transition: all 0.2s ease;
        }
        .form-floating > .form-control:focus,
        .form-floating > .form-select:focus {
            border-color: #6366F1;
            background: #FFFFFF;
            box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.12);
        }
        .form-floating > label {
            color: #94A3B8;
            padding: 14px 16px;
            font-size: 12.5px;
            font-weight: 500;
        }
        .form-floating > .form-control:focus ~ label,
        .form-floating > .form-control:not(:placeholder-shown) ~ label,
        .form-floating > .form-select ~ label {
            color: #64748B;
            transform: scale(0.82) translateY(-0.6rem) translateX(0.15rem);
        }

        /* Product Setup Cards */
        .setup-card {
            border: 1px solid #E2E8F0;
            border-radius: 16px;
            background: #FFFFFF;
            transition: all 0.2s ease;
            overflow: hidden;
            margin-bottom: 16px;
        }
        .setup-card:hover {
            border-color: #CBD5E1;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.04);
        }
        .setup-card-header {
            background: #F8FAFC;
            padding: 12px 18px;
            border-bottom: 1px solid #EDF2F7;
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
        }
        .btn-quick-email {
            background: #EEF2FF;
            color: #4F46E5;
            border: 1px solid #C7D2FE;
            font-size: 11px;
            font-weight: 700;
            border-radius: 20px;
            padding: 5px 12px;
            transition: all 0.2s ease;
            box-shadow: 0 2px 5px rgba(79, 70, 229, 0.08);
        }
        .btn-quick-email:hover {
            background: #4F46E5;
            color: #FFFFFF;
            border-color: #4F46E5;
            transform: translateY(-1px);
        }

        /* Fun Deferral Banner Card */
        .deferral-playful-card {
            background: linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%);
            border: 1px solid #BBF7D0;
            border-radius: 16px;
            padding: 14px 18px;
            margin-bottom: 18px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
        }
        .deferral-playful-card .rocket-icon {
            width: 38px;
            height: 38px;
            border-radius: 12px;
            background: #16A34A;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            flex-shrink: 0;
            box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
        }

        /* Payment Box (Stripe Standard) */
        .payment-method-card {
            border: 1.5px solid #4F46E5;
            border-radius: 16px;
            background: #FFFFFF;
            margin-bottom: 22px;
            box-shadow: 0 4px 20px rgba(79, 70, 229, 0.07);
            overflow: hidden;
            transition: all 0.2s ease;
        }
        .payment-method-card:hover {
            box-shadow: 0 8px 26px rgba(79, 70, 229, 0.12);
        }
        .payment-method-header {
            background: #F8FAFC;
            border-bottom: 1px solid #EEF2FF;
            padding: 16px 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
        }
        .payment-radio-indicator {
            width: 18px;
            height: 18px;
            border-radius: 50%;
            border: 2px solid #4F46E5;
            background: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }
        .payment-radio-indicator::after {
            content: "";
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #4F46E5;
        }
        .payment-method-body {
            padding: 18px 20px;
            background: #FFFFFF;
        }
        .payment-trust-strip {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 14px;
            margin-bottom: 14px;
            padding-bottom: 14px;
            border-bottom: 1px solid #F1F5F9;
        }
        .payment-trust-item {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 11.5px;
            font-weight: 600;
            color: #475569;
        }
        .payment-redirect-note {
            font-size: 12px;
            line-height: 1.55;
            color: #64748B;
        }

        
        /* Living Radiant Pay Button with Light-Sweep Sheen */
        .btn-pay {
            background: linear-gradient(135deg, #4338CA 0%, #4F46E5 40%, #6366F1 75%, #4338CA 100%);
            background-size: 250% 100%;
            animation: payButtonPulse 5s ease infinite;
            color: white;
            border: none;
            padding: 18px 26px;
            border-radius: 16px;
            font-weight: 800;
            font-size: 16.5px;
            width: 100%;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            box-shadow: 0 12px 30px -4px rgba(79, 70, 229, 0.5), 0 4px 12px rgba(79, 70, 229, 0.25);
            cursor: pointer;
            position: relative;
            overflow: hidden;
        }
        .btn-pay::before {
            content: "";
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
            animation: payButtonSheen 4s infinite;
        }
        @keyframes payButtonPulse {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
        }
        @keyframes payButtonSheen {
            0% { left: -100%; }
            25% { left: 100%; }
            100% { left: 100%; }
        }
        .btn-pay:hover {
            transform: translateY(-2px);
            box-shadow: 0 16px 36px -4px rgba(79, 70, 229, 0.6), 0 6px 16px rgba(79, 70, 229, 0.3);
        }
        .btn-pay:active {
            transform: translateY(0);
        }
        .btn-pay-badge {
            background: rgba(255, 255, 255, 0.28);
            padding: 5px 14px;
            border-radius: 20px;
            font-size: 15.5px;
            font-weight: 800;
            letter-spacing: -0.2px;
            backdrop-filter: blur(4px);
        }

        /* Order Summary Elements - VIP Digital Keycard Pass */
        .summary-title {
            font-size: 17px;
            font-weight: 800;
            color: #0F1B4C;
            margin-bottom: 18px;
            letter-spacing: -0.4px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .summary-item-card {
            background: #FFFFFF;
            border: 1px solid #EDF2F7;
            border-radius: 16px;
            padding: 14px 16px;
            margin-bottom: 12px;
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
            position: relative;
        }
        .summary-item-card:hover {
            border-color: #C7D2FE;
            box-shadow: 0 8px 24px rgba(79, 70, 229, 0.08);
            transform: translateY(-1px);
        }
        .summary-item-row {
            display: flex;
            align-items: center;
            gap: 14px;
        }
        .item-img-box {
            position: relative;
            width: 58px;
            height: 58px;
            border: 1px solid #EDF2F7;
            border-radius: 14px;
            background: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            padding: 6px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
        }
        .product-pass-pill {
            font-size: 9.5px;
            font-weight: 700;
            background: #EEF2FF;
            color: #4F46E5;
            padding: 2px 8px;
            border-radius: 6px;
            border: 1px solid #C7D2FE;
            letter-spacing: 0.2px;
            display: inline-flex;
            align-items: center;
            gap: 4px;
        }

        /* Elite Verified Merchant Spotlight Card */
        .vendor-spotlight-card {
            background: #FFFFFF;
            border: 1px solid #EDF2F7;
            border-radius: 14px;
            padding: 12px 16px;
            margin-bottom: 16px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
            transition: all 0.2s ease;
        }
        .vendor-spotlight-card:hover {
            border-color: #CBD5E1;
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.04);
        }
        .btn-vendor-shop {
            background: #EEF2FF;
            color: #4F46E5;
            font-weight: 700;
            font-size: 11px;
            padding: 4px 12px;
            border-radius: 8px;
            border: 1px solid #C7D2FE;
            text-decoration: none;
            transition: all 0.2s ease;
        }
        .btn-vendor-shop:hover {
            background: #4F46E5;
            color: #FFFFFF;
            border-color: #4F46E5;
        }
        .item-img-box img { width: 100%; height: 100%; object-fit: contain; }
        .item-qty-badge {
            position: absolute;
            top: -6px;
            right: -6px;
            background: #334155;
            color: white;
            font-size: 10.5px;
            font-weight: 700;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2;
            border: 2px solid #FAFBFD;
        }
        
        /* Totals Rows */
        .totals-row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 13.5px; color: #64748B; font-weight: 500; }
        .totals-row.total {
            font-size: 19px;
            font-weight: 800;
            color: #0F1B4C;
            border-top: 1px solid #EDF2F7;
            padding-top: 14px;
            margin-top: 14px;
        }

        /* Promo Code Box */
        .coupon-input-wrap .form-control {
            border-radius: 10px;
            border: 1px solid #E2E8F0;
            height: 44px;
            font-size: 13px;
        }
        .btn-coupon-apply {
            background: #F1F5F9;
            color: #334155;
            border: 1px solid #E2E8F0;
            border-radius: 10px;
            font-weight: 700;
            font-size: 12.5px;
            padding: 0 16px;
            transition: all 0.2s ease;
        }
        .btn-coupon-apply:hover {
            background: #4F46E5;
            color: #FFFFFF;
            border-color: #4F46E5;
        }

        /* XSITE Buyer Shield Guarantee Card */
        .buyer-shield-card {
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 16px;
            padding: 18px 20px;
            margin-top: 24px;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
            transition: border-color 0.2s ease;
        }
        .buyer-shield-card:hover {
            border-color: #CBD5E1;
        }
        .buyer-shield-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 14px;
            padding-bottom: 12px;
            border-bottom: 1px solid #F1F5F9;
        }
        .shield-badge-icon {
            width: 32px;
            height: 32px;
            border-radius: 10px;
            background: #EEF2FF;
            color: #4F46E5;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            flex-shrink: 0;
        }
        .shield-perk-item {
            display: flex;
            align-items: flex-start;
            gap: 12px;
            margin-bottom: 12px;
        }
        .shield-perk-item:last-child {
            margin-bottom: 0;
        }
        .shield-perk-icon-wrap {
            width: 28px;
            height: 28px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            flex-shrink: 0;
            margin-top: 1px;
        }
        .shield-perk-title {
            font-size: 12.5px;
            font-weight: 700;
            color: #0F172A;
            line-height: 1.3;
            margin-bottom: 2px;
        }
        .shield-perk-desc {
            font-size: 11px;
            color: #64748B;
            line-height: 1.4;
        }

        /* SVG Vector Card Brands */
        .payment-svg-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            height: 26px;
            padding: 2px 7px;
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 6px;
            box-shadow: 0 1px 2px rgba(0,0,0,0.03);
            transition: transform 0.15s ease, border-color 0.15s ease;
        }
        .payment-svg-badge:hover {
            transform: translateY(-1px);
            border-color: #CBD5E1;
        }

        /* "What Happens Next?" Connected Stepper Timeline */
        .checkout-stepper-box {
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 16px;
            padding: 18px 20px;
            margin-top: 20px;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.02);
            transition: border-color 0.2s ease;
        }
        .checkout-stepper-box:hover {
            border-color: #CBD5E1;
        }
        .stepper-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 16px;
            padding-bottom: 10px;
            border-bottom: 1px solid #F1F5F9;
        }
        .stepper-timeline {
            position: relative;
            padding-left: 28px;
        }
        .stepper-timeline::before {
            content: "";
            position: absolute;
            left: 9px;
            top: 14px;
            bottom: 24px;
            width: 2px;
            background: #E2E8F0;
            z-index: 1;
        }
        .stepper-step {
            position: relative;
            margin-bottom: 16px;
        }
        .stepper-step:last-child {
            margin-bottom: 0;
        }
        .stepper-node {
            position: absolute;
            left: -28px;
            top: 0;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10.5px;
            font-weight: 800;
            z-index: 2;
        }
        .stepper-step-title {
            font-size: 12.5px;
            font-weight: 700;
            color: #0F172A;
            line-height: 1.3;
            margin-bottom: 2px;
        }
        .stepper-step-desc {
            font-size: 11px;
            color: #64748B;
            line-height: 1.4;
        }
        
        /* Unified Agreement Card */
        .checkout-agreements-box {
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 14px;
            margin-bottom: 22px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
            transition: border-color 0.2s ease;
        }
        .checkout-agreements-box:hover {
            border-color: #CBD5E1;
        }
        .agreement-item {
            padding: 13px 18px;
            display: flex;
            align-items: flex-start;
            gap: 12px;
            transition: background 0.15s ease;
            cursor: pointer;
        }
        .agreement-item:not(:last-child) {
            border-bottom: 1px solid #F1F5F9;
        }
        .agreement-item:hover {
            background: #F8FAFC;
        }
        .agreement-item .form-check-input {
            width: 17px;
            height: 17px;
            accent-color: #4F46E5;
            margin-top: 0.2rem;
            cursor: pointer;
            flex-shrink: 0;
        }
        .agreement-item label {
            margin: 0;
            cursor: pointer;
            font-size: 12px;
            color: #334155;
            line-height: 1.45;
        }
    </style>
@endpush

<div class="checkout-page-padding">
    <div class="container px-3">
        <div class="checkout-container">

        <!-- LIVE MARKETPLACE CONFIDENCE PULSE BAR -->
        <div class="checkout-pulse-strip">
            <div class="d-flex align-items-center gap-2">
                <span class="live-pulse-dot"></span>
                <span style="font-size: 12.5px; font-weight: 800; color: #0F172A; letter-spacing: -0.2px;">
                    Instant Digital Fulfillment
                </span>
                <span class="text-muted d-none d-md-inline" style="font-size: 12px;">• Over 1,420+ products dispatched today</span>
            </div>
            <div class="d-flex align-items-center gap-3" style="font-size: 11.5px; font-weight: 600; color: #475569;">
                <span class="d-flex align-items-center gap-1 text-success">
                    <i class="fas fa-bolt"></i> Avg. Dispatch: <strong>&lt; 30s</strong>
                </span>
                <span class="d-none d-sm-flex align-items-center gap-1 text-warning">
                    <i class="fas fa-star"></i> <strong>4.9/5</strong> Rating
                </span>
                <span class="d-flex align-items-center gap-1 text-primary">
                    <i class="fas fa-shield-check"></i> 100% Guaranteed
                </span>
            </div>
        </div>

        <!-- MOBILE ORDER SUMMARY ACCORDION BAR (Shopify Benchmark) -->
        <div class="d-lg-none">
            <div class="mobile-summary-bar" onclick="toggleMobileSummary()">
                <div class="d-flex align-items-center gap-2">
                    <i class="fas fa-shopping-bag text-primary"></i>
                    <span id="mobileSummaryToggleText" class="fw-bold text-primary" style="font-size: 13.5px;">Show order summary</span>
                    <i id="mobileSummaryCaret" class="fas fa-chevron-down text-primary" style="font-size: 11px; transition: transform 0.2s;"></i>
                </div>
                <div class="fw-bold text-dark" style="font-size: 15px;">
                    ${{ number_format($finalTotal ?? $total, 2) }}
                </div>
            </div>

            <div id="mobileSummaryDrawer" class="mobile-summary-drawer d-none">
                <!-- Mobile Line Items -->
                <div class="mb-3">
                    @foreach($cart as $item)
                        @php $checkoutProduct = \App\Models\Product::find($item['product_id']); @endphp
                        <div class="summary-item-card p-2.5 mb-2">
                            <div class="summary-item-row">
                                <div class="item-img-box" style="width: 50px; height: 50px;">
                                    @if(isset($item['image']) && $item['image'])
                                        <img src="{{ xsite_asset($item['image']) }}" onerror="this.onerror=null; this.style.display='none';" alt="{{ $item['title'] }}">
                                    @else
                                        <i class="fas fa-box text-muted opacity-25" style="font-size: 18px;"></i>
                                    @endif
                                    <span class="item-qty-badge">{{ $item['quantity'] }}</span>
                                </div>
                                <div class="flex-grow-1 min-w-0 ps-1">
                                    <div class="d-flex align-items-center gap-1.5 mb-0.5">
                                        <span class="product-pass-pill" style="font-size: 8.5px; padding: 1px 6px;">
                                            <i class="fas fa-bolt text-warning"></i> Key
                                        </span>
                                        @if(isset($item['variant_name']) && $item['variant_name'] !== 'Default' && $item['variant_name'] !== '')
                                            <span class="badge bg-light text-dark border px-1 py-0.5 fw-semibold" style="font-size: 8.5px;">
                                                {{ $item['variant_name'] }}
                                            </span>
                                        @endif
                                    </div>
                                    <div class="fw-bold text-dark text-truncate" style="font-size: 13px; line-height: 1.3;">{{ $item['title'] }}</div>
                                    <div class="text-muted small mt-0.5" style="font-size: 10.5px;">Sold by {{ $item['brand_name'] }}</div>
                                </div>
                                <div class="fw-bold text-dark text-end" style="font-size: 13.5px;">
                                    ${{ number_format($item['price'] * $item['quantity'], 2) }}
                                </div>
                            </div>
                        </div>
                    @endforeach
                </div>

                <!-- Mobile Promo Code -->
                <div class="mb-3 pt-2 border-top">
                    @if(session()->has('applied_coupon_code'))
                        <div class="d-flex align-items-center justify-content-between p-2.5 px-3 bg-white border border-success-subtle rounded-3">
                            <div class="text-success fw-bold d-flex align-items-center gap-2" style="font-size: 12px;">
                                <i class="fas fa-tag"></i>
                                <span>Coupon: <strong>{{ session('applied_coupon_code') }}</strong></span>
                            </div>
                            <form action="{{ route('cart.remove-coupon') }}" method="POST" class="m-0">
                                @csrf
                                <button type="submit" class="btn btn-sm text-danger fw-bold p-0 text-decoration-none border-0 bg-transparent" style="font-size: 12px;">Remove</button>
                            </form>
                        </div>
                    @else
                        <form action="{{ route('cart.apply-coupon') }}" method="POST" class="d-flex gap-2">
                            @csrf
                            <input type="text" name="coupon_code" class="form-control" placeholder="Discount code" style="border-radius: 8px; font-size: 13px;">
                            <button type="submit" class="btn btn-coupon-apply">Apply</button>
                        </form>
                    @endif
                </div>

                <!-- Mobile Totals -->
                <div class="totals-section pt-2 border-top">
                    <div class="totals-row">
                        <span>Subtotal</span>
                        <span class="text-dark fw-bold">${{ number_format($total, 2) }}</span>
                    </div>
                    @if(isset($discount) && $discount > 0)
                        <div class="totals-row text-success">
                            <span>Discount</span>
                            <span class="fw-bold">-${{ number_format($discount, 2) }}</span>
                        </div>
                    @endif
                    <div class="totals-row">
                        <span>Estimated Taxes & VAT</span>
                        <span class="text-muted fw-semibold">$0.00 <small>(Included)</small></span>
                    </div>
                    <div class="totals-row total">
                        <span>Total due</span>
                        <span style="font-size: 20px; color: #0F1B4C;">${{ number_format($finalTotal ?? $total, 2) }} USD</span>
                    </div>
                </div>
            </div>
        </div>

        <script>
        function toggleMobileSummary() {
            var drawer = document.getElementById('mobileSummaryDrawer');
            var text = document.getElementById('mobileSummaryToggleText');
            var caret = document.getElementById('mobileSummaryCaret');
            if (drawer) {
                if (drawer.classList.contains('d-none')) {
                    drawer.classList.remove('d-none');
                    text.innerText = 'Hide order summary';
                    caret.classList.replace('fa-chevron-down', 'fa-chevron-up');
                } else {
                    drawer.classList.add('d-none');
                    text.innerText = 'Show order summary';
                    caret.classList.replace('fa-chevron-up', 'fa-chevron-down');
                }
            }
        }
        </script>

        <!-- Main Checkout Box -->
        <div class="checkout-box">
            
            <!-- Left Column: Form & Customer Inputs -->
            <div class="checkout-left">
                <!-- 3-STAGE STEP JOURNEY BREADCRUMB -->
                <div class="checkout-journey-bar">
                    <div class="journey-step-item active">
                        <span class="journey-step-bubble"><i class="fas fa-paper-plane" style="font-size: 9.5px;"></i></span>
                        <span>1. Delivery Info</span>
                    </div>
                    <div class="journey-step-divider active"></div>
                    <div class="journey-step-item">
                        <span class="journey-step-bubble"><i class="fas fa-sliders" style="font-size: 9.5px;"></i></span>
                        <span>2. Product Setup</span>
                    </div>
                    <div class="journey-step-divider"></div>
                    <div class="journey-step-item">
                        <span class="journey-step-bubble"><i class="fas fa-lock" style="font-size: 9.5px;"></i></span>
                        <span>3. Instant Pay</span>
                    </div>
                </div>

                @if($errors->any())
                    <div class="alert alert-danger rounded-3 mb-4" style="font-size: 13px; background: #FEF2F2; color: #991B1B; border: 1px solid #FECACA; padding: 12px 16px;">
                        <div class="d-flex align-items-center gap-2 mb-1 fw-bold">
                            <i class="fas fa-circle-exclamation"></i> Please check the following:
                        </div>
                        <ul class="mb-0 ps-3">
                            @foreach($errors->all() as $error)
                                <li>{{ $error }}</li>
                            @endforeach
                        </ul>
                    </div>
                @endif

                <form action="/checkout" method="POST" id="checkoutForm">
                    @csrf
                    
                    <!-- STEP 1: Delivery & Billing Information (Friendly Phrasing) -->
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div class="checkout-step-header m-0">
                            <span class="step-bubble">1</span>
                            <h2 class="step-heading-text">Where should we send your access?</h2>
                        </div>
                        @if(!auth()->check())
                            <div style="font-size: 12.5px;">Have an account? <a href="/login" style="color: #4F46E5; text-decoration: none; font-weight: 700;">Log in</a></div>
                        @endif
                    </div>

                    <div class="form-floating mb-3">
                        <input type="email" class="form-control" name="email" id="email" placeholder="Email address" value="{{ old('email', auth()->check() ? auth()->user()->email : '') }}" readonly>
                        <label for="email">Account Email Address (Credentials & receipt sent here)</label>
                    </div>

                    <div class="row g-2 mb-3">
                        <div class="col-md-6">
                            <div class="form-floating">
                                <input type="text" class="form-control" name="first_name" id="first_name" placeholder="First Name" value="{{ old('first_name', auth()->user()?->first_name ?? '') }}" required>
                                <label for="first_name">First name</label>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-floating">
                                <input type="text" class="form-control" name="last_name" id="last_name" placeholder="Last Name" value="{{ old('last_name', auth()->user()?->last_name ?? '') }}" required>
                                <label for="last_name">Last name</label>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-floating">
                                <select class="form-select" name="billing_country" id="billing_country" required>
                                    <option value="" disabled selected>Select Country</option>
                                    <option value="United States" {{ old('billing_country') == 'United States' ? 'selected' : '' }}>United States</option>
                                    <option value="United Kingdom" {{ old('billing_country') == 'United Kingdom' ? 'selected' : '' }}>United Kingdom</option>
                                    <option value="Canada" {{ old('billing_country') == 'Canada' ? 'selected' : '' }}>Canada</option>
                                    <option value="Australia" {{ old('billing_country') == 'Australia' ? 'selected' : '' }}>Australia</option>
                                    <option value="Germany" {{ old('billing_country') == 'Germany' ? 'selected' : '' }}>Germany</option>
                                    <option value="France" {{ old('billing_country') == 'France' ? 'selected' : '' }}>France</option>
                                    <option value="Netherlands" {{ old('billing_country') == 'Netherlands' ? 'selected' : '' }}>Netherlands</option>
                                    <option value="Singapore" {{ old('billing_country') == 'Singapore' ? 'selected' : '' }}>Singapore</option>
                                    <option value="United Arab Emirates" {{ old('billing_country') == 'United Arab Emirates' ? 'selected' : '' }}>United Arab Emirates</option>
                                    <option value="Other" {{ old('billing_country') == 'Other' ? 'selected' : '' }}>Other (Global)</option>
                                </select>
                                <label for="billing_country">Country</label>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-floating">
                                <input type="text" class="form-control" name="billing_city" id="billing_city" placeholder="City" value="{{ old('billing_city', auth()->user()?->city ?? '') }}" required>
                                <label for="billing_city">City</label>
                            </div>
                        </div>
                        <div class="col-12">
                            <div class="form-floating">
                                <input type="text" class="form-control" name="phone" id="phone" placeholder="Phone Number" value="{{ old('phone', auth()->user()?->phone ?? '') }}">
                                <label for="phone">Phone Number <span class="text-muted" style="font-size:11px;">(Optional — for SMS notifications)</span></label>
                            </div>
                        </div>
                    </div>

                    <!-- STEP 2: Product Setup & Delivery Requirements -->
                    @php
                        $itemsWithCustomFields = [];
                        foreach($cart as $key => $item) {
                            $product = \App\Models\Product::with('vendor.vendorProfile')->find($item['product_id']);
                            if($product) {
                                $fields = is_string($product->custom_checkout_fields) ? json_decode($product->custom_checkout_fields, true) : $product->custom_checkout_fields;
                                if(is_array($fields) && count($fields) > 0) {
                                    $itemsWithCustomFields[$key] = [
                                        'item'    => $item,
                                        'product' => $product,
                                        'fields'  => $fields,
                                    ];
                                }
                            }
                        }
                    @endphp

                    @if(count($itemsWithCustomFields) > 0)
                        <div class="checkout-requirements-section mb-4">
                            <div class="checkout-step-header">
                                <span class="step-bubble">2</span>
                                <h2 class="step-heading-text">Product Setup Details</h2>
                            </div>

                            <!-- Playful Deferral Banner Card -->
                            <div class="deferral-playful-card">
                                <div class="d-flex align-items-center gap-3 min-w-0">
                                    <div class="rocket-icon">
                                        <i class="fas fa-rocket"></i>
                                    </div>
                                    <div class="min-w-0">
                                        <div class="fw-bold text-dark" style="font-size: 13.5px;">In a hurry? Skip for now!</div>
                                        <div class="text-muted small" style="font-size: 11.5px; line-height: 1.35;">
                                            Pay in 1-click & configure setup credentials anytime later from your receipt.
                                        </div>
                                    </div>
                                </div>
                                <div class="form-check form-switch m-0 flex-shrink-0">
                                    <input class="form-check-input" type="checkbox" id="deferRequirementsToggle" name="defer_requirements" value="1" onchange="toggleDeferRequirements(this)" style="cursor: pointer; width: 40px; height: 22px;">
                                </div>
                            </div>

                            <div id="requirementsContainer">
                                @foreach($itemsWithCustomFields as $key => $reqData)
                                    @php
                                        $item = $reqData['item'];
                                        $product = $reqData['product'];
                                        $fields = $reqData['fields'];
                                        $vendorProfile = $product->vendor?->vendorProfile;
                                        $vendorBrand = $vendorProfile->brand_name ?? ($product->vendor?->name ?? 'Verified Merchant');
                                    @endphp
                                    <div class="setup-card">
                                        <div class="setup-card-header">
                                            <div class="d-flex align-items-center gap-2 min-w-0">
                                                <div style="width: 28px; height: 28px; border-radius: 8px; background: #EEF2FF; color: #4F46E5; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0;">
                                                    <i class="fas fa-key"></i>
                                                </div>
                                                <div class="min-w-0">
                                                    <span class="fw-bold text-dark text-truncate d-inline-block" style="font-size: 13.5px; max-width: 220px; vertical-align: middle;">{{ $item['title'] }}</span>
                                                    @if(isset($item['variant_name']) && $item['variant_name'] !== 'Default' && $item['variant_name'] !== '')
                                                        <span class="badge px-2 py-0.5 ms-1" style="font-size: 10px; background: #EEF2FF; color: #4F46E5; border: 1px solid #C7D2FE; border-radius: 6px;">{{ $item['variant_name'] }}</span>
                                                    @endif
                                                </div>
                                            </div>
                                            <div class="d-flex align-items-center gap-1 text-muted" style="font-size: 12px;">
                                                <span>Sold by</span>
                                                <strong class="text-dark">{{ $vendorBrand }}</strong>
                                                <i class="fas fa-certificate text-primary ms-0.5" style="font-size: 10.5px;" title="Verified Merchant"></i>
                                            </div>
                                        </div>
                                        <div class="p-3">
                                            <div class="row g-2">
                                                @foreach($fields as $index => $field)
                                                    @php
                                                        $fieldSlug = Str::slug($field['label'], '_');
                                                        $fieldId = 'custom_field_' . Str::slug($key) . '_' . $index;
                                                        $isEmail = ($field['type'] ?? '') === 'email' || str_contains(strtolower($field['label']), 'email');
                                                    @endphp
                                                    <div class="col-12">
                                                        <div class="form-floating position-relative">
                                                            <input type="{{ $field['type'] == 'number' ? 'number' : ($isEmail ? 'email' : 'text') }}" 
                                                                   class="form-control req-field-input" 
                                                                   id="{{ $fieldId }}" 
                                                                   name="custom_fields[{{ $key }}][{{ $fieldSlug }}]" 
                                                                   placeholder="{{ $field['label'] }}" 
                                                                   value="{{ old("custom_fields.{$key}.{$fieldSlug}") }}"
                                                                   {{ isset($field['required']) && $field['required'] ? 'data-required=true required' : '' }}>
                                                            <label for="{{ $fieldId }}">
                                                                {{ $field['label'] }} {!! isset($field['required']) && $field['required'] ? '<span class="text-danger">*</span>' : '' !!}
                                                            </label>
                                                            @if($isEmail)
                                                                <button type="button" 
                                                                        id="btn_copy_{{ $fieldId }}"
                                                                        class="btn btn-quick-email position-absolute end-0 top-50 translate-middle-y me-2" 
                                                                        onclick="copyUserEmailTo('{{ $fieldId }}')">
                                                                    <i class="fas fa-bolt text-warning me-1"></i> Auto-fill Email
                                                                </button>
                                                            @endif
                                                        </div>
                                                        @if(!empty($field['help_text']))
                                                            <div class="text-muted small ps-1 mt-1" style="font-size: 11px;">{{ $field['help_text'] }}</div>
                                                        @endif
                                                    </div>
                                                @endforeach
                                            </div>
                                        </div>
                                    </div>
                                @endforeach
                            </div>

                            <div id="deferredNotice" class="alert alert-success rounded-3 p-3 d-none mb-3" style="font-size: 12.5px; background: #F0FDF4; border: 1px solid #BBF7D0; color: #15803D;">
                                <div class="d-flex align-items-center gap-2 mb-1 fw-bold">
                                    <i class="fas fa-check-circle text-success"></i>
                                    <span>Fast-Track Checkout Active — 1-Click Payment Ready!</span>
                                </div>
                                <div style="line-height: 1.45;">You can complete payment now. You will be prompted to submit your setup credentials directly on your receipt and order portal.</div>
                            </div>
                        </div>
                    @endif

                    <!-- STEP 3: Payment Method (Stripe Experience) -->
                    <div class="checkout-step-header">
                        <span class="step-bubble">{{ count($itemsWithCustomFields) > 0 ? '3' : '2' }}</span>
                        <h2 class="step-heading-text">Payment Method</h2>
                    </div>
                    
                    <div class="payment-method-card">
                        <div class="payment-method-header">
                            <div class="d-flex align-items-center gap-2.5">
                                <div class="payment-radio-indicator"></div>
                                <div>
                                    <div class="fw-bold" style="color: #0F172A; font-size: 14.5px;">Credit / Debit Card & Mobile Wallets</div>
                                    <div class="text-muted d-flex align-items-center gap-1.5 mt-0.5" style="font-size: 11.5px;">
                                        <span class="d-inline-flex align-items-center gap-1 px-1.5 py-0.5 rounded" style="background: #635BFF; color: white; font-weight: 700; font-size: 9.5px; letter-spacing: -0.2px;">
                                            <span>Powered by</span>
                                            <span style="font-weight: 900; font-size: 10.5px; letter-spacing: -0.3px;">stripe</span>
                                        </span>
                                        <span>&bull;</span>
                                        <span>256-Bit SSL Encrypted</span>
                                    </div>
                                </div>
                            </div>
                            <!-- Authentic Vector Payment Badges -->
                            <div class="d-flex align-items-center gap-1.5 flex-wrap">
                                <div class="payment-svg-badge" title="Visa">
                                    <svg height="15" viewBox="0 0 48 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M19.1 0.7L12.5 15.3H8.3L5.1 3.5C4.9 2.7 4.7 2.4 4.1 2.1C3.1 1.6 1.5 1.1 0 0.8L0.1 0.7H6.9C7.8 0.7 8.6 1.3 8.8 2.3L10.5 10.9L14.7 0.7H19.1Z" fill="#1A1F71"/>
                                        <path d="M26.5 10.6C26.5 6.6 20.8 6.4 20.9 4.6C20.9 4 21.5 3.4 22.7 3.2C23.3 3.1 25 3.1 26.6 3.8L27.2 1C26.4 0.7 25.3 0.4 24 0.4C19.7 0.4 16.7 2.6 16.7 5.7C16.7 8 18.8 9.3 20.4 10.1C22.1 10.9 22.6 11.4 22.6 12.1C22.6 13.2 21.2 13.7 20 13.7C18.3 13.7 17.3 13.4 16.1 12.9L15.5 15.7C16.5 16.1 18.3 16.5 20.1 16.5C24.6 16.5 27.5 14.3 27.5 11C27.5 10.8 27.5 10.7 26.5 10.6Z" fill="#1A1F71"/>
                                        <path d="M35.6 15.3H39.4L36 0.7H32.5C31.6 0.7 30.9 1.2 30.6 2L26.1 15.3H30.4L31.3 12.8H36.6L37 15.3H35.6ZM32.4 9.6L34.1 4.8L35.1 9.6H32.4Z" fill="#1A1F71"/>
                                        <path d="M47.7 0.7H43.9C43.1 0.7 42.4 1.2 42.1 2L36 15.3H40.3L41.2 12.8H46.5L46.9 15.3H50.7L47.7 0.7ZM42.3 9.6L44 4.8L45 9.6H42.3Z" fill="#F7B600"/>
                                    </svg>
                                </div>
                                <div class="payment-svg-badge" title="Mastercard">
                                    <svg height="15" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <circle cx="7" cy="8" r="7" fill="#EB001B"/>
                                        <circle cx="17" cy="8" r="7" fill="#F79E1B"/>
                                        <path d="M12 2.5C13.6 3.8 14.6 5.8 14.6 8C14.6 10.2 13.6 12.2 12 13.5C10.4 12.2 9.4 10.2 9.4 8C9.4 5.8 10.4 3.8 12 2.5Z" fill="#FF5F00"/>
                                    </svg>
                                </div>
                                <div class="payment-svg-badge" title="American Express">
                                    <svg height="15" viewBox="0 0 28 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <rect width="28" height="16" rx="2" fill="#006FCF"/>
                                        <path d="M2.5 12.2L5.2 5.5H8.2L10.9 12.2H8.8L8.2 10.7H5.2L4.6 12.2H2.5ZM5.7 9.3H7.7L6.7 6.7L5.7 9.3ZM11.2 12.2V5.5H13.8L15.3 9.8L16.8 5.5H19.4V12.2H17.7V7.5L16 12.2H14.6L12.9 7.5V12.2H11.2ZM20 12.2V5.5H25.5V7H21.7V8H24.7V9.5H21.7V10.7H25.5V12.2H20Z" fill="white"/>
                                    </svg>
                                </div>
                                <div class="payment-svg-badge" title="Apple Pay">
                                    <svg height="15" viewBox="0 0 38 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <rect width="38" height="16" rx="3" fill="#000000"/>
                                        <path d="M10.8 8.1C10.8 6.9 11.4 6.2 12.2 5.7C11.6 4.9 10.6 4.8 10.2 4.8C9.3 4.7 8.3 5.3 7.9 5.3C7.4 5.3 6.6 4.8 5.9 4.8C4.7 4.8 3.6 5.5 3 6.6C1.7 8.8 2.7 12 3.9 13.8C4.5 14.7 5.2 15.6 6.2 15.6C7.1 15.6 7.4 15 8.5 15C9.6 15 9.9 15.6 10.9 15.6C11.9 15.6 12.5 14.7 13.1 13.8C13.8 12.8 14.1 11.8 14.1 11.7C14.1 11.7 10.8 10.4 10.8 8.1Z" fill="white"/>
                                        <path d="M9.5 3.8C10 3.2 10.3 2.4 10.2 1.6C9.5 1.6 8.7 2.1 8.2 2.7C7.8 3.2 7.4 4 7.5 4.8C8.3 4.9 9.1 4.4 9.5 3.8Z" fill="white"/>
                                        <path d="M17.4 14.5V6.7H19.7C21.4 6.7 22.5 7.8 22.5 9.4C22.5 11 21.4 12.1 19.7 12.1H18.9V14.5H17.4ZM18.9 10.8H19.7C20.6 10.8 21.1 10.2 21.1 9.4C21.1 8.6 20.6 8 19.7 8H18.9V10.8ZM23.3 14.5C23.3 13.8 23.7 13.3 24.3 13C25 12.6 25.9 12.5 26.8 12.4V12.2C26.8 11.3 26.2 10.8 25.1 10.8C24.3 10.8 23.6 11.2 23.4 11.8L22.2 11.4C22.6 10.3 23.7 9.6 25.2 9.6C27.1 9.6 28.2 10.6 28.2 12.2V14.5H26.8V13.8C26.3 14.3 25.5 14.6 24.7 14.6C23.9 14.6 23.3 14.2 23.3 13.5V14.5ZM26.8 13.1V12.7C26.1 12.8 25.4 12.9 25 13.1C24.7 13.3 24.5 13.5 24.5 13.8C24.5 14.2 24.8 14.4 25.3 14.4C26.2 14.4 26.8 13.8 26.8 13.1ZM32.6 16.5L30.6 10.8H32.1L33.4 14.8L34.7 10.8H36.2L33.7 17.5L32.6 16.5Z" fill="white"/>
                                    </svg>
                                </div>
                                <div class="payment-svg-badge" title="Google Pay">
                                    <svg height="15" viewBox="0 0 38 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <rect width="38" height="16" rx="3" fill="#FFFFFF" stroke="#E2E8F0"/>
                                        <path d="M12.8 8.1C12.8 7.6 12.8 7.1 12.7 6.6H7.9V8.6H10.7C10.5 9.5 10 10.3 9.2 10.8V12.7H11.6C12.3 12 12.8 10.2 12.8 8.1Z" fill="#4285F4"/>
                                        <path d="M7.9 13.1C9.3 13.1 10.4 12.6 11.2 11.9L8.8 10C8.2 10.4 7.4 10.7 6.6 10.7C5.3 10.7 4.1 9.8 3.7 8.6H1.2V10.5C2.4 12.9 4.9 14.5 7.9 14.5V13.1Z" fill="#34A853"/>
                                        <path d="M3.7 8.6C3.5 8.1 3.5 7.5 3.5 7C3.5 6.5 3.5 5.9 3.7 5.4V3.5H1.2C0.4 5.1 0 6.9 0 8.8C0 10.7 0.4 12.5 1.2 14.1L3.7 12.2V8.6Z" fill="#FBBC05"/>
                                        <path d="M7.9 4.2C8.7 4.2 9.4 4.5 9.9 5L11.5 3.4C10.5 2.5 9.3 2 7.9 2C4.9 2 2.4 3.6 1.2 6L3.7 7.9C4.1 6.7 5.3 5.8 6.6 5.8V4.2Z" fill="#EA4335"/>
                                        <path d="M17.4 11.5V4.7H19.5C21 4.7 22 5.7 22 7.1C22 8.5 21 9.5 19.5 9.5H18.8V11.5H17.4ZM18.8 8.3H19.5C20.3 8.3 20.7 7.8 20.7 7.1C20.7 6.4 20.3 5.9 19.5 5.9H18.8V8.3ZM23.8 11.5C23.2 11.5 22.8 11.1 22.8 10.5C22.8 9.8 23.4 9.4 24.3 9.3C25 9.2 25.5 9.1 25.8 9V8.6C25.8 7.9 25.3 7.5 24.5 7.5C23.9 7.5 23.3 7.8 23.2 8.3L22.1 7.9C22.4 7 23.3 6.5 24.6 6.5C26.1 6.5 27.1 7.3 27.1 8.7V11.5H25.9V10.7C25.5 11.2 24.8 11.5 24.1 11.5H23.8ZM24.2 10.5C24.7 10.5 25.2 10.2 25.5 9.8V9.2C25.2 9.4 24.7 9.5 24.3 9.6C23.8 9.7 23.6 9.9 23.6 10.2C23.6 10.4 23.8 10.5 24.2 10.5ZM29.4 13.5L27.6 7.6H28.9L30.1 11.8L31.3 7.6H32.6L29.7 14.5L29.4 13.5Z" fill="#5F6368"/>
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div class="payment-method-body">
                            <div class="payment-trust-strip">
                                <div class="payment-trust-item text-success">
                                    <i class="fas fa-shield-check"></i>
                                    <span>256-Bit SSL Encrypted</span>
                                </div>
                                <div class="payment-trust-item text-primary">
                                    <i class="fas fa-lock"></i>
                                    <span>Zero Card Numbers Stored</span>
                                </div>
                                <div class="payment-trust-item text-warning">
                                    <i class="fas fa-bolt"></i>
                                    <span>Instant Automated Clearance</span>
                                </div>
                            </div>
                            <div class="payment-redirect-note">
                                Clicking the button below safely connects you to Stripe's Level 1 PCI-DSS secure gateway to complete your payment with biometrics or card in 1 click. XSITE never sees or stores your private payment details.
                            </div>
                        </div>
                    </div>

                    <!-- STEP 4: Order Acknowledgment & Terms Consent -->
                    <div class="checkout-agreements-box">
                        <div class="agreement-item" onclick="var c=document.getElementById('digital_product_acknowledged'); if(event.target!==c) c.checked=!c.checked;">
                            <input class="form-check-input" type="checkbox" name="digital_product_acknowledged" id="digital_product_acknowledged" value="1" required onclick="event.stopPropagation();">
                            <label class="form-check-label" for="digital_product_acknowledged">
                                <span class="badge bg-indigo-subtle text-primary border border-indigo-subtle px-1.5 py-0.5 fw-bold" style="font-size: 10px; background: #EEF2FF; color: #4F46E5; border-radius: 5px; margin-right: 6px;">DIGITAL GOODS</span>
                                I understand I am purchasing an <strong>instant digital product</strong> with immediate fulfillment, governed by the
                                <a href="{{ route('legal.refund') }}" target="_blank" onclick="event.stopPropagation();" style="color: #4F46E5; font-weight: 600; text-decoration: underline;">Refund Policy</a>.
                            </label>
                        </div>

                        <div class="agreement-item" onclick="var c=document.getElementById('terms_acknowledged'); if(event.target!==c) c.checked=!c.checked;">
                            <input class="form-check-input" type="checkbox" name="terms_acknowledged" id="terms_acknowledged" value="1" required onclick="event.stopPropagation();">
                            <label class="form-check-label" for="terms_acknowledged">
                                <span class="badge bg-light text-dark border px-1.5 py-0.5 fw-bold" style="font-size: 10px; border-radius: 5px; margin-right: 6px;">TERMS OF SERVICE</span>
                                I agree to XSITE's <a href="{{ route('legal.terms') }}" target="_blank" onclick="event.stopPropagation();" style="color: #4F46E5; font-weight: 600; text-decoration: underline;">Terms of Service</a> &amp; <a href="{{ route('legal.privacy') }}" target="_blank" onclick="event.stopPropagation();" style="color: #4F46E5; font-weight: 600; text-decoration: underline;">Privacy Policy</a> and confirm this purchase is voluntary.
                            </label>
                        </div>
                    </div>

                    <!-- High-Converting Radiant Pay Button -->
                    <div>
                        <button type="submit"
                                id="btn-pay-now"
                                class="btn-pay d-flex justify-content-between align-items-center"
                                onclick="handlePayNow(this)">
                            <span class="btn-pay-text d-flex justify-content-between align-items-center w-100">
                                <span class="d-flex align-items-center gap-2">
                                    <i class="fas fa-lock" style="font-size: 14px;"></i>
                                    <span>Complete Order — Pay via Stripe</span>
                                </span>
                                <span class="btn-pay-badge">
                                    ${{ number_format($finalTotal ?? $total, 2) }}
                                </span>
                            </span>
                            <span class="btn-pay-loading justify-content-center align-items-center gap-2 w-100" style="display:none;">
                                <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Securing your checkout...
                            </span>
                        </button>
                    </div>

                    <!-- Reassurance Trust Micro-Row -->
                    <div class="text-center mt-3 d-flex align-items-center justify-content-center flex-wrap gap-2 text-muted" style="font-size: 11.5px; font-weight: 500;">
                        <span class="d-flex align-items-center gap-1"><i class="fas fa-shield-halved text-success"></i> 100% Money-Back Guarantee</span>
                        <span>•</span>
                        <span class="d-flex align-items-center gap-1"><i class="fas fa-bolt text-warning"></i> Automated Dispatch</span>
                        <span>•</span>
                        <span class="d-flex align-items-center gap-1"><i class="fas fa-lock text-primary"></i> Stripe 256-Bit SSL</span>
                    </div>

                    <script>
                    function handlePayNow(btn) {
                        setTimeout(function() {
                            btn.disabled = true;
                            var textEl = btn.querySelector('.btn-pay-text');
                            var loadEl = btn.querySelector('.btn-pay-loading');
                            if (textEl && loadEl) {
                                textEl.style.setProperty('display', 'none', 'important');
                                loadEl.style.setProperty('display', 'flex', 'important');
                            }
                        }, 50);

                        setTimeout(function() {
                            btn.disabled = false;
                            var textEl = btn.querySelector('.btn-pay-text');
                            var loadEl = btn.querySelector('.btn-pay-loading');
                            if (textEl && loadEl) {
                                textEl.style.setProperty('display', 'flex', 'important');
                                loadEl.style.setProperty('display', 'none', 'important');
                            }
                        }, 10000);
                    }

                    function copyUserEmailTo(targetId) {
                        var emailInput = document.getElementById('email');
                        var targetInput = document.getElementById(targetId);
                        var copyBtn = document.getElementById('btn_copy_' + targetId);
                        if (emailInput && targetInput) {
                            targetInput.value = emailInput.value;
                            targetInput.focus();
                            targetInput.dispatchEvent(new Event('input', { bubbles: true }));
                            
                            if (copyBtn) {
                                var orig = copyBtn.innerHTML;
                                copyBtn.innerHTML = '<i class="fas fa-check text-success me-1"></i> Copied!';
                                copyBtn.style.background = '#ECFDF5';
                                copyBtn.style.borderColor = '#A7F3D0';
                                copyBtn.style.color = '#059669';
                                setTimeout(function() {
                                    copyBtn.innerHTML = orig;
                                    copyBtn.style.background = '';
                                    copyBtn.style.borderColor = '';
                                    copyBtn.style.color = '';
                                }, 2000);
                            }
                        }
                    }

                    function toggleDeferRequirements(toggle) {
                        var container = document.getElementById('requirementsContainer');
                        var notice = document.getElementById('deferredNotice');
                        var inputs = document.querySelectorAll('.req-field-input');

                        if (toggle.checked) {
                            if (container) {
                                container.style.opacity = '0.35';
                                container.style.pointerEvents = 'none';
                            }
                            if (notice) {
                                notice.classList.remove('d-none');
                            }
                            inputs.forEach(function(input) {
                                input.removeAttribute('required');
                            });
                        } else {
                            if (container) {
                                container.style.opacity = '1';
                                container.style.pointerEvents = 'auto';
                            }
                            if (notice) {
                                notice.classList.add('d-none');
                            }
                            inputs.forEach(function(input) {
                                if (input.getAttribute('data-required') === 'true') {
                                    input.setAttribute('required', 'required');
                                }
                            });
                        }
                    }
                    </script>
                </form>
            </div>

            <!-- Right Column: Desktop Sticky Order Summary & XSITE Guarantee -->
            <div class="checkout-right">
                <div class="checkout-right-sticky">
                    <div class="summary-title">
                        <span>Order summary</span>
                        <span class="badge bg-white text-dark border px-2.5 py-1" style="font-size: 11.5px; font-weight: 700;">
                            {{ count($cart) }} {{ count($cart) === 1 ? 'item' : 'items' }}
                        </span>
                    </div>

                    <!-- ELITE VERIFIED MERCHANT SPOTLIGHT -->
                    @php
                        $uniqueVendors = collect($cart)->map(function($item) {
                            $product = \App\Models\Product::find($item['product_id']);
                            return $product ? $product->vendor : null;
                        })->filter()->unique('id');
                    @endphp
                    @if($uniqueVendors->count() > 0)
                        <div class="mb-3">
                            <div class="d-flex flex-column gap-2">
                                @foreach($uniqueVendors as $vendorUser)
                                    @php $vProfile = $vendorUser->vendorProfile; @endphp
                                    <div class="vendor-spotlight-card">
                                        <div class="d-flex align-items-center justify-content-between gap-2">
                                            <div class="d-flex align-items-center gap-2.5 min-w-0">
                                                @php
                                                    $profileImgUrl = ($vProfile && $vProfile->profile_image) ? xsite_asset($vProfile->profile_image) : null;
                                                @endphp
                                                <div class="position-relative flex-shrink-0">
                                                    @if($profileImgUrl)
                                                        <img src="{{ $profileImgUrl }}" onerror="this.onerror=null; this.src='https://ui-avatars.com/api/?name={{ urlencode($vProfile->brand_name ?? 'Vendor') }}&background=random&rounded=true';" alt="{{ $vProfile->brand_name ?? 'Vendor' }}" class="rounded-circle border" style="width: 36px; height: 36px; object-fit: cover;">
                                                    @else
                                                        <div class="rounded-circle bg-light border d-flex align-items-center justify-content-center text-primary fw-bold" style="width: 36px; height: 36px; font-size: 13px;">
                                                            {{ substr($vProfile->brand_name ?? 'V', 0, 1) }}
                                                        </div>
                                                    @endif
                                                    <span class="position-absolute bottom-0 end-0 bg-success rounded-circle border border-white" style="width: 9px; height: 9px;" title="Online Now"></span>
                                                </div>
                                                <div class="min-w-0">
                                                    <div class="fw-bold text-dark text-truncate d-flex align-items-center gap-1.5" style="font-size: 13px;">
                                                        <span>{{ $vProfile->brand_name ?? 'Verified Merchant' }}</span>
                                                        <i class="fas fa-certificate text-primary" style="font-size: 10.5px;" title="Verified Creator"></i>
                                                    </div>
                                                    <div class="text-muted d-flex align-items-center gap-1.5" style="font-size: 11px;">
                                                        <span class="text-warning fw-bold"><i class="fas fa-star" style="font-size: 9.5px;"></i> 4.9</span>
                                                        <span>•</span>
                                                        <span class="text-success"><i class="fas fa-bolt" style="font-size: 9.5px;"></i> Instant Delivery</span>
                                                    </div>
                                                </div>
                                            </div>
                                            @if(isset($vProfile->slug))
                                                <a href="{{ route('storefront.vendor', $vProfile->slug) }}" target="_blank" class="btn-vendor-shop flex-shrink-0">
                                                    View Shop
                                                </a>
                                            @endif
                                        </div>
                                    </div>
                                @endforeach
                            </div>
                        </div>
                    @endif

                    <!-- PRODUCT LINE ITEMS - VIP DIGITAL PASSES -->
                    <div class="summary-items-list mb-3">
                        @foreach($cart as $item)
                            @php $checkoutProduct = \App\Models\Product::find($item['product_id']); @endphp
                            <div class="summary-item-card">
                                <div class="summary-item-row">
                                    <div class="item-img-box">
                                        @if(isset($item['image']) && $item['image'])
                                            <img src="{{ xsite_asset($item['image']) }}" onerror="this.onerror=null; this.style.display='none';" alt="{{ $item['title'] }}">
                                        @else
                                            <i class="fas fa-box text-muted opacity-25" style="font-size: 18px;"></i>
                                        @endif
                                        <span class="item-qty-badge">{{ $item['quantity'] }}</span>
                                    </div>
                                    <div class="flex-grow-1 min-w-0 ps-1">
                                        <div class="d-flex align-items-center gap-1.5 mb-1">
                                            <span class="product-pass-pill">
                                                <i class="fas fa-bolt text-warning"></i> Instant Key
                                            </span>
                                            @if(isset($item['variant_name']) && $item['variant_name'] !== 'Default' && $item['variant_name'] !== '')
                                                <span class="badge bg-light text-dark border px-1.5 py-0.5 fw-semibold" style="font-size: 9.5px;">
                                                    {{ $item['variant_name'] }}
                                                </span>
                                            @endif
                                        </div>
                                        <div class="fw-bold text-dark text-truncate" style="font-size: 13.5px; line-height: 1.35;">{{ $item['title'] }}</div>
                                        <div class="text-muted d-flex align-items-center gap-2 mt-1" style="font-size: 11px;">
                                            <span>Sold by <strong>{{ $item['brand_name'] }}</strong></span>
                                            @if($checkoutProduct)
                                                <span>•</span>
                                                <a href="#" data-bs-toggle="modal" data-bs-target="#productDetailsModal_{{ $item['product_id'] }}" class="text-primary text-decoration-none fw-semibold" style="font-size: 11px;">
                                                    <i class="fas fa-circle-info me-0.5"></i> Specs
                                                </a>
                                            @endif
                                        </div>
                                    </div>
                                    <div class="fw-bold text-dark text-end" style="font-size: 14.5px;">
                                        ${{ number_format($item['price'] * $item['quantity'], 2) }}
                                    </div>
                                </div>
                            </div>
                        @endforeach
                    </div>

                    <!-- DISCOUNT CODE INPUT -->
                    <div class="mb-3">
                        @if(session()->has('applied_coupon_code'))
                            <div class="d-flex align-items-center justify-content-between p-2.5 px-3 bg-white border border-success-subtle rounded-3 mb-2">
                                <div class="text-success fw-bold d-flex align-items-center gap-2" style="font-size: 12.5px;">
                                    <i class="fas fa-tag"></i>
                                    <span>Coupon applied: <strong>{{ session('applied_coupon_code') }}</strong></span>
                                </div>
                                <form id="remove-coupon-form-desktop" action="{{ route('cart.remove-coupon') }}" method="POST" class="m-0">
                                    @csrf
                                    <button type="submit" class="btn btn-sm text-danger fw-bold p-0 text-decoration-none border-0 bg-transparent" style="font-size: 12px;">Remove</button>
                                </form>
                            </div>
                        @else
                            <form action="{{ route('cart.apply-coupon') }}" method="POST" class="d-flex gap-2">
                                @csrf
                                <div class="flex-grow-1">
                                    <input type="text" name="coupon_code" class="form-control" placeholder="Discount code" style="border-radius: 10px; height: 42px; font-size: 13px;">
                                </div>
                                <button type="submit" class="btn btn-coupon-apply" style="height: 42px;">Apply</button>
                            </form>
                            @if(session('error'))
                                <div class="text-danger fw-semibold mt-1.5" style="font-size: 11.5px;"><i class="fas fa-exclamation-circle me-1"></i> {{ session('error') }}</div>
                            @endif
                        @endif
                    </div>

                    <!-- TOTALS SECTION (With Transparent Taxes) -->
                    <div class="totals-section pb-3 border-bottom" style="border-color: #EDF2F7 !important;">
                        <div class="totals-row">
                            <span>Subtotal</span>
                            <span class="text-dark fw-bold">${{ number_format($total, 2) }}</span>
                        </div>
                        @if(isset($discount) && $discount > 0)
                            <div class="totals-row text-success">
                                <span>Discount</span>
                                <span class="fw-bold">-${{ number_format($discount, 2) }}</span>
                            </div>
                        @endif
                        <div class="totals-row">
                            <span>Estimated Taxes & VAT</span>
                            <span class="text-muted fw-semibold">$0.00 <small>(Included)</small></span>
                        </div>
                        
                        <div class="totals-row total">
                            <span>Total due</span>
                            <span class="d-flex align-items-center gap-2">
                                <span class="text-muted fw-normal" style="font-size: 12px;">USD</span>
                                <span style="font-size: 24px; color: #0F1B4C;">${{ number_format($finalTotal ?? $total, 2) }}</span>
                            </span>
                        </div>
                    </div>

                    <!-- AUTHENTIC XSITE BUYER SHIELD & GUARANTEE -->
                    <div class="buyer-shield-card">
                        <div class="buyer-shield-header">
                            <div class="d-flex align-items-center gap-2.5">
                                <div class="shield-badge-icon">
                                    <i class="fas fa-shield-halved"></i>
                                </div>
                                <div>
                                    <div class="fw-bold text-dark" style="font-size: 13.5px; line-height: 1.25;">XSITE Buyer Shield™ Protection</div>
                                    <div class="text-muted" style="font-size: 11px;">100% Risk-Free Digital Purchase</div>
                                </div>
                            </div>
                            <span class="badge d-flex align-items-center gap-1" style="background: #ECFDF5; color: #059669; border: 1px solid #A7F3D0; font-size: 10px; font-weight: 800; padding: 4px 8px; border-radius: 6px;">
                                <i class="fas fa-check-circle" style="font-size: 9.5px;"></i> VERIFIED
                            </span>
                        </div>
                        
                        <div class="shield-perk-item">
                            <div class="shield-perk-icon-wrap" style="background: #ECFDF5; color: #059669;">
                                <i class="fas fa-rotate-left"></i>
                            </div>
                            <div>
                                <div class="shield-perk-title">100% Money-Back Guarantee</div>
                                <div class="shield-perk-desc">If your digital key or account credentials fail, receive an immediate replacement or full refund.</div>
                            </div>
                        </div>
                        
                        <div class="shield-perk-item">
                            <div class="shield-perk-icon-wrap" style="background: #FFFBEB; color: #D97706;">
                                <i class="fas fa-bolt"></i>
                            </div>
                            <div>
                                <div class="shield-perk-title">Instant Automated Dispatch</div>
                                <div class="shield-perk-desc">License keys and access links are released directly to your email the second payment clears.</div>
                            </div>
                        </div>
                        
                        <div class="shield-perk-item">
                            <div class="shield-perk-icon-wrap" style="background: #EEF2FF; color: #4F46E5;">
                                <i class="fas fa-lock"></i>
                            </div>
                            <div>
                                <div class="shield-perk-title">Stripe Certified Level 1 PCI-DSS</div>
                                <div class="shield-perk-desc">Bank-grade 256-bit tokenized SSL encryption securing all payment interactions.</div>
                            </div>
                        </div>
                    </div>

                    <!-- "WHAT HAPPENS NEXT?" CONNECTED STEPPER TIMELINE -->
                    <div class="checkout-stepper-box">
                        <div class="stepper-header">
                            <div class="fw-bold text-dark d-flex align-items-center gap-2" style="font-size: 12.5px; letter-spacing: -0.2px;">
                                <i class="fas fa-clock-rotate-left text-primary"></i>
                                <span>What happens next?</span>
                            </div>
                            <span class="badge bg-light text-muted border" style="font-size: 10px; font-weight: 700; border-radius: 5px;">3 FAST STEPS</span>
                        </div>
                        
                        <div class="stepper-timeline">
                            <div class="stepper-step">
                                <span class="stepper-node" style="background: #4F46E5; color: #FFFFFF; box-shadow: 0 2px 8px rgba(79, 70, 229, 0.35);">1</span>
                                <div class="stepper-step-title">Pay securely via Stripe in seconds</div>
                                <div class="stepper-step-desc">Complete payment with biometric 1-click or card via encrypted Stripe gateway.</div>
                            </div>
                            
                            <div class="stepper-step">
                                <span class="stepper-node" style="background: #EEF2FF; color: #4F46E5; border: 1.5px solid #C7D2FE;">2</span>
                                <div class="stepper-step-title">Access keys &amp; links are emailed immediately</div>
                                <div class="stepper-step-desc">Your digital credentials appear instantly on your receipt &amp; are sent to your inbox.</div>
                            </div>
                            
                            <div class="stepper-step">
                                <span class="stepper-node" style="background: #ECFDF5; color: #059669; border: 1.5px solid #A7F3D0;">3</span>
                                <div class="stepper-step-title">Activate and enjoy your digital purchase!</div>
                                <div class="stepper-step-desc">Follow simple setup steps. Covered by 24/7 buyer protection &amp; dedicated support.</div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </div>
</div>

<!-- PRODUCT DETAILS MODALS (For Quick Specs Review) -->
@foreach($cart as $item)
    @php $checkoutProduct = \App\Models\Product::find($item['product_id']); @endphp
    @if($checkoutProduct)
        <div class="modal fade" id="productDetailsModal_{{ $item['product_id'] }}" tabindex="-1" aria-labelledby="productDetailsModalLabel_{{ $item['product_id'] }}" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
                <div class="modal-content" style="border-radius: 16px; border: none; box-shadow: 0 10px 40px rgba(0,0,0,0.12);">
                    <div class="modal-header border-bottom-0 pb-0 pt-4 px-4">
                        <h5 class="modal-title fw-bold" id="productDetailsModalLabel_{{ $item['product_id'] }}" style="color: #0F1B4C;">{{ $checkoutProduct->title }}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body px-4 py-4">
                        <div class="fw-bold mb-3 pb-2 border-bottom" style="color: #64748B; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">
                            <i class="fas fa-info-circle text-primary me-1"></i> Product Specifications & Details
                        </div>
                        <div class="formatted-content" style="font-size: 13.5px; line-height: 1.6; color: #334155;">
                            {!! $checkoutProduct->description !!}
                        </div>
                    </div>
                    <div class="modal-footer border-top-0 pt-0 pb-4 px-4">
                        <button type="button" class="btn btn-primary px-4 rounded-3 fw-bold" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    @endif
@endforeach

@endsection
