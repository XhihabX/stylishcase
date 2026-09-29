@extends('layouts.admin')
@section('page_title', 'Edit Administrator')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    
    /* ── BUTTONS ── */
    .neo-btn-primary { background: linear-gradient(135deg, #4F46E5, #7C3AED); color: #fff !important; border: none; padding: 10px 20px; border-radius: 12px; font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; }
    .neo-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(99,102,241,0.4); color: #fff !important; }
    .neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 13px; font-weight: 600; padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap:8px; text-decoration: none; }
    .neo-btn-outline:hover { background: var(--ad-bg-hover); color: var(--ad-text); border-color: var(--ad-border-focus); }
    .neo-btn-danger { background: rgba(239,68,68,0.1); color: #EF4444; border: 1px solid rgba(239,68,68,0.25); padding: 10px 20px; border-radius: 12px; font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; text-decoration: none; }
    .neo-btn-danger:hover { background: rgba(239,68,68,0.2); color: #DC2626; }

    /* ── BENTO BOX ── */
    .bento-box { background: var(--ad-bg-card); border-radius: 24px; border: 1px solid var(--ad-border); box-shadow: var(--ad-shadow); padding: 24px; margin-bottom: 24px; position: relative; overflow: hidden; }
    .bento-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border); }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── FORMS ── */
    .form-control { background: var(--ad-input-bg); border: 1px solid var(--ad-input-border); color: var(--ad-text); border-radius: 10px; font-size: 13px; padding: 10px 14px; transition: all 0.2s; }
    .form-control:focus { background: var(--ad-bg-card); border-color: #6366F1; box-shadow: 0 0 0 4px rgba(99,102,241,0.15); color: var(--ad-text); }
    .form-label { font-size: 13px; font-weight: 600; color: var(--ad-text); margin-bottom: 8px; }
    .form-check-input { background-color: var(--ad-border); border-color: var(--ad-border); }
    .form-check-input:checked { background-color: #6366F1; border-color: #6366F1; }

    /* ── PERMISSION GRID ── */
    .perm-module-card { border:1px solid var(--ad-border); border-radius:14px; overflow:hidden; margin-bottom:16px; background: var(--ad-input-bg); transition: all 0.2s; }
    .perm-module-card:hover { border-color: var(--ad-border-focus); background: var(--ad-bg-hover); }
    .perm-module-header { display:flex; align-items:center; gap:12px; padding:16px 20px; cursor:pointer; user-select:none; }
    .perm-module-toggle { margin-left:auto; }
    .perm-module-body { padding:0 20px 20px 20px; display:none; }
    .perm-module-body.is-open { display:block; }
    .perm-check-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(140px,1fr)); gap:12px; margin-top:12px; }
    .perm-check { display:flex; align-items:center; gap:10px; padding:10px 14px; border:1px solid var(--ad-border); background: var(--ad-bg-card); border-radius:10px; cursor:pointer; transition:all 0.2s; font-size:12.5px; font-weight:600; color:var(--ad-text-muted); }
    .perm-check:hover { border-color:#6366F1; background:rgba(99,102,241,0.05); color:var(--ad-text); }
    .perm-check input[type=checkbox]:checked + span { color:#6366F1; font-weight: 700; }
    .perm-check:has(input:checked) { border-color:#6366F1; background:rgba(99,102,241,0.1); color:#6366F1; box-shadow: inset 0 0 0 1px rgba(99,102,241,0.3); }
    
    .form-switch .form-check-input { width: 36px; height: 20px; background-color: var(--ad-border); border-color: transparent; }
    .form-switch .form-check-input:checked { background-color: #10B981; }

    /* ── AUDIT TABLE ── */
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .neo-table th { font-size: 10px; font-weight: 700; color: var(--ad-table-th); text-transform: uppercase; letter-spacing: 1px; padding: 0 16px 12px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap; }
    .neo-table td { padding: 12px 16px; font-size: 12px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle; }
    .neo-table tbody tr:hover td { background: var(--ad-table-hover); }
    .neo-table tbody tr:last-child td { border-bottom: none; }
    .audit-action { font-family: monospace; font-size: 11px; background: var(--ad-input-bg); padding: 2px 6px; border-radius: 4px; color: var(--ad-text-muted); border: 1px solid var(--ad-border); }
    
    /* ── BADGES ── */
    .neo-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .neo-badge.red   { background: rgba(239,68,68,0.15); color: #EF4444; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }

    /* ── MODAL ── */
    .modal-content { background: var(--ad-modal-bg); border: 1px solid var(--ad-border); border-radius: 20px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
    .modal-header { border-bottom: 1px solid var(--ad-border); }
    .modal-footer { border-top: 1px solid var(--ad-border); }
    .modal-title { color: var(--ad-text); }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 style="font-size:20px;font-weight:800;color:var(--ad-text);margin:0;display:flex;align-items:center;gap:12px;">
            <i class="fas fa-user-pen text-indigo-400"></i> Edit Administrator Account & Roles
        </h1>
        <p class="mb-0 mt-1" style="font-size:13px;color:var(--ad-text-muted);">
            Managing: <strong style="color:var(--ad-text);">{{ $subAdmin->name }}</strong>
            @if($subAdmin->isSuspended())
                <span class="neo-badge red ms-2">Suspended</span>
            @endif
        </p>
    </div>
    <a href="{{ route('admin.sub-admins.index') }}" class="neo-btn-outline">
        <i class="fas fa-arrow-left"></i> Back
    </a>
</div>

<form method="POST" action="{{ route('admin.sub-admins.update', $subAdmin) }}">
    @csrf @method('PUT')

    <div class="row g-4">
        {{-- LEFT: Account + Permissions --}}
        <div class="col-lg-8">

            {{-- Account Details --}}
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-user text-indigo-400"></i> Account Details</span>
                </div>
                <div class="row g-4">
                    <div class="col-md-6">
                        <label class="form-label">Full Name <span class="text-danger">*</span></label>
                        <input type="text" name="name" class="form-control @error('name') is-invalid @enderror"
                               value="{{ old('name', $subAdmin->name) }}" required>
                        @error('name')<div class="invalid-feedback">{{ $message }}</div>@enderror
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Email Address <span class="text-danger">*</span></label>
                        <input type="email" name="email" class="form-control @error('email') is-invalid @enderror"
                               value="{{ old('email', $subAdmin->email) }}" required>
                        @error('email')<div class="invalid-feedback">{{ $message }}</div>@enderror
                    </div>
                </div>
                
                <div class="mt-4 pt-4 border-top d-flex gap-4 flex-wrap" style="font-size:13px;color:var(--ad-text-muted);border-color:var(--ad-border) !important;">
                    <span><i class="fas fa-clock me-1 text-emerald-400"></i> Created: <span style="color:var(--ad-text);">{{ $subAdmin->created_at->format('d M Y, H:i') }}</span></span>
                    <span><i class="fas fa-sign-in-alt me-1 text-cyan-400"></i> Last Login:
                        <span style="color:var(--ad-text);">{{ $subAdmin->last_login_at ? $subAdmin->last_login_at->diffForHumans() : 'Never' }}</span>
                        @if($subAdmin->last_login_ip)
                            <span style="color:var(--ad-text-muted);">({{ $subAdmin->last_login_ip }})</span>
                        @endif
                    </span>
                </div>
            </div>

            {{-- Permission Editor --}}
            <div class="bento-box mb-4">
                <div class="bento-header" style="margin-bottom:20px;">
                    <div>
                        <span class="bento-title"><i class="fas fa-shield-halved text-emerald-400"></i> Granular Permissions</span>
                        <div style="font-size:12px;color:var(--ad-text-muted);margin-top:4px;">Apply an instant role preset or manually configure specific module actions</div>
                    </div>
                </div>

                {{-- 1-CLICK ROLE PRESETS TOOLBAR --}}
                <div class="mb-4 p-3 rounded-4" style="background:var(--ad-input-bg);border:1px solid var(--ad-border);">
                    <div class="d-flex align-items-center justify-content-between mb-2 flex-wrap gap-2">
                        <span class="fw-bold" style="font-size:12px;color:var(--ad-text);">
                            <i class="fas fa-wand-magic-sparkles text-indigo-400 me-2"></i>Quick Role Presets:
                        </span>
                        <button type="button" class="btn btn-sm btn-outline-secondary py-1 px-2" style="font-size:11px;" onclick="clearAllPermissions()">Clear All</button>
                    </div>
                    <div class="d-flex flex-wrap gap-2">
                        <button type="button" class="btn btn-sm" style="background:rgba(99,102,241,0.15);border:1px solid rgba(99,102,241,0.3);color:#818CF8;font-weight:600;font-size:11.5px;" onclick="applyPreset('manager')">
                            <i class="fas fa-briefcase me-1"></i> Operations Manager
                        </button>
                        <button type="button" class="btn btn-sm" style="background:rgba(245,158,11,0.15);border:1px solid rgba(245,158,11,0.3);color:#FBBF24;font-weight:600;font-size:11.5px;" onclick="applyPreset('compliance')">
                            <i class="fas fa-id-card-clip me-1"></i> Compliance & KYC
                        </button>
                        <button type="button" class="btn btn-sm" style="background:rgba(16,185,129,0.15);border:1px solid rgba(16,185,129,0.3);color:#34D399;font-weight:600;font-size:11.5px;" onclick="applyPreset('moderator')">
                            <i class="fas fa-tags me-1"></i> Catalog Moderator
                        </button>
                        <button type="button" class="btn btn-sm" style="background:rgba(6,182,212,0.15);border:1px solid rgba(6,182,212,0.3);color:#22D3EE;font-weight:600;font-size:11.5px;" onclick="applyPreset('finance')">
                            <i class="fas fa-money-bill-wave me-1"></i> Finance Specialist
                        </button>
                        <button type="button" class="btn btn-sm" style="background:rgba(59,130,246,0.15);border:1px solid rgba(59,130,246,0.3);color:#60A5FA;font-weight:600;font-size:11.5px;" onclick="applyPreset('support')">
                            <i class="fas fa-headset me-1"></i> Support Agent
                        </button>
                        <button type="button" class="btn btn-sm" style="background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#F87171;font-weight:600;font-size:11.5px;" onclick="applyPreset('full_admin')">
                            <i class="fas fa-shield-halved me-1"></i> Full Administrator
                        </button>
                    </div>
                </div>
                <div>
                    @foreach($modules as $module => $actions)
                    @php
                        $moduleLabel    = ucwords(str_replace('_', ' ', $module));
                        $grantedActions = $permissions[$module] ?? [];
                        $isMasterOn     = count($grantedActions) > 0;
                        $moduleIcons    = [
                            'dashboard'=>'fa-chart-line','vendors'=>'fa-store','products'=>'fa-box',
                            'categories'=>'fa-tags','orders'=>'fa-shopping-bag','financials'=>'fa-wallet',
                            'withdrawals'=>'fa-money-bill-transfer','customers'=>'fa-users','reviews'=>'fa-star',
                            'coupons'=>'fa-tag','tickets'=>'fa-headset','reports'=>'fa-chart-bar',
                            'sub_admins'=>'fa-user-shield','audit_logs'=>'fa-scroll','settings'=>'fa-gear',
                        ];
                        $icon = $moduleIcons[$module] ?? 'fa-circle';
                    @endphp
                    <div class="perm-module-card" data-module="{{ $module }}">
                        <div class="perm-module-header" onclick="toggleModule('{{ $module }}')">
                            <div style="width:32px;height:32px;border-radius:8px;background:var(--ad-hover-bg);display:flex;align-items:center;justify-content:center;color:#818CF8;">
                                <i class="fas {{ $icon }}"></i>
                            </div>
                            <span style="font-size:14px;font-weight:700;color:var(--ad-text);">{{ $moduleLabel }}</span>
                            <div class="perm-module-toggle">
                                <div class="form-check form-switch mb-0">
                                    <input class="form-check-input module-master" type="checkbox"
                                           id="master_{{ $module }}"
                                           data-module="{{ $module }}"
                                           {{ $isMasterOn ? 'checked' : '' }}
                                           onclick="event.stopPropagation(); handleMasterToggle('{{ $module }}', this.checked)">
                                </div>
                            </div>
                            <i class="fas fa-chevron-down ms-3 perm-chevron" id="chevron_{{ $module }}"
                               style="font-size:12px;color:var(--ad-text-muted);transition:transform 0.2s;{{ $isMasterOn ? 'transform:rotate(180deg)' : '' }}"></i>
                        </div>
                        <div class="perm-module-body {{ $isMasterOn ? 'is-open' : '' }}" id="body_{{ $module }}">
                            <div style="font-size:11px;font-weight:700;color:var(--ad-text-muted);margin-bottom:12px;text-transform:uppercase;letter-spacing:1px;">Allowed Actions</div>
                            <div class="perm-check-grid">
                                @foreach($actions as $action)
                                <label class="perm-check">
                                    <input type="checkbox"
                                           name="permissions[{{ $module }}][]"
                                           value="{{ $action }}"
                                           class="action-check action-check-{{ $module }}"
                                           style="width:16px;height:16px;accent-color:#6366F1;flex-shrink:0;"
                                           {{ in_array($action, $grantedActions) ? 'checked' : '' }}>
                                    <span>{{ ucfirst($action) }}</span>
                                </label>
                                @endforeach
                            </div>
                        </div>
                    </div>
                    @endforeach
                </div>
            </div>

            <div class="d-flex justify-content-end gap-3">
                <a href="{{ route('admin.sub-admins.index') }}" class="neo-btn-outline">Cancel</a>
                <button type="submit" class="neo-btn-primary">
                    <i class="fas fa-floppy-disk"></i> Save Changes
                </button>
            </div>
        </div>

        {{-- RIGHT: Info + Audit log --}}
        <div class="col-lg-4">

            {{-- Suspension Card --}}
            <div class="bento-box mb-4">
                <div class="bento-header">
                    <span class="bento-title" style="color:{{ $subAdmin->isSuspended() ? '#F87171' : 'var(--ad-text)' }};">
                        <i class="fas fa-ban me-2 text-red-400"></i> Account Status
                    </span>
                </div>
                <div>
                    @if($subAdmin->isSuspended())
                        <div class="mb-3 p-3 rounded-3" style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.2);">
                            <div style="font-size:13px;font-weight:700;color:#FCA5A5;">Account Suspended</div>
                            <div style="font-size:13px;color:#FECACA;margin-top:6px;">{{ $subAdmin->suspended_at->format('d M Y, H:i') }}</div>
                            <div style="font-size:13px;color:#F87171;margin-top:6px;line-height:1.4;">{{ $subAdmin->suspended_reason }}</div>
                        </div>
                        <form method="POST" action="{{ route('admin.sub-admins.reinstate', $subAdmin) }}" class="m-0">
                            @csrf @method('PATCH')
                            <button type="submit" class="neo-btn-outline w-100 justify-content-center mb-3" style="color:#10B981;border-color:rgba(16,185,129,0.3);background:rgba(16,185,129,0.1);">
                                <i class="fas fa-rotate-left"></i> Reinstate Account
                            </button>
                        </form>
                    @else
                        <button type="button" class="neo-btn-outline w-100 justify-content-center mb-3" style="color:#F59E0B;border-color:rgba(245,158,11,0.3);background:rgba(245,158,11,0.08);"
                                onclick="openResetModal({{ $subAdmin->id }}, '{{ addslashes($subAdmin->name) }}')">
                            <i class="fas fa-key"></i> Reset Password
                        </button>
                        <p style="font-size:13px;color:var(--ad-text-muted);line-height:1.5;margin-bottom:16px;">Suspending this account will immediately invalidate all active sessions.</p>
                        <button type="button" class="neo-btn-danger w-100 justify-content-center"
                                onclick="openSuspendModal({{ $subAdmin->id }}, '{{ addslashes($subAdmin->name) }}')">
                            <i class="fas fa-ban"></i> Suspend Account
                        </button>
                    @endif
                </div>
            </div>

            {{-- Audit Log --}}
            <div class="bento-box" style="padding-bottom:0;">
                <div class="bento-header">
                    <span class="bento-title"><i class="fas fa-scroll text-amber-400"></i> Recent Activity</span>
                    <span style="font-size:12px;color:var(--ad-text-muted);">Last 20 events</span>
                </div>
                <div style="max-height:380px;overflow-y:auto;margin:0 -24px;padding:0 24px;">
                    <table class="neo-table">
                        <thead>
                            <tr>
                                <th>Action</th>
                                <th>When</th>
                                <th>IP</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($auditLogs as $log)
                            <tr>
                                <td>
                                    <span class="audit-action">{{ $log->action }}</span>
                                    <div style="font-size:11px;color:var(--ad-text-muted);margin-top:4px;">{{ $log->module }}</div>
                                </td>
                                <td style="white-space:nowrap;font-size:12px;color:var(--ad-text);">{{ $log->created_at->diffForHumans() }}</td>
                                <td style="font-size:11px;color:var(--ad-text-muted);">{{ $log->ip ?? '—' }}</td>
                            </tr>
                            @empty
                            <tr>
                                <td colspan="3" style="text-align:center;padding:24px;color:var(--ad-text-muted);font-size:12px;">No activity yet.</td>
                            </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</form>

{{-- Suspend Modal --}}
<div class="modal fade" id="suspendModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header pb-3">
                <h5 class="modal-title fw-700" style="font-size:16px;">
                    <i class="fas fa-ban text-danger me-2"></i> Suspend Staff Account
                </h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="suspendForm" method="POST">
                @csrf
                <div class="modal-body pt-4">
                    <p class="mb-4" style="font-size:13px;color:var(--ad-text-muted);">
                        All active sessions for <strong id="suspendName" style="color:var(--ad-text);"></strong> will be invalidated immediately.
                    </p>
                    <label class="form-label">Reason <span class="text-danger">*</span></label>
                    <textarea name="reason" class="form-control" rows="3" required></textarea>
                </div>
                <div class="modal-footer pt-3">
                    <button type="button" class="neo-btn-outline" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="neo-btn-danger">Confirm Suspension</button>
                </div>
            </form>
        </div>
    </div>
</div>

{{-- Reset Password Modal --}}
<div class="modal fade" id="resetPasswordModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header pb-3">
                <h5 class="modal-title fw-700" style="font-size:16px;">
                    <i class="fas fa-key text-warning me-2"></i> Reset Staff Password
                </h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="resetPasswordForm" method="POST">
                @csrf
                <div class="modal-body pt-4">
                    <p class="mb-3" style="font-size:13px;color:var(--ad-text-muted);">
                        Are you sure you want to generate a new temporary password for <strong id="resetUserName" style="color:var(--ad-text);"></strong>?
                    </p>
                    <div class="p-3 rounded-3 mb-2" style="background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.25);font-size:12px;color:#F59E0B;">
                        <i class="fas fa-shield-halved me-1"></i> All active sessions will be invalidated immediately, and a new temporary password will be presented to you to share securely.
                    </div>
                </div>
                <div class="modal-footer pt-3">
                    <button type="button" class="neo-btn-outline" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="neo-btn-primary" style="background:linear-gradient(135deg, #F59E0B, #D97706);">
                        <i class="fas fa-rotate"></i> Reset & Generate Password
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
    function toggleModule(module) {
        const body = document.getElementById('body_' + module);
        const chevron = document.getElementById('chevron_' + module);
        const isOpen = body.classList.toggle('is-open');
        chevron.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
    }

    function handleMasterToggle(module, checked) {
        const body    = document.getElementById('body_' + module);
        const actions = document.querySelectorAll('.action-check-' + module);
        actions.forEach(cb => { cb.checked = checked; cb.disabled = !checked; });
        if (checked) { body.classList.add('is-open'); document.getElementById('chevron_' + module).style.transform = 'rotate(180deg)'; }
        else         { body.classList.remove('is-open'); document.getElementById('chevron_' + module).style.transform = 'rotate(0deg)'; }
    }

    function openSuspendModal(id, name) {
        document.getElementById('suspendName').textContent = name;
        document.getElementById('suspendForm').action = `/admin/sub-admins/${id}/suspend`;
        new bootstrap.Modal(document.getElementById('suspendModal')).show();
    }

    function openResetModal(id, name) {
        document.getElementById('resetUserName').textContent = name;
        document.getElementById('resetPasswordForm').action = `/admin/sub-admins/${id}/reset-password`;
        new bootstrap.Modal(document.getElementById('resetPasswordModal')).show();
    }

    const rolePresets = @json($presets);

    function clearAllPermissions() {
        document.querySelectorAll('.module-master').forEach(m => {
            m.checked = false;
            handleMasterToggle(m.dataset.module, false);
        });
    }

    function applyPreset(key) {
        clearAllPermissions();
        const preset = rolePresets[key];
        if (!preset || !preset.permissions) return;

        Object.keys(preset.permissions).forEach(module => {
            const master = document.getElementById('master_' + module);
            if (master) {
                master.checked = true;
                handleMasterToggle(module, true);
                const allowedActions = preset.permissions[module];
                document.querySelectorAll('.action-check-' + module).forEach(cb => {
                    cb.checked = allowedActions.includes(cb.value);
                });
            }
        });
    }
</script>
@endpush
