@extends('layouts.admin')
@section('page_title', 'Role Matrix & Access Control')

@push('styles')
<style>
    .kpi-stat-card {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 16px;
        padding: 18px 20px;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .kpi-stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(0,0,0,0.06);
    }
    .role-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
        gap: 20px;
    }
    .role-card {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        border-radius: 18px;
        padding: 22px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        height: 100%;
        position: relative;
    }
    .role-card:hover {
        transform: translateY(-3px);
        border-color: var(--ad-accent);
        box-shadow: 0 10px 25px rgba(0,0,0,0.08);
    }
    .role-card.custom-role {
        border-color: rgba(99, 102, 241, 0.35);
        background: linear-gradient(180deg, var(--ad-bg-card) 0%, rgba(99, 102, 241, 0.02) 100%);
    }
    .role-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 8px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    .role-badge.indigo { background: rgba(99, 102, 241, 0.12); color: #818CF8; border: 1px solid rgba(99, 102, 241, 0.25); }
    .role-badge.amber  { background: rgba(245, 158, 11, 0.12); color: #F59E0B; border: 1px solid rgba(245, 158, 11, 0.25); }
    .role-badge.emerald{ background: rgba(16, 185, 129, 0.12); color: #10B981; border: 1px solid rgba(16, 185, 129, 0.25); }
    .role-badge.cyan   { background: rgba(6, 182, 212, 0.12); color: #22D3EE; border: 1px solid rgba(6, 182, 212, 0.25); }
    .role-badge.blue   { background: rgba(59, 130, 246, 0.12); color: #60A5FA; border: 1px solid rgba(59, 130, 246, 0.25); }
    .role-badge.red    { background: rgba(239, 68, 68, 0.12); color: #EF4444; border: 1px solid rgba(239, 68, 68, 0.25); }
    .role-badge.purple { background: rgba(168, 85, 247, 0.12); color: #C084FC; border: 1px solid rgba(168, 85, 247, 0.25); }

    .module-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 6px;
        padding: 3px 8px;
        font-size: 11px;
        color: var(--ad-text);
        margin: 2px;
    }
    .modal-perm-section {
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        padding: 14px 16px;
        margin-bottom: 12px;
    }
    .modal-perm-title {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--ad-text);
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
    }
    .modal-perm-checks {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
    }
</style>
@endpush

@section('admin_content')

{{-- ── Top Action Bar ── --}}
<div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
    <div>
        <h1 class="m-0 fw-bold d-flex align-items-center gap-2" style="font-size: 20px; color: var(--ad-text);">
            <i class="fas fa-shield-halved text-indigo"></i> Role Matrix & Access Control
        </h1>
        <p class="m-0 text-muted mt-1" style="font-size: 12.5px;">
            Dynamic RBAC role definitions with granular module authorization. Assign built-in presets or define custom enterprise roles.
        </p>
    </div>
    <div class="d-flex flex-wrap gap-2">
        <a href="{{ route('admin.sub-admins.index') }}" class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
            <i class="fas fa-arrow-left"></i> Staff Directory
        </a>
        <a href="{{ route('admin.sub-admins.create') }}" class="btn btn-outline-primary btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
            <i class="fas fa-user-plus"></i> Add Administrator
        </a>
        <button type="button" class="btn btn-primary btn-sm d-flex align-items-center gap-2 px-3 fw-bold" data-bs-toggle="modal" data-bs-target="#createRoleModal">
            <i class="fas fa-plus-circle"></i> Create Custom Role
        </button>
    </div>
</div>

{{-- ── KPI Summary Bar ── --}}
<div class="row g-3 mb-4">
    <div class="col-6 col-md-3">
        <div class="kpi-stat-card">
            <div class="text-muted small fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.5px;">Total Defined Roles</div>
            <div class="d-flex align-items-center justify-content-between mt-2">
                <span class="fs-4 fw-bold" style="color: var(--ad-text);">{{ count($presets) + count($customRoles) }}</span>
                <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2 py-1" style="font-size: 11px;">RBAC Matrix</span>
            </div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="kpi-stat-card">
            <div class="text-muted small fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.5px;">System Presets</div>
            <div class="d-flex align-items-center justify-content-between mt-2">
                <span class="fs-4 fw-bold" style="color: var(--ad-text);">{{ count($presets) }}</span>
                <span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle rounded-pill px-2 py-1" style="font-size: 11px;">Core Standards</span>
            </div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="kpi-stat-card">
            <div class="text-muted small fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.5px;">Custom Dynamic Roles</div>
            <div class="d-flex align-items-center justify-content-between mt-2">
                <span class="fs-4 fw-bold text-indigo">{{ count($customRoles) }}</span>
                <span class="badge bg-indigo-subtle text-indigo border border-indigo-subtle rounded-pill px-2 py-1" style="font-size: 11px;">Enterprise</span>
            </div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="kpi-stat-card">
            <div class="text-muted small fw-bold text-uppercase" style="font-size: 11px; letter-spacing: 0.5px;">Active Staff Enrolled</div>
            <div class="d-flex align-items-center justify-content-between mt-2">
                <span class="fs-4 fw-bold text-success">{{ $activeStaffCount }}</span>
                <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-1" style="font-size: 11px;">Sub-Admins</span>
            </div>
        </div>
    </div>
</div>

{{-- ── SECTION 1: CUSTOM ENTERPRISE ROLES ── --}}
<div class="mb-5">
    <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
            <h5 class="fw-bold mb-1" style="color: var(--ad-text); font-size: 16px;">
                <i class="fas fa-sparkles text-warning me-1"></i> Custom Administrative Roles
            </h5>
            <p class="text-muted m-0" style="font-size: 12px;">Dynamic roles defined tailored to your enterprise operational needs.</p>
        </div>
        @if(count($customRoles) > 0)
        <button type="button" class="btn btn-outline-primary btn-sm fw-bold" data-bs-toggle="modal" data-bs-target="#createRoleModal">
            <i class="fas fa-plus me-1"></i> New Role
        </button>
        @endif
    </div>

    @if(count($customRoles) > 0)
    <div class="role-grid">
        @foreach($customRoles as $key => $role)
        <div class="role-card custom-role">
            <div>
                <div class="d-flex align-items-center justify-content-between mb-3">
                    <span class="role-badge {{ $role['badge'] ?? 'indigo' }}">
                        <i class="fas fa-certificate"></i> {{ strtoupper($key) }}
                    </span>
                    <div class="d-flex align-items-center gap-2">
                        <span class="badge bg-indigo-subtle text-indigo rounded-pill px-2 py-1" style="font-size: 10px;">Custom Role</span>
                        <span class="text-muted" style="font-size: 11px;">{{ count($role['permissions'] ?? []) }} modules</span>
                    </div>
                </div>

                <h3 class="fw-bold mb-2" style="font-size: 16px; color: var(--ad-text);">{{ $role['label'] }}</h3>

                <div class="mb-3">
                    <div class="small fw-bold text-uppercase mb-2" style="font-size: 10px; letter-spacing: 0.8px; color: var(--ad-text-muted);">
                        Authorized Modules & Actions:
                    </div>
                    <div class="d-flex flex-wrap">
                        @forelse($role['permissions'] ?? [] as $mod => $actions)
                        <span class="module-pill">
                            <strong>{{ ucfirst(str_replace('_', ' ', $mod)) }}</strong>
                            <span class="text-muted" style="font-size: 9.5px;">({{ is_array($actions) ? implode(',', $actions) : $actions }})</span>
                        </span>
                        @empty
                        <span class="text-muted small fst-italic">No specific module actions granted</span>
                        @endforelse
                    </div>
                </div>
            </div>

            <div class="pt-3 border-top d-flex flex-column gap-2" style="border-color: var(--ad-border) !important;">
                <a href="{{ route('admin.sub-admins.create', ['preset' => $key]) }}" class="btn btn-primary btn-sm w-100 fw-bold">
                    <i class="fas fa-user-plus me-1"></i> Provision Staff with this Role
                </a>
                <div class="d-flex gap-2">
                    <button type="button" class="btn btn-outline-secondary btn-sm flex-grow-1 fw-bold"
                            onclick="openEditRoleModal('{{ $key }}', '{{ addslashes($role['label']) }}', '{{ $role['badge'] ?? 'indigo' }}', {{ json_encode($role['permissions'] ?? []) }})">
                        <i class="fas fa-edit me-1"></i> Edit Role
                    </button>
                    <form method="POST" action="{{ route('admin.roles.destroy', $key) }}" onsubmit="return confirm('Delete custom role \'{{ $role['label'] }}\'? Staff assigned this role will retain their current individual permissions.');" class="m-0">
                        @csrf
                        @method('DELETE')
                        <button type="submit" class="btn btn-outline-danger btn-sm px-3 fw-bold" title="Delete Role">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </form>
                </div>
            </div>
        </div>
        @endforeach
    </div>
    @else
    <div class="p-4 rounded-4 text-center" style="background: var(--ad-bg-card); border: 1px dashed var(--ad-border);">
        <div class="mb-2">
            <i class="fas fa-shield-cat text-muted" style="font-size: 32px;"></i>
        </div>
        <h6 class="fw-bold mb-1" style="color: var(--ad-text);">No Custom Roles Created Yet</h6>
        <p class="text-muted small mb-3">Create custom administrative roles with tailored module permissions to delegate exact operational capabilities.</p>
        <button type="button" class="btn btn-primary btn-sm fw-bold px-3 py-2" data-bs-toggle="modal" data-bs-target="#createRoleModal">
            <i class="fas fa-plus-circle me-1"></i> Create Your First Custom Role
        </button>
    </div>
    @endif
</div>

{{-- ── SECTION 2: SYSTEM PRESET ROLES ── --}}
<div class="mb-4">
    <div class="mb-3">
        <h5 class="fw-bold mb-1" style="color: var(--ad-text); font-size: 16px;">
            <i class="fas fa-cube text-primary me-1"></i> Core System Presets
        </h5>
        <p class="text-muted m-0" style="font-size: 12px;">Pre-configured industry-standard authorization profiles designed for digital ecommerce marketplace operations.</p>
    </div>

    <div class="role-grid">
        @foreach($presets as $key => $preset)
        <div class="role-card">
            <div>
                <div class="d-flex align-items-center justify-content-between mb-3">
                    <span class="role-badge {{ $preset['badge'] }}">
                        <i class="fas fa-key"></i> {{ strtoupper($key) }}
                    </span>
                    <span class="text-muted" style="font-size: 11px;">{{ count($preset['permissions']) }} modules granted</span>
                </div>

                <h3 class="fw-bold mb-2" style="font-size: 16px; color: var(--ad-text);">{{ $preset['label'] }}</h3>

                <div class="mb-3">
                    <div class="small fw-bold text-uppercase mb-2" style="font-size: 10px; letter-spacing: 0.8px; color: var(--ad-text-muted);">
                        Authorized Modules & Actions:
                    </div>
                    <div class="d-flex flex-wrap">
                        @foreach($preset['permissions'] as $mod => $actions)
                        <span class="module-pill">
                            <strong>{{ ucfirst(str_replace('_', ' ', $mod)) }}</strong>
                            <span class="text-muted" style="font-size: 9.5px;">({{ implode(',', (array)$actions) }})</span>
                        </span>
                        @endforeach
                    </div>
                </div>
            </div>

            <div class="pt-3 border-top" style="border-color: var(--ad-border) !important;">
                <a href="{{ route('admin.sub-admins.create', ['preset' => $key]) }}" class="btn btn-outline-primary btn-sm w-100 fw-bold">
                    <i class="fas fa-user-plus me-1"></i> Provision Staff with this Role
                </a>
            </div>
        </div>
        @endforeach
    </div>
</div>

{{-- ═══════════════════════════════════════════════════════════════════════════
     CREATE ROLE MODAL
     ═══════════════════════════════════════════════════════════════════════════ --}}
<div class="modal fade" id="createRoleModal" tabindex="-1" aria-labelledby="createRoleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content" style="background: var(--ad-modal-bg, var(--ad-bg-card)); border: 1px solid var(--ad-border); border-radius: 20px;">
            <div class="modal-header border-bottom" style="border-color: var(--ad-border) !important; padding: 18px 24px;">
                <div>
                    <h5 class="modal-title fw-bold m-0" id="createRoleModalLabel" style="color: var(--ad-text); font-size: 17px;">
                        <i class="fas fa-plus-circle text-primary me-2"></i> Create Custom Enterprise Role
                    </h5>
                    <p class="text-muted m-0 mt-1" style="font-size: 12px;">Define a reusable role template with granular module-level authorization.</p>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form method="POST" action="{{ route('admin.roles.store') }}" id="createRoleForm">
                @csrf
                <div class="modal-body p-4">
                    <div class="row g-3 mb-4">
                        <div class="col-md-5">
                            <label class="form-label fw-bold small" style="color: var(--ad-text);">Role Identifier / Slug <span class="text-danger">*</span></label>
                            <input type="text" name="key" class="form-control form-control-sm" placeholder="e.g. dispute_agent" required pattern="[a-zA-Z0-9_-]+" title="Letters, numbers, underscores and dashes only">
                            <div class="text-muted" style="font-size: 11px; margin-top: 4px;">Unique technical key (lowercase, e.g. risk_analyst)</div>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-bold small" style="color: var(--ad-text);">Display Title <span class="text-danger">*</span></label>
                            <input type="text" name="label" class="form-control form-control-sm" placeholder="e.g. Dispute Resolution Lead" required>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label fw-bold small" style="color: var(--ad-text);">Badge Color</label>
                            <select name="badge" class="form-select form-select-sm">
                                <option value="indigo" selected>Indigo (Blue-Violet)</option>
                                <option value="amber">Amber (Warning)</option>
                                <option value="emerald">Emerald (Green)</option>
                                <option value="cyan">Cyan (Teal)</option>
                                <option value="blue">Blue (Sky)</option>
                                <option value="red">Red (Critical)</option>
                                <option value="purple">Purple (Royal)</option>
                            </select>
                        </div>
                    </div>

                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <span class="fw-bold small text-uppercase" style="letter-spacing: 0.8px; color: var(--ad-text);">
                            <i class="fas fa-list-check text-indigo me-1"></i> Granular Module Permissions
                        </span>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-outline-secondary py-1 px-2" style="font-size: 11px;" onclick="toggleAllCheckboxes('#createRoleModal', true)">Select All</button>
                            <button type="button" class="btn btn-sm btn-outline-secondary py-1 px-2" style="font-size: 11px;" onclick="toggleAllCheckboxes('#createRoleModal', false)">Clear All</button>
                        </div>
                    </div>

                    <div class="perm-container" style="max-height: 380px; overflow-y: auto; padding-right: 6px;">
                        @foreach($modules as $mod => $actions)
                        <div class="modal-perm-section">
                            <div class="modal-perm-title">
                                <span><i class="fas fa-layer-group text-muted me-1"></i> {{ ucfirst(str_replace('_', ' ', $mod)) }}</span>
                                <div class="form-check form-switch m-0" style="font-size: 12px;">
                                    <input class="form-check-input" type="checkbox" onchange="toggleModuleCheckboxes(this, 'create_{{ $mod }}')">
                                    <label class="form-check-label text-muted" style="font-size: 11px;">All</label>
                                </div>
                            </div>
                            <div class="modal-perm-checks create_{{ $mod }}">
                                @foreach($actions as $action)
                                <div class="form-check" style="min-width: 110px;">
                                    <input class="form-check-input" type="checkbox" name="permissions[{{ $mod }}][]" value="{{ $action }}" id="cp_{{ $mod }}_{{ $action }}">
                                    <label class="form-check-label small" for="cp_{{ $mod }}_{{ $action }}" style="color: var(--ad-text); font-size: 12px;">
                                        {{ ucfirst($action) }}
                                    </label>
                                </div>
                                @endforeach
                            </div>
                        </div>
                        @endforeach
                    </div>
                </div>
                <div class="modal-footer border-top" style="border-color: var(--ad-border) !important; padding: 14px 24px;">
                    <button type="button" class="btn btn-outline-secondary btn-sm px-3" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-primary btn-sm px-4 fw-bold">
                        <i class="fas fa-save me-1"></i> Save Custom Role
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

{{-- ═══════════════════════════════════════════════════════════════════════════
     EDIT ROLE MODAL
     ═══════════════════════════════════════════════════════════════════════════ --}}
<div class="modal fade" id="editRoleModal" tabindex="-1" aria-labelledby="editRoleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content" style="background: var(--ad-modal-bg, var(--ad-bg-card)); border: 1px solid var(--ad-border); border-radius: 20px;">
            <div class="modal-header border-bottom" style="border-color: var(--ad-border) !important; padding: 18px 24px;">
                <div>
                    <h5 class="modal-title fw-bold m-0" id="editRoleModalLabel" style="color: var(--ad-text); font-size: 17px;">
                        <i class="fas fa-edit text-primary me-2"></i> Edit Custom Enterprise Role
                    </h5>
                    <p class="text-muted m-0 mt-1" style="font-size: 12px;">Modify role label, visual badge, and granted module privileges.</p>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form method="POST" action="" id="editRoleForm">
                @csrf
                @method('PUT')
                <div class="modal-body p-4">
                    <div class="row g-3 mb-4">
                        <div class="col-md-5">
                            <label class="form-label fw-bold small" style="color: var(--ad-text);">Role Identifier / Key</label>
                            <input type="text" id="edit_key_display" class="form-control form-control-sm" readonly style="background: var(--ad-input-bg); opacity: 0.8;">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-bold small" style="color: var(--ad-text);">Display Title <span class="text-danger">*</span></label>
                            <input type="text" name="label" id="edit_label" class="form-control form-control-sm" required>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label fw-bold small" style="color: var(--ad-text);">Badge Color</label>
                            <select name="badge" id="edit_badge" class="form-select form-select-sm">
                                <option value="indigo">Indigo (Blue-Violet)</option>
                                <option value="amber">Amber (Warning)</option>
                                <option value="emerald">Emerald (Green)</option>
                                <option value="cyan">Cyan (Teal)</option>
                                <option value="blue">Blue (Sky)</option>
                                <option value="red">Red (Critical)</option>
                                <option value="purple">Purple (Royal)</option>
                            </select>
                        </div>
                    </div>

                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <span class="fw-bold small text-uppercase" style="letter-spacing: 0.8px; color: var(--ad-text);">
                            <i class="fas fa-list-check text-indigo me-1"></i> Granular Module Permissions
                        </span>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-outline-secondary py-1 px-2" style="font-size: 11px;" onclick="toggleAllCheckboxes('#editRoleModal', true)">Select All</button>
                            <button type="button" class="btn btn-sm btn-outline-secondary py-1 px-2" style="font-size: 11px;" onclick="toggleAllCheckboxes('#editRoleModal', false)">Clear All</button>
                        </div>
                    </div>

                    <div class="perm-container" style="max-height: 380px; overflow-y: auto; padding-right: 6px;">
                        @foreach($modules as $mod => $actions)
                        <div class="modal-perm-section">
                            <div class="modal-perm-title">
                                <span><i class="fas fa-layer-group text-muted me-1"></i> {{ ucfirst(str_replace('_', ' ', $mod)) }}</span>
                                <div class="form-check form-switch m-0" style="font-size: 12px;">
                                    <input class="form-check-input" type="checkbox" onchange="toggleModuleCheckboxes(this, 'edit_{{ $mod }}')">
                                    <label class="form-check-label text-muted" style="font-size: 11px;">All</label>
                                </div>
                            </div>
                            <div class="modal-perm-checks edit_{{ $mod }}">
                                @foreach($actions as $action)
                                <div class="form-check" style="min-width: 110px;">
                                    <input class="form-check-input edit-perm-input" type="checkbox" name="permissions[{{ $mod }}][]" value="{{ $action }}" id="ep_{{ $mod }}_{{ $action }}" data-module="{{ $mod }}" data-action="{{ $action }}">
                                    <label class="form-check-label small" for="ep_{{ $mod }}_{{ $action }}" style="color: var(--ad-text); font-size: 12px;">
                                        {{ ucfirst($action) }}
                                    </label>
                                </div>
                                @endforeach
                            </div>
                        </div>
                        @endforeach
                    </div>
                </div>
                <div class="modal-footer border-top" style="border-color: var(--ad-border) !important; padding: 14px 24px;">
                    <button type="button" class="btn btn-outline-secondary btn-sm px-3" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-primary btn-sm px-4 fw-bold">
                        <i class="fas fa-save me-1"></i> Update Role
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

@push('scripts')
<script>
    function toggleAllCheckboxes(modalSelector, state) {
        const modal = document.querySelector(modalSelector);
        if (!modal) return;
        const boxes = modal.querySelectorAll('.modal-perm-checks input[type=checkbox]');
        boxes.forEach(b => b.checked = state);
    }

    function toggleModuleCheckboxes(masterToggle, containerClass) {
        const container = document.querySelector('.' + containerClass);
        if (!container) return;
        const boxes = container.querySelectorAll('input[type=checkbox]');
        boxes.forEach(b => b.checked = masterToggle.checked);
    }

    function openEditRoleModal(key, label, badge, permissions) {
        const form = document.getElementById('editRoleForm');
        form.action = "{{ url('/admin/roles') }}/" + key;
        document.getElementById('edit_key_display').value = key;
        document.getElementById('edit_label').value = label;
        document.getElementById('edit_badge').value = badge || 'indigo';

        // Clear existing checks
        document.querySelectorAll('.edit-perm-input').forEach(input => input.checked = false);

        // Check appropriate boxes based on permissions
        if (permissions && typeof permissions === 'object') {
            Object.keys(permissions).forEach(mod => {
                const actions = permissions[mod];
                if (Array.isArray(actions)) {
                    actions.forEach(action => {
                        const el = document.getElementById('ep_' + mod + '_' + action);
                        if (el) el.checked = true;
                    });
                }
            });
        }

        const modal = new bootstrap.Modal(document.getElementById('editRoleModal'));
        modal.show();
    }
</script>
@endpush

@endsection
