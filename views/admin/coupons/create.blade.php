@extends('layouts.admin')
@section('page_title', 'Create Coupon')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; margin-top: 4px; }
    
    /* ── BENTO BOX ── */
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 20px;
        border: 1px solid var(--ad-border);
        box-shadow: var(--ad-card-shadow, 0 4px 20px rgba(0,0,0,0.08));
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }
    .bento-header {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border);
    }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── FORM ELEMENTS ── */
    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input, .neo-select, .neo-textarea {
        width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 12px;
        padding: 10px 16px; color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif; transition: all 0.2s;
    }
    .neo-select option { background: var(--ad-bg-card); color: var(--ad-text); }
    .neo-input:focus, .neo-select:focus, .neo-textarea:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-bg-card); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
    
    /* ── CHECKBOX ── */
    .form-check-input { background-color: var(--ad-input-bg); border-color: var(--ad-border); }
    .form-check-input:checked { background-color: #6366F1; border-color: #6366F1; }
    .form-check-label { color: var(--ad-text); }

    /* ── BUTTONS ── */
    .neo-btn-primary {
        background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700;
        padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none;
    }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline {
        background: var(--ad-hover-bg); color: var(--ad-text); font-size: 13px; font-weight: 600;
        padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none;
    }
    .neo-btn-outline:hover { background: var(--ad-border); color: var(--ad-text); }

    .preview-badge { display:inline-block; background:rgba(99,102,241,0.1); color:#818CF8; box-shadow:inset 0 0 0 1px rgba(99,102,241,0.2); font-family:monospace; font-weight:700; font-size:16px; padding:6px 16px; border-radius:8px; letter-spacing:2px; margin-top:8px; }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-plus" style="color:#A78BFA;"></i> Create Coupon</h1>
        <p class="page-subtitle">Configure discount rules and restrictions</p>
    </div>
    <a href="{{ route('admin.coupons.index') }}" class="neo-btn-outline"><i class="fas fa-arrow-left"></i> Back</a>
</div>

<form method="POST" action="{{ route('admin.coupons.store') }}">
@csrf
<div class="row g-4">
    <div class="col-lg-8">

        {{-- Core Settings --}}
        <div class="bento-box mb-4">
            <div class="bento-header"><span class="bento-title"><i class="fas fa-tag text-indigo-400"></i>Core Settings</span></div>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="neo-label">Coupon Code <span class="text-danger">*</span></label>
                    <div style="position:relative;">
                        <input type="text" name="code" id="codeInput" value="{{ old('code') }}" required
                               placeholder="e.g. SUMMER20"
                               class="neo-input" style="font-family:monospace;font-weight:700;font-size:15px;text-transform:uppercase;letter-spacing:2px;"
                               oninput="document.getElementById('codePreview').textContent = this.value.toUpperCase() || 'PREVIEW'">
                    </div>
                    <div><span class="preview-badge" id="codePreview">{{ old('code') ?: 'PREVIEW' }}</span></div>
                    @error('code')<div class="text-danger" style="font-size:12px;margin-top:4px;">{{ $message }}</div>@enderror
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Description</label>
                    <input type="text" name="description" value="{{ old('description') }}" placeholder="Internal label..."
                           class="neo-input">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Discount Type <span class="text-danger">*</span></label>
                    <select name="type" id="typeSelect" required class="neo-select"
                            onchange="updateValueLabel(this.value)">
                        <option value="percentage" {{ old('type') === 'percentage' ? 'selected' : '' }}>Percentage (%)</option>
                        <option value="fixed"      {{ old('type') === 'fixed'      ? 'selected' : '' }}>Fixed Amount ($)</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label class="neo-label"><span id="valueLabel">Discount Value (%)</span> <span class="text-danger">*</span></label>
                    <input type="number" name="value" value="{{ old('value') }}" required min="0.01" step="0.01"
                           class="neo-input">
                </div>
                <div class="col-md-6" id="maxDiscountWrap">
                    <label class="neo-label">Max Discount Cap ($) <span class="text-muted" style="font-size:10px;text-transform:none;">optional</span></label>
                    <input type="number" name="max_discount_amount" value="{{ old('max_discount_amount') }}" min="0" step="0.01"
                           class="neo-input" placeholder="No cap">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Min Order Amount ($)</label>
                    <input type="number" name="min_order_amount" value="{{ old('min_order_amount', 0) }}" min="0" step="0.01"
                           class="neo-input">
                </div>
            </div>
        </div>

        {{-- Limits & Expiry --}}
        <div class="bento-box">
            <div class="bento-header"><span class="bento-title"><i class="fas fa-sliders-h text-emerald-400"></i>Usage Limits & Expiry</span></div>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="neo-label">Total Max Uses</label>
                    <input type="number" name="max_uses" value="{{ old('max_uses') }}" min="1"
                           class="neo-input" placeholder="Unlimited">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Per-Customer Limit</label>
                    <input type="number" name="per_user_limit" value="{{ old('per_user_limit', 1) }}" min="1"
                           class="neo-input">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Valid From</label>
                    <input type="datetime-local" name="valid_from" value="{{ old('valid_from') }}"
                           class="neo-input">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Expires At</label>
                    <input type="datetime-local" name="valid_until" value="{{ old('valid_until') }}"
                           class="neo-input">
                </div>
            </div>
        </div>
    </div>

    <div class="col-lg-4">
        <div class="bento-box">
            <div class="bento-header"><span class="bento-title"><i class="fas fa-toggle-on text-indigo-400"></i>Activation</span></div>
            <div class="form-check form-switch mb-3">
                <input class="form-check-input" type="checkbox" name="is_active" id="isActive" value="1"
                       {{ old('is_active', '1') ? 'checked' : '' }} style="width:42px;height:22px;cursor:pointer;">
                <label class="form-check-label ms-2" for="isActive" style="font-size:13px;font-weight:600;padding-top:2px;cursor:pointer;">Active immediately</label>
            </div>
            <div class="p-3 rounded-3" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.05);">
                <div style="font-size:12px;color:#9CA3AF;">Inactive coupons are saved but cannot be redeemed by customers until activated.</div>
            </div>
        </div>

        <div class="mt-4 d-grid gap-3">
            <button type="submit" class="neo-btn-primary justify-content-center" style="padding:14px;">
                <i class="fas fa-plus"></i> Create Coupon
            </button>
            <a href="{{ route('admin.coupons.index') }}" class="neo-btn-outline justify-content-center">Cancel</a>
        </div>
    </div>
</div>
</form>
@endsection

@push('scripts')
<script>
function updateValueLabel(type) {
    document.getElementById('valueLabel').textContent = type === 'percentage' ? 'Discount Value (%)' : 'Discount Value ($)';
    document.getElementById('maxDiscountWrap').style.display = type === 'percentage' ? '' : 'none';
}
updateValueLabel(document.getElementById('typeSelect').value);
</script>
@endpush
