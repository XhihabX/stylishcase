@extends('layouts.admin')
@section('page_title', 'Administrators & Staff Roles')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    
    /* ── BUTTONS ── */
    .neo-btn-primary { background: linear-gradient(135deg, #4F46E5, #7C3AED); color: #fff !important; border: none; padding: 10px 20px; border-radius: 12px; font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; }
    .neo-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(99,102,241,0.4); color: #fff !important; }
    .neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 13px; font-weight: 600; padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap:8px; text-decoration: none; }
    .neo-btn-outline:hover { background: var(--ad-bg-hover); color: var(--ad-text); border-color: var(--ad-border-focus); }
    .neo-btn-danger { background: rgba(239,68,68,0.1); color: #EF4444; border: 1px solid rgba(239,68,68,0.25); padding: 10px 20px; border-radius: 12px; font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; text-decoration: none; }
    .neo-btn-danger:hover { background: rgba(239,68,68,0.2); color: #DC2626; }
    .neo-btn-sm { padding: 6px 12px; font-size: 11px; border-radius: 8px; }

    /* ── BENTO BOX ── */
    .bento-box { background: var(--ad-bg-card); border-radius: 24px; border: 1px solid var(--ad-border); box-shadow: var(--ad-shadow); padding: 24px; margin-bottom: 24px; position: relative; overflow: hidden; }
    .bento-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border); }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -24px; padding: 0 24px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 800px; }
    .neo-table th { font-size: 10px; font-weight: 700; color: var(--ad-table-th); text-transform: uppercase; letter-spacing: 1px; padding: 0 16px 16px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap; }
    .neo-table td { padding: 16px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s; }
    .neo-table tbody tr:hover td { background: var(--ad-table-hover); }
    .neo-table tbody tr:last-child td { border-bottom: none; }
    
    /* ── BADGES ── */
    .neo-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .neo-badge.green { background: rgba(16,185,129,0.15); color: #10B981; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .neo-badge.red   { background: rgba(239,68,68,0.15); color: #EF4444; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }
    .neo-badge.amber { background: rgba(245,158,11,0.15); color: #F59E0B; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }
    .neo-badge.gray  { background: var(--ad-input-bg); color: var(--ad-text-muted); box-shadow: inset 0 0 0 1px var(--ad-border); }

    /* ── PAGINATION ── */
    .pagination { margin: 0; display: flex; gap: 4px; }
    .page-item .page-link { background: var(--ad-input-bg); border: 1px solid var(--ad-border); color: var(--ad-text-muted); border-radius: 8px; font-size: 13px; font-weight: 600; }
    .page-item.active .page-link { background: linear-gradient(135deg, #6366F1, #8B5CF6); border-color: transparent; color: #fff; }
    .page-item.disabled .page-link { opacity: 0.5; background: transparent; }
    .page-item .page-link:hover:not(.active) { background: var(--ad-bg-hover); color: var(--ad-text); }

    /* ── MODAL ── */
    .modal-content { background: var(--ad-modal-bg); border: 1px solid var(--ad-border); border-radius: 20px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
    .modal-header { border-bottom: 1px solid var(--ad-border); }
    .modal-footer { border-top: 1px solid var(--ad-border); }
    .modal-title { color: var(--ad-text); }
    .form-control { background: var(--ad-input-bg); border: 1px solid var(--ad-input-border); color: var(--ad-text); border-radius: 10px; font-size: 13px; }
    .form-control:focus { background: var(--ad-bg-card); border-color: #6366F1; color: var(--ad-text); box-shadow: 0 0 0 4px rgba(99,102,241,0.15); }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-user-shield" style="color:#6366F1;"></i> Administrators</h1>
        <p class="mb-0 mt-1" style="font-size:13px;color:var(--ad-text-muted);">Manage platform administrator accounts, security credentials, and granular permissions.</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ route('admin.roles.index') }}" class="neo-btn-outline">
            <i class="fas fa-shield-halved"></i> Role Matrix
        </a>
        @admincan('sub_admins', 'create')
        <a href="{{ route('admin.sub-admins.create') }}" class="neo-btn-primary">
            <i class="fas fa-user-plus"></i> Add Administrator
        </a>
        @endadmincan
    </div>
</div>

<div class="bento-box" style="padding-bottom:0;">
    <div class="bento-header">
        <span class="bento-title">
            <i class="fas fa-list text-emerald-400"></i> Platform Administrators ({{ $subAdmins->total() }})
        </span>
    </div>
    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Created By</th>
                    <th>Last Login</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                @forelse($subAdmins as $admin)
                <tr @if($admin->isSuspended()) style="background:rgba(239,68,68,0.02);" @endif>
                    <td>
                        <div style="display:flex;align-items:center;gap:12px;">
                            <div style="width:36px;height:36px;border-radius:10px;background:{{ $admin->isSuspended() ? 'rgba(239,68,68,0.1)' : 'linear-gradient(135deg,#4F46E5,#7C3AED)' }};display:flex;align-items:center;justify-content:center;color:{{ $admin->isSuspended() ? '#F87171' : '#fff' }};font-weight:700;font-size:14px;flex-shrink:0;box-shadow:inset 0 0 0 1px rgba(255,255,255,0.2);">
                                {{ strtoupper(substr($admin->name, 0, 1)) }}
                            </div>
                            <div>
                                <div style="font-weight:700;color:var(--ad-text);">{{ $admin->name }}</div>
                                @if($admin->force_password_change)
                                    <span class="neo-badge amber" style="font-size:10px;margin-top:4px;">Must change password</span>
                                @endif
                            </div>
                        </div>
                    </td>
                    <td><span style="color:var(--ad-text-muted);">{{ $admin->email }}</span></td>
                    <td>
                        @if($admin->created_by)
                            <span style="color:var(--ad-text);">{{ \App\Models\User::find($admin->created_by)?->name ?? 'Unknown' }}</span>
                        @else
                            <span style="color:var(--ad-text-muted);">—</span>
                        @endif
                    </td>
                    <td>
                        @if($admin->last_login_at)
                            <span title="{{ $admin->last_login_at->format('d M Y H:i') }}" style="color:#A78BFA;font-weight:600;">
                                {{ $admin->last_login_at->diffForHumans() }}
                            </span>
                        @else
                            <span style="color:var(--ad-text-muted);">Never</span>
                        @endif
                    </td>
                    <td>
                        @if($admin->isSuspended())
                            <span class="neo-badge red">Suspended</span>
                        @else
                            <span class="neo-badge green">Active</span>
                        @endif
                    </td>
                    <td>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            @admincan('sub_admins', 'edit')
                            <a href="{{ route('admin.sub-admins.edit', $admin) }}" class="neo-btn-outline neo-btn-sm">
                                <i class="fas fa-pencil"></i> Edit
                            </a>
                            <button type="button" class="neo-btn-outline neo-btn-sm" style="color:#F59E0B;border-color:rgba(245,158,11,0.3);background:rgba(245,158,11,0.08);"
                                    onclick="openResetModal({{ $admin->id }}, '{{ addslashes($admin->name) }}')">
                                <i class="fas fa-key"></i> Reset Pass
                            </button>
                            @endadmincan

                            @admincan('sub_admins', 'suspend')
                            @if($admin->isSuspended())
                                <form method="POST" action="{{ route('admin.sub-admins.reinstate', $admin) }}" class="m-0">
                                    @csrf @method('PATCH')
                                    <button type="submit" class="neo-btn-outline neo-btn-sm" style="color:#10B981;border-color:rgba(16,185,129,0.3);background:rgba(16,185,129,0.1);">
                                        <i class="fas fa-rotate-left"></i> Reinstate
                                    </button>
                                </form>
                            @else
                                <button type="button" class="neo-btn-danger neo-btn-sm"
                                        onclick="openSuspendModal({{ $admin->id }}, '{{ addslashes($admin->name) }}')">
                                    <i class="fas fa-ban"></i> Suspend
                                </button>
                            @endif
                            @endadmincan
                        </div>
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="6" style="text-align:center;padding:48px 24px;">
                        <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;border:1px solid var(--ad-border);">
                            <i class="fas fa-user-shield"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No Administrators Found</div>
                        <div style="color:var(--ad-text-muted);font-size:13px;">You have not created any administrator accounts yet.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>
    @if($subAdmins->hasPages())
    <div style="display:flex; justify-content:flex-end; margin-top:20px; margin-bottom:20px;">
        {{ $subAdmins->links() }}
    </div>
    @endif
</div>

{{-- ─── SUSPEND MODAL ─── --}}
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
                        You are suspending <strong id="suspendName" style="color:var(--ad-text);"></strong>. All their active sessions will be invalidated immediately.
                    </p>
                    <label class="form-label fw-600" style="font-size:13px;color:var(--ad-text);">Reason for Suspension <span class="text-danger">*</span></label>
                    <textarea name="reason" class="form-control" rows="3" placeholder="Provide a clear reason..." required></textarea>
                </div>
                <div class="modal-footer pt-3">
                    <button type="button" class="neo-btn-outline" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="neo-btn-danger">
                        <i class="fas fa-ban"></i> Confirm Suspension
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

{{-- ─── RESET PASSWORD MODAL ─── --}}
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
                        <i class="fas fa-shield-halved me-1"></i> All active sessions will be invalidated, and the user will be prompted to choose a new password on their next login.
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
</script>
@endpush
