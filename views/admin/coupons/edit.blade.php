@extends('layouts.admin')
@section('page_title', 'Edit Coupon')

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
        <h1 class="page-title"><i class="fas fa-pencil" style="color:#A78BFA;"></i> Edit Coupon</h1>
        <p class="page-subtitle">Modifying <code style="color:#818CF8;background:rgba(99,102,241,0.1);padding:2px 6px;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(99,102,241,0.2);">{{ $coupon->code }}</code></p>
    </div>
    <div style="display:flex;gap:8px;">
        <a href="{{ route('admin.coupons.show', $coupon) }}" class="neo-btn-outline"><i class="fas fa-chart-bar"></i> Usage Log</a>
        <a href="{{ route('admin.coupons.index') }}" class="neo-btn-outline"><i class="fas fa-arrow-left"></i> Back</a>
    </div>
</div>

<form method="POST" action="{{ route('admin.coupons.update', $coupon) }}">
@csrf @method('PUT')
<div class="row g-4">
    <div class="col-lg-8">
        <div class="bento-box mb-4">
            <div class="bento-header"><span class="bento-title"><i class="fas fa-tag text-indigo-400"></i>Core Settings</span></div>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="neo-label">Coupon Code <span class="text-danger">*</span></label>
                    <input type="text" name="code" value="{{ old('code', $coupon->code) }}" required
                           class="neo-input" style="font-family:monospace;font-weight:700;font-size:15px;text-transform:uppercase;letter-spacing:2px;"
                           id="codeInput" oninput="document.getElementById('codePreview').textContent = this.value.toUpperCase()">
                    <div><span class="preview-badge" id="codePreview">{{ old('code', $coupon->code) }}</span></div>
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Description</label>
                    <input type="text" name="description" value="{{ old('description', $coupon->description) }}"
                           class="neo-input">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Discount Type <span class="text-danger">*</span></label>
                    <select name="type" id="typeSelect" required class="neo-select"
                            onchange="updateValueLabel(this.value)">
                        <option value="percentage" {{ old('type', $coupon->type) === 'percentage' ? 'selected' : '' }}>Percentage (%)</option>
                        <option value="fixed"      {{ old('type', $coupon->type) === 'fixed'      ? 'selected' : '' }}>Fixed Amount ($)</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label class="neo-label"><span id="valueLabel">Discount Value</span> <span class="text-danger">*</span></label>
                    <input type="number" name="value" value="{{ old('value', $coupon->value) }}" required min="0.01" step="0.01"
                           class="neo-input">
                </div>
                <div class="col-md-6" id="maxDiscountWrap">
                    <label class="neo-label">Max Discount Cap ($)</label>
                    <input type="number" name="max_discount_amount" value="{{ old('max_discount_amount', $coupon->max_discount_amount) }}"
                           min="0" step="0.01" class="neo-input" placeholder="No cap">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Min Order Amount ($)</label>
                    <input type="number" name="min_order_amount" value="{{ old('min_order_amount', $coupon->min_order_amount) }}"
                           min="0" step="0.01" class="neo-input">
                </div>
            </div>
        </div>

        <div class="bento-box">
            <div class="bento-header"><span class="bento-title"><i class="fas fa-sliders-h text-emerald-400"></i>Usage Limits & Expiry</span></div>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="neo-label">Total Max Uses</label>
                    <input type="number" name="max_uses" value="{{ old('max_uses', $coupon->max_uses) }}" min="1"
                           class="neo-input" placeholder="Unlimited">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Per-Customer Limit</label>
                    <input type="number" name="per_user_limit" value="{{ old('per_user_limit', $coupon->per_user_limit) }}" min="1"
                           class="neo-input">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Valid From</label>
                    <input type="datetime-local" name="valid_from"
                           value="{{ old('valid_from', $coupon->valid_from?->format('Y-m-d\TH:i')) }}"
                           class="neo-input">
                </div>
                <div class="col-md-6">
                    <label class="neo-label">Expires At</label>
                    <input type="datetime-local" name="valid_until"
                           value="{{ old('valid_until', $coupon->valid_until?->format('Y-m-d\TH:i')) }}"
                           class="neo-input">
                </div>
            </div>
        </div>
    </div>

    <div class="col-lg-4">
        <div class="bento-box mb-4">
            <div class="bento-header"><span class="bento-title"><i class="fas fa-toggle-on text-indigo-400"></i>Activation</span></div>
            <div class="form-check form-switch mb-3">
                <input class="form-check-input" type="checkbox" name="is_active" id="isActive" value="1"
                       {{ old('is_active', $coupon->is_active) ? 'checked' : '' }} style="width:42px;height:22px;cursor:pointer;">
                <label class="form-check-label ms-2" for="isActive" style="font-size:13px;font-weight:600;padding-top:2px;cursor:pointer;">Active</label>
            </div>
            <div class="p-2 rounded-3" style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.2);">
                <div style="font-size:12px;color:#34D399;">
                    <i class="fas fa-chart-bar me-1"></i>
                    Used <strong>{{ $coupon->usages->count() }}</strong> time(s) so far.
                </div>
            </div>
        </div>

        <div class="d-grid gap-3">
            <button type="submit" class="neo-btn-primary justify-content-center" style="padding:14px;">
                <i class="fas fa-save"></i> Save Changes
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
