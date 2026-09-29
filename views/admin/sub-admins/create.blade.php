@extends('layouts.admin')
@section('page_title', 'Onboard Administrator')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }

    /* ── BENTO BOX ── */
    .bento-box { background: var(--ad-bg-card); border-radius: 20px; border: 1px solid var(--ad-border); box-shadow: var(--ad-shadow); padding: 24px; margin-bottom: 24px; position: relative; }
    .bento-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid var(--ad-border); }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── FORMS ── */
    .form-control, .form-select { background: var(--ad-input-bg); border: 1px solid var(--ad-input-border); color: var(--ad-text); border-radius: 10px; font-size: 13px; padding: 10px 14px; transition: all 0.2s; }
    .form-control:focus, .form-select:focus { background: var(--ad-bg-card); border-color: #6366F1; box-shadow: 0 0 0 4px rgba(99,102,241,0.15); color: var(--ad-text); }
    .form-control::placeholder { color: var(--ad-text-muted); }
    .form-label { font-size: 12.5px; font-weight: 600; color: var(--ad-text); margin-bottom: 6px; }
    .form-hint { font-size: 11px; color: var(--ad-text-muted); margin-top: 4px; display: block; }

    /* ── WIZARD PROGRESS ── */
    .wizard-steps { display: flex; gap: 0; margin-bottom: 28px; border-radius: 14px; overflow: hidden; border: 1px solid var(--ad-border); box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
    .wizard-step { flex: 1; display: flex; align-items: center; gap: 10px; padding: 14px 20px; background: var(--ad-input-bg); font-size: 13px; font-weight: 600; color: var(--ad-text-muted); position: relative; transition: all 0.25s; cursor: pointer; user-select: none; }
    .wizard-step.is-active { background: rgba(99,102,241,0.12); color: var(--ad-text); font-weight: 700; }
    .wizard-step.is-done   { background: rgba(16,185,129,0.1); color: #10B981; }
    .wizard-step__num { width: 26px; height: 26px; border-radius: 8px; background: var(--ad-border); color: var(--ad-text-muted); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; }
    .wizard-step.is-active .wizard-step__num { background: linear-gradient(135deg, #4F46E5, #7C3AED); color: #fff; box-shadow: 0 2px 8px rgba(99,102,241,0.4); }
    .wizard-step.is-done .wizard-step__num   { background: linear-gradient(135deg, #10B981, #059669); color: #fff; box-shadow: 0 2px 8px rgba(16,185,129,0.4); }

    /* ── ROLE PRESET SELECTOR CARDS ── */
    .role-select-card {
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        padding: 12px 14px;
        background: var(--ad-input-bg);
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        gap: 12px;
    }
    .role-select-card:hover {
        border-color: #6366F1;
        background: var(--ad-bg-card);
        transform: translateY(-2px);
    }
    .role-select-card.active {
        border-color: #6366F1;
        background: rgba(99, 102, 241, 0.08);
        box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.25);
    }
    .role-select-card .role-icon {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
    }

    /* ── PERMISSION MODULE CARDS ── */
    .perm-module-card { border: 1px solid var(--ad-border); border-radius: 12px; overflow: hidden; margin-bottom: 12px; background: var(--ad-input-bg); }
    .perm-module-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 18px; cursor: pointer; user-select: none; background: var(--ad-input-bg); }
    .perm-module-header:hover { background: var(--ad-bg-hover); }
    .perm-module-body { padding: 14px 18px; background: var(--ad-bg-card); border-top: 1px solid var(--ad-border); }
    .perm-check-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 10px; }
    .perm-check { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid var(--ad-border); background: var(--ad-input-bg); border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 600; color: var(--ad-text-muted); transition: all 0.15s; }
    .perm-check:hover { border-color: #6366F1; color: var(--ad-text); }
    .perm-check:has(input:checked) { border-color: #6366F1; background: rgba(99, 102, 241, 0.1); color: #6366F1; }

    .info-callout { background: rgba(99, 102, 241, 0.08); border: 1px solid rgba(99, 102, 241, 0.25); border-radius: 12px; padding: 14px 18px; display: flex; gap: 12px; align-items: center; }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-user-shield text-indigo"></i> Administrator Onboarding Station</h1>
        <p class="mb-0 mt-1" style="font-size: 13px; color: var(--ad-text-muted);">
            Provision internal staff accounts with complete profile records, identity verification documents, and RBAC authorization templates.
        </p>
    </div>
    <a href="{{ route('admin.sub-admins.index') }}" class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
        <i class="fas fa-arrow-left"></i> Staff Directory
    </a>
</div>

{{-- ── WIZARD PROGRESS ── --}}
<div class="wizard-steps">
    <div class="wizard-step is-active" id="wizStep1" onclick="goToStep1()">
        <span class="wizard-step__num">1</span>
        <div>
            <div>Employment & Profile Records</div>
            <div style="font-size: 11px; opacity: 0.8;">Personal details, department & documents</div>
        </div>
    </div>
    <div class="wizard-step" id="wizStep2" onclick="goToStep2()">
        <span class="wizard-step__num">2</span>
        <div>
            <div>Role Assignment & Module RBAC</div>
            <div style="font-size: 11px; opacity: 0.8;">Preset assignment & granular permissions</div>
        </div>
    </div>
</div>

<form method="POST" action="{{ route('admin.sub-admins.store') }}" enctype="multipart/form-data" id="onboardForm">
    @csrf

    {{-- ═══════════════════════════════════════════════════════════════════════
         STEP 1: EMPLOYMENT & PROFILE RECORDS
         ═══════════════════════════════════════════════════════════════════════ --}}
    <div id="step1">
        {{-- Section: Personal & Account Identity --}}
        <div class="bento-box mb-4">
            <div class="bento-header">
                <span class="bento-title"><i class="fas fa-id-badge text-indigo"></i> Personal & Account Identity</span>
                <span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 rounded-pill" style="font-size: 11px;">Primary Credentials</span>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-md-6">
                    <label class="form-label">Full Name <span class="text-danger">*</span></label>
                    <input type="text" name="name" class="form-control @error('name') is-invalid @enderror" value="{{ old('name') }}" placeholder="e.g. Alexander Vance" required>
                    @error('name')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="col-md-6">
                    <label class="form-label">Official Work Email <span class="text-danger">*</span></label>
                    <input type="email" name="email" class="form-control @error('email') is-invalid @enderror" value="{{ old('email') }}" placeholder="e.g. a.vance@xsite.com" required>
                    @error('email')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="col-md-6">
                    <label class="form-label">Contact Phone Number</label>
                    <input type="text" name="phone" class="form-control" value="{{ old('phone') }}" placeholder="e.g. +1 555-019-2834">
                    <span class="form-hint">Direct telephone line for emergency operational alerts.</span>
                </div>
                <div class="col-md-6">
                    <label class="form-label">Profile Avatar / Photo</label>
                    <input type="file" name="avatar_file" class="form-control" accept="image/*">
                    <span class="form-hint">Accepted: JPG, PNG, WebP (Max 5MB).</span>
                </div>
            </div>

            <div class="info-callout">
                <i class="fas fa-key text-indigo fs-5"></i>
                <div style="font-size: 12.5px; color: var(--ad-text); line-height: 1.5;">
                    <strong>Automated Secure Provisioning:</strong> A high-entropy 12-character temporary password will be generated upon creation and displayed once. The newly onboarded administrator will be automatically required to set their permanent password upon their initial dashboard sign-in.
                </div>
            </div>
        </div>

        {{-- Section: Professional & Employment Details --}}
        <div class="bento-box mb-4">
            <div class="bento-header">
                <span class="bento-title"><i class="fas fa-briefcase text-success"></i> Professional & Departmental Assignment</span>
            </div>

            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label">Job Title / Designation</label>
                    <input type="text" name="job_title" class="form-control" value="{{ old('job_title') }}" placeholder="e.g. Lead Operations Specialist">
                </div>
                <div class="col-md-6">
                    <label class="form-label">Department / Unit</label>
                    <select name="department" class="form-select">
                        <option value="">Select Department...</option>
                        <option value="Operations & Logistics" {{ old('department') === 'Operations & Logistics' ? 'selected' : '' }}>Operations & Logistics</option>
                        <option value="Compliance & KYC Verification" {{ old('department') === 'Compliance & KYC Verification' ? 'selected' : '' }}>Compliance & KYC Verification</option>
                        <option value="Financial Accounting & Payouts" {{ old('department') === 'Financial Accounting & Payouts' ? 'selected' : '' }}>Financial Accounting & Payouts</option>
                        <option value="Product Catalog & Moderation" {{ old('department') === 'Product Catalog & Moderation' ? 'selected' : '' }}>Product Catalog & Moderation</option>
                        <option value="Customer Experience & Support" {{ old('department') === 'Customer Experience & Support' ? 'selected' : '' }}>Customer Experience & Support</option>
                        <option value="Platform Security & Governance" {{ old('department') === 'Platform Security & Governance' ? 'selected' : '' }}>Platform Security & Governance</option>
                    </select>
                </div>
            </div>
        </div>

        {{-- Section: Identity Verification & Emergency Contact --}}
        <div class="bento-box mb-4">
            <div class="bento-header">
                <span class="bento-title"><i class="fas fa-file-shield text-warning"></i> Verification Documents & Emergency Record</span>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-md-4">
                    <label class="form-label">Government ID Type</label>
                    <select name="gov_id_type" class="form-select">
                        <option value="">Select Document Type...</option>
                        <option value="National ID Card (NID)" {{ old('gov_id_type') === 'National ID Card (NID)' ? 'selected' : '' }}>National ID Card (NID)</option>
                        <option value="Passport" {{ old('gov_id_type') === 'Passport' ? 'selected' : '' }}>Passport</option>
                        <option value="Driver's License" {{ old('gov_id_type') === 'Driver\'s License' ? 'selected' : '' }}>Driver's License</option>
                        <option value="Tax Identification (TIN)" {{ old('gov_id_type') === 'Tax Identification (TIN)' ? 'selected' : '' }}>Tax Identification (TIN)</option>
                    </select>
                </div>
                <div class="col-md-4">
                    <label class="form-label">ID / Document Number</label>
                    <input type="text" name="gov_id_number" class="form-control" value="{{ old('gov_id_number') }}" placeholder="e.g. 5928174920">
                </div>
                <div class="col-md-4">
                    <label class="form-label">Upload Verification Document</label>
                    <input type="file" name="document_file" class="form-control" accept=".pdf,.jpg,.jpeg,.png">
                    <span class="form-hint">Accepted: PDF, JPG, PNG (Max 10MB).</span>
                </div>
            </div>

            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label">Emergency Contact Name</label>
                    <input type="text" name="emergency_contact_name" class="form-control" value="{{ old('emergency_contact_name') }}" placeholder="e.g. Eleanor Vance (Spouse)">
                </div>
                <div class="col-md-6">
                    <label class="form-label">Emergency Contact Phone</label>
                    <input type="text" name="emergency_contact_phone" class="form-control" value="{{ old('emergency_contact_phone') }}" placeholder="e.g. +1 555-019-4921">
                </div>
                <div class="col-12">
                    <label class="form-label">Internal Staff Notes / Background</label>
                    <textarea name="notes" rows="2" class="form-control" placeholder="Internal remarks regarding onboarding, background checks, or authorization tier...">{{ old('notes') }}</textarea>
                </div>
            </div>
        </div>

        <div class="d-flex justify-content-end mb-5">
            <button type="button" class="btn btn-primary px-4 py-2 fw-bold d-flex align-items-center gap-2" onclick="goToStep2()">
                Next: Role Assignment & Permissions <i class="fas fa-arrow-right"></i>
            </button>
        </div>
    </div>

    {{-- ═══════════════════════════════════════════════════════════════════════
         STEP 2: ROLE ASSIGNMENT & GRANULAR RBAC MATRIX
         ═══════════════════════════════════════════════════════════════════════ --}}
    <div id="step2" style="display: none;">
        {{-- Preset Selection Toolbar --}}
        <div class="bento-box mb-4">
            <div class="bento-header">
                <div>
                    <span class="bento-title"><i class="fas fa-wand-magic-sparkles text-indigo"></i> Role Assignment Template</span>
                    <div style="font-size: 12px; color: var(--ad-text-muted); margin-top: 4px;">
                        Select a standard system preset or dynamic custom role to automatically populate the permissions matrix below.
                    </div>
                </div>
                <input type="hidden" name="assigned_role" id="assignedRoleInput" value="{{ request('preset', 'manager') }}">
            </div>

            <div class="row g-3 mb-3">
                @foreach($allRoles as $rKey => $role)
                <div class="col-md-4 col-sm-6">
                    <div class="role-select-card {{ request('preset', 'manager') === $rKey ? 'active' : '' }}" id="roleCard_{{ $rKey }}" onclick="selectRolePreset('{{ $rKey }}')">
                        <div class="role-icon" style="background: rgba(99,102,241,0.12); color: #818CF8;">
                            <i class="fas fa-shield-halved"></i>
                        </div>
                        <div style="flex: 1; min-width: 0;">
                            <div class="fw-bold text-truncate" style="font-size: 13px; color: var(--ad-text);">{{ $role['label'] }}</div>
                            <div class="text-muted text-truncate" style="font-size: 11px;">
                                {{ count($role['permissions'] ?? []) }} modules granted
                            </div>
                        </div>
                        <i class="fas fa-check-circle text-indigo {{ request('preset', 'manager') === $rKey ? '' : 'd-none' }}" id="check_{{ $rKey }}"></i>
                    </div>
                </div>
                @endforeach
            </div>

            <div class="d-flex justify-content-between align-items-center pt-2">
                <span class="text-muted small">You can fine-tune or customize any specific module checkboxes below after applying a template.</span>
                <div class="d-flex gap-2">
                    <button type="button" class="btn btn-sm btn-outline-secondary py-1 px-3" style="font-size: 11.5px;" onclick="grantAllModules()">Grant All</button>
                    <button type="button" class="btn btn-sm btn-outline-secondary py-1 px-3" style="font-size: 11.5px;" onclick="clearAllModules()">Clear All</button>
                </div>
            </div>
        </div>

        {{-- Granular Permissions Accordions --}}
        <div class="bento-box mb-4">
            <div class="bento-header">
                <span class="bento-title"><i class="fas fa-list-check text-success"></i> Granular Module Authorization Matrix (15 Domains)</span>
                <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill" style="font-size: 11px;">Principle of Least Privilege</span>
            </div>

            @foreach($modules as $mod => $actions)
            <div class="perm-module-card">
                <div class="perm-module-header" onclick="toggleAccordion('mod_{{ $mod }}')">
                    <div class="d-flex align-items-center gap-2">
                        <i class="fas fa-chevron-right text-muted transition-icon" id="chevron_mod_{{ $mod }}" style="font-size: 11px;"></i>
                        <span class="fw-bold" style="font-size: 13px; color: var(--ad-text);">
                            {{ ucfirst(str_replace('_', ' ', $mod)) }}
                        </span>
                        <span class="text-muted" style="font-size: 11px;">({{ count($actions) }} capabilities)</span>
                    </div>
                    <div class="form-check form-switch m-0" onclick="event.stopPropagation();">
                        <input class="form-check-input" type="checkbox" onchange="toggleModuleGroup(this, '{{ $mod }}')">
                    </div>
                </div>
                <div class="perm-module-body" id="mod_{{ $mod }}" style="display: none;">
                    <div class="perm-check-grid">
                        @foreach($actions as $action)
                        <label class="perm-check" for="p_{{ $mod }}_{{ $action }}">
                            <input class="form-check-input perm-box-{{ $mod }} perm-master-box" type="checkbox" name="permissions[{{ $mod }}][]" value="{{ $action }}" id="p_{{ $mod }}_{{ $action }}" data-mod="{{ $mod }}" data-act="{{ $action }}">
                            <span>{{ ucfirst($action) }}</span>
                        </label>
                        @endforeach
                    </div>
                </div>
            </div>
            @endforeach
        </div>

        <div class="d-flex justify-content-between align-items-center mb-5">
            <button type="button" class="btn btn-outline-secondary px-4 py-2 fw-bold" onclick="goToStep1()">
                <i class="fas fa-arrow-left me-1"></i> Back to Profile Records
            </button>
            <button type="submit" class="btn btn-primary px-5 py-2 fw-bold d-flex align-items-center gap-2">
                <i class="fas fa-user-check"></i> Complete Administrator Onboarding
            </button>
        </div>
    </div>
</form>

@push('scripts')
<script>
    const ROLE_MAP = @json($allRoles);

    function goToStep1() {
        document.getElementById('step1').style.display = 'block';
        document.getElementById('step2').style.display = 'none';
        document.getElementById('wizStep1').className = 'wizard-step is-active';
        document.getElementById('wizStep2').className = 'wizard-step';
    }

    function goToStep2() {
        // Validate required Step 1 fields before advancing
        const nameInput = document.querySelector('input[name="name"]');
        const emailInput = document.querySelector('input[name="email"]');
        if (!nameInput.value.trim() || !emailInput.value.trim()) {
            alert('Please fill in the required Full Name and Official Work Email before proceeding.');
            if (!nameInput.value.trim()) nameInput.focus();
            else emailInput.focus();
            return;
        }

        document.getElementById('step1').style.display = 'none';
        document.getElementById('step2').style.display = 'block';
        document.getElementById('wizStep1').className = 'wizard-step is-done';
        document.getElementById('wizStep2').className = 'wizard-step is-active';
    }

    function toggleAccordion(id) {
        const body = document.getElementById(id);
        const chevron = document.getElementById('chevron_' + id);
        if (body.style.display === 'none') {
            body.style.display = 'block';
            if (chevron) chevron.style.transform = 'rotate(90deg)';
        } else {
            body.style.display = 'none';
            if (chevron) chevron.style.transform = 'rotate(0deg)';
        }
    }

    function toggleModuleGroup(masterSwitch, mod) {
        const boxes = document.querySelectorAll('.perm-box-' + mod);
        boxes.forEach(b => b.checked = masterSwitch.checked);
        // If turning on, expand the accordion so the user sees granted capabilities
        if (masterSwitch.checked) {
            const body = document.getElementById('mod_' + mod);
            const chevron = document.getElementById('chevron_mod_' + mod);
            if (body) body.style.display = 'block';
            if (chevron) chevron.style.transform = 'rotate(90deg)';
        }
    }

    function grantAllModules() {
        document.querySelectorAll('.perm-master-box').forEach(b => b.checked = true);
        document.querySelectorAll('.form-check-input[type="checkbox"]').forEach(b => b.checked = true);
    }

    function clearAllModules() {
        document.querySelectorAll('.perm-master-box').forEach(b => b.checked = false);
        document.querySelectorAll('.form-check-input[type="checkbox"]').forEach(b => b.checked = false);
    }

    function selectRolePreset(roleKey) {
        document.getElementById('assignedRoleInput').value = roleKey;

        // Visual selection indicator
        document.querySelectorAll('.role-select-card').forEach(card => card.classList.remove('active'));
        document.querySelectorAll('.role-select-card .fa-check-circle').forEach(icon => icon.classList.add('d-none'));

        const card = document.getElementById('roleCard_' + roleKey);
        const icon = document.getElementById('check_' + roleKey);
        if (card) card.classList.add('active');
        if (icon) icon.classList.remove('d-none');

        // Clear all boxes first
        clearAllModules();

        // Apply role permissions
        const role = ROLE_MAP[roleKey];
        if (role && role.permissions) {
            Object.keys(role.permissions).forEach(mod => {
                const actions = role.permissions[mod];
                if (Array.isArray(actions)) {
                    actions.forEach(act => {
                        const box = document.getElementById('p_' + mod + '_' + act);
                        if (box) box.checked = true;
                    });
                }
            });
        }
    }

    // Auto-apply initial selected role preset on page load
    document.addEventListener('DOMContentLoaded', function() {
        const initialPreset = "{{ request('preset', 'manager') }}";
        if (initialPreset && ROLE_MAP[initialPreset]) {
            selectRolePreset(initialPreset);
        }
    });
</script>
@endpush

@endsection
