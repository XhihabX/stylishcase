@extends('layouts.admin')
@section('page_title', ($vendor->vendorProfile?->brand_name ?? $vendor->name) . ' - Audit Timeline')

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; margin-top: 4px; }
    
    /* ── BENTO BOX ── */
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 24px;
        border: 1px solid var(--ad-border);
        box-shadow: 0 4px 20px rgba(0,0,0,0.05);
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }

    /* ── FORM ELEMENTS ── */
    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input, .neo-select {
        width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 12px;
        padding: 10px 16px; color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif; transition: all 0.2s;
    }
    .neo-select option { background: var(--ad-bg-card); color: var(--ad-text); }
    .neo-input:focus, .neo-select:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-input-bg); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
    
    /* ── BUTTONS ── */
    .neo-btn-primary { background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 13px; font-weight: 600; padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; }
    .neo-btn-outline:hover { background: var(--ad-hover-bg); color: var(--ad-text); }

    /* ── TABLE ── */
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .neo-table th { font-size: 10px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; padding: 0 16px 16px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap; }
    .neo-table td { padding: 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    /* ── PAGINATION ── */
    .pagination { margin: 0; display: flex; gap: 4px; }
    .page-item .page-link { background: var(--ad-input-bg); border: 1px solid var(--ad-border); color: var(--ad-text-muted); border-radius: 8px; font-size: 13px; font-weight: 600; }
    .page-item.active .page-link { background: linear-gradient(135deg, #6366F1, #8B5CF6); border-color: transparent; color: #fff; }
    .page-item.disabled .page-link { opacity: 0.5; background: transparent; }
    .page-item .page-link:hover:not(.active) { background: var(--ad-hover-bg); color: var(--ad-text); }

    /* ── JSON BLOCKS ── */
    .json-block { display:inline-block; max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
                  background:var(--ad-input-bg); border:1px solid var(--ad-border); border-radius:8px; font-family:monospace;
                  font-size:11px; color:var(--ad-text); padding:4px 8px; cursor:pointer; transition:all 0.15s; vertical-align:middle; }
    .json-block:hover { background:rgba(99,102,241,0.1); border-color:rgba(99,102,241,0.3); color:#818CF8; }
    .json-block.empty { color:var(--ad-text-muted); cursor:default; background:transparent; border-color:transparent; padding:0; }

    /* ── DIFF OVERLAY ── */
    #diffOverlay { display:none; position:fixed; inset:0; z-index:9999; background:rgba(0,0,0,0.7); backdrop-filter:blur(8px); }
    #diffOverlay.show { display:flex; align-items:center; justify-content:center; }
    #diffPanel { background:var(--ad-bg-card); border:1px solid var(--ad-border); border-radius:20px; width:min(700px,94vw); max-height:80vh; display:flex; flex-direction:column; box-shadow:0 25px 60px rgba(0,0,0,0.3); overflow:hidden; }
    #diffHeader { padding:20px 24px; border-bottom:1px solid var(--ad-border); display:flex; justify-content:space-between; align-items:center; flex-shrink:0; background:var(--ad-hover-bg); }
    #diffBody   { overflow-y:auto; padding:0; flex:1; }
    .diff-row   { display:grid; grid-template-columns:1fr 1fr; border-bottom:1px solid var(--ad-border); }
    .diff-cell  { padding:12px 16px; font-size:12px; font-family:monospace; line-height:1.6; word-break:break-all; }
    .diff-cell.removed { background:rgba(239,68,68,0.08); color:#EF4444; }
    .diff-cell.added   { background:rgba(16,185,129,0.08); color:#10B981; }
    .diff-cell.unchanged { background:transparent; color:var(--ad-text-muted); }
    .diff-key   { font-weight:700; color:var(--ad-text); font-family:monospace; font-size:11px; margin-bottom:4px; letter-spacing:0.5px; }
    .diff-thead { background:var(--ad-hover-bg); padding:10px 16px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--ad-text-muted); display:grid; grid-template-columns:1fr 1fr; border-bottom:1px solid var(--ad-border); flex-shrink:0; }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div class="d-flex align-items-center gap-3">
        <a href="{{ route('admin.vendor-activity.index') }}" class="neo-btn-outline" style="border-radius:12px;padding:8px 14px;"><i class="fas fa-arrow-left"></i></a>
        <div>
            <h1 class="page-title" style="color:#818CF8;">{{ $vendor->vendorProfile?->brand_name ?? $vendor->name }}</h1>
            <p class="page-subtitle">Isolated Audit Timeline</p>
        </div>
    </div>
</div>

<div class="bento-box mb-4">
    <form method="GET" action="{{ route('admin.vendor-activity.show', $vendor->id) }}" class="row g-3 align-items-end">
        <div class="col-md-4">
            <label class="neo-label">Action Contains</label>
            <input type="text" name="action" value="{{ request('action') }}" placeholder="e.g. updated..." class="neo-input" style="font-family:monospace;">
        </div>
        <div class="col-md-3">
            <label class="neo-label">Module</label>
            <select name="module" class="neo-select">
                <option value="">All Modules</option>
                @foreach($modules as $type => $name)
                <option value="{{ $type }}" {{ request('module') === $type ? 'selected':'' }}>{{ $name }}</option>
                @endforeach
            </select>
        </div>
        <div class="col-md-2"><button type="submit" class="neo-btn-primary w-100"><i class="fas fa-search me-2"></i> Search</button></div>
        <div class="col-md-2"><a href="{{ route('admin.vendor-activity.show', $vendor->id) }}" class="neo-btn-outline w-100">Clear</a></div>
    </form>
</div>

<div class="bento-box" style="padding:0;">
    <div class="table-responsive" style="padding: 24px;">
        <table class="neo-table">
            <thead>
                <tr>
                    <th style="padding-left:0;width:140px;">Timestamp</th>
                    <th>Action</th>
                    <th>Module</th>
                    <th>Target ID</th>
                    <th>Old Values</th>
                    <th style="padding-right:0;">New Values</th>
                </tr>
            </thead>
            <tbody>
                @forelse($logs as $log)
                <tr>
                    <td style="padding-left:0;font-size:12px;white-space:nowrap;font-family:monospace;color:var(--ad-text);">
                        {{ $log->created_at->format('d M Y') }}<br>
                        <span style="color:var(--ad-text-muted);">{{ $log->created_at->format('H:i:s') }}</span>
                    </td>
                    <td>
                        <span style="background:rgba(99,102,241,0.1);color:#818CF8;padding:4px 8px;border-radius:6px;font-size:11px;font-family:monospace;border:1px solid rgba(99,102,241,0.2);">
                            {{ $log->action }}
                        </span>
                    </td>
                    <td>
                        <span style="font-family:monospace;font-size:11px;color:var(--ad-text-muted);background:var(--ad-input-bg);padding:4px 8px;border-radius:6px;border:1px solid var(--ad-border);">
                            {{ class_basename($log->model_type) }}
                        </span>
                    </td>
                    <td style="font-size:12px;font-weight:700;color:var(--ad-text-muted);font-family:monospace;">#{{ $log->model_id }}</td>
                    <td>
                        @if($log->old_values && count($log->old_values) > 0)
                            <span class="json-block" onclick="openDiff({{ $log->id }}, {{ json_encode($log->old_values) }}, {{ json_encode($log->new_values ?? []) }})">
                                <span class="json-code">
                                    {{ Str::limit(json_encode($log->old_values), 35) }}
                                </span>
                            </span>
                        @else
                            <span class="json-block empty">—</span>
                        @endif
                    </td>
                    <td style="padding-right:0;">
                        @if($log->new_values && count($log->new_values) > 0)
                            <span class="json-block" onclick="openDiff({{ $log->id }}, {{ json_encode($log->old_values ?? []) }}, {{ json_encode($log->new_values) }})">
                                <span class="json-code">
                                    {{ Str::limit(json_encode($log->new_values), 35) }}
                                </span>
                            </span>
                        @else
                            <span class="json-block empty">—</span>
                        @endif
                    </td>
                </tr>
                @empty
                <tr><td colspan="6" class="text-center py-5">
                    <div style="width:64px;height:64px;border-radius:20px;background:var(--ad-input-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;box-shadow:inset 0 0 0 1px var(--ad-border);">
                        <i class="fas fa-shoe-prints"></i>
                    </div>
                    <div style="font-size:15px;font-weight:600;color:var(--ad-text-muted);">No activity logs found for this vendor.</div>
                </td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
    @if($logs->hasPages())
    <div style="padding: 16px 24px; border-top: 1px solid var(--ad-border); display: flex; justify-content: center;">
        {{ $logs->links() }}
    </div>
    @endif
</div>

{{-- JSON Diff Overlay --}}
<div id="diffOverlay" onclick="closeDiff(event)">
    <div id="diffPanel">
        <div id="diffHeader">
            <div>
                <div style="font-weight:800;font-size:16px;color:var(--ad-text);">Activity Diff Viewer</div>
                <div id="diffSubtitle" style="font-size:12px;color:var(--ad-text-muted);margin-top:2px;"></div>
            </div>
            <button onclick="closeDiff()" style="border:none;background:var(--ad-input-bg);color:var(--ad-text-muted);width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.2s;" onmouseover="this.style.background='var(--ad-hover-bg)';this.style.color='var(--ad-text)';" onmouseout="this.style.background='var(--ad-input-bg)';this.style.color='var(--ad-text-muted)';">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="diff-thead">
            <div style="padding:10px 16px;"><span style="color:#EF4444;margin-right:6px;">●</span> Before (Old Value)</div>
            <div style="padding:10px 16px;"><span style="color:#10B981;margin-right:6px;">●</span> After (New Value)</div>
        </div>
        <div id="diffBody"></div>
    </div>
</div>
@endsection

@push('scripts')
<script>
function openDiff(id, oldVals, newVals) {
    const overlay = document.getElementById('diffOverlay');
    const body    = document.getElementById('diffBody');
    const sub     = document.getElementById('diffSubtitle');

    sub.textContent = 'Activity Log #' + id;

    const allKeys = [...new Set([...Object.keys(oldVals || {}), ...Object.keys(newVals || {})])];

    if (allKeys.length === 0) {
        body.innerHTML = '<div style="padding:32px;text-align:center;color:var(--ad-text-muted);font-size:14px;">No field changes recorded.</div>';
    } else {
        body.innerHTML = allKeys.map(key => {
            const oldVal = (oldVals || {})[key];
            const newVal = (newVals || {})[key];
            const changed = JSON.stringify(oldVal) !== JSON.stringify(newVal);

            const oldStr = oldVal !== undefined ? JSON.stringify(oldVal, null, 2) : '—';
            const newStr = newVal !== undefined ? JSON.stringify(newVal, null, 2) : '—';

            return `<div class="diff-row">
                <div class="diff-cell ${changed && oldVal !== undefined ? 'removed' : 'unchanged'}">
                    <div class="diff-key">${escH(key)}</div>
                    <div>${escH(oldStr)}</div>
                </div>
                <div class="diff-cell ${changed && newVal !== undefined ? 'added' : 'unchanged'}">
                    <div class="diff-key">${escH(key)}</div>
                    <div>${escH(newStr)}</div>
                </div>
            </div>`;
        }).join('');
    }

    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeDiff(e) {
    if (e && e.target !== document.getElementById('diffOverlay') && e.type !== 'click') return;
    if (e && e.currentTarget?.id === 'diffOverlay' && e.target !== e.currentTarget) return;
    document.getElementById('diffOverlay').classList.remove('show');
    document.body.style.overflow = '';
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') { document.getElementById('diffOverlay').classList.remove('show'); document.body.style.overflow=''; } });

function escH(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
</script>
@endpush
