@extends('layouts.admin')
@section('page_title', 'Categories')

@push('styles')
<style>
    /* -- HEADER -- */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; margin-top: 4px; }
    
    /* -- BENTO BOX -- */
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 16px;
        border: 1px solid var(--ad-border);
        box-shadow: 0 4px 20px rgba(0,0,0,0.05);
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }

    /* -- BUTTONS -- */
    .neo-btn-primary {
        background: var(--ad-accent);
        color: #fff; font-size: 13px; font-weight: 700;
        padding: 9px 18px; border-radius: 10px; border: none;
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        box-shadow: 0 4px 12px rgba(99,102,241,0.25); text-decoration: none;
    }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.35); transform: translateY(-1px); color: #fff; }

    /* -- TABLE -- */
    .table-responsive { margin: 0 -24px; padding: 0 24px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 800px; }
    .neo-table th { 
        font-size: 10px; font-weight: 700; color: var(--ad-table-th); text-transform: uppercase; letter-spacing: 1px; 
        padding: 0 16px 14px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap;
    }
    .neo-table td { 
        padding: 14px 16px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s;
    }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    /* -- BADGES -- */
    .neo-badge { 
        display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; white-space: nowrap;
    }
    .neo-badge.emerald { background: rgba(16,185,129,0.15); color: #10B981; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .neo-badge.gray    { background: var(--ad-hover-bg); color: var(--ad-text-muted); box-shadow: inset 0 0 0 1px var(--ad-border); }
    .neo-badge.indigo  { background: rgba(99,102,241,0.12); color: var(--ad-accent); box-shadow: inset 0 0 0 1px rgba(99,102,241,0.25); }

    /* -- ACTIONS -- */
    .neo-action-btn {
        width: 32px; height: 32px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
        background: var(--ad-hover-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border); transition: all 0.2s; text-decoration: none; cursor: pointer;
    }
    .neo-action-btn:hover { background: rgba(99,102,241,0.15); color: var(--ad-accent); }
    
    .neo-action-btn.rose { background: rgba(239,68,68,0.1); color: #EF4444; border-color: rgba(239,68,68,0.2); }
    .neo-action-btn.rose:hover { background: rgba(239,68,68,0.2); color: #DC2626; }

    /* -- DRAG & DROP -- */
    .sortable-item { cursor: grab; transition: box-shadow 0.15s, background 0.15s; }
    .sortable-item:active { cursor: grabbing; }
    .sortable-item.dragging { opacity: 0.5; box-shadow: 0 8px 24px rgba(0,0,0,0.3); background: var(--ad-hover-bg) !important; }
    .sortable-item.drag-over { border-top: 2px solid var(--ad-accent); background: rgba(99,102,241,0.08) !important; }
    .sort-handle { color: var(--ad-text-muted); cursor: grab; padding: 0 8px; font-size: 14px; transition: color 0.2s; }
    .sort-handle:hover { color: var(--ad-accent); }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-tags" style="color:#818CF8;"></i> Categories</h1>
        <p class="page-subtitle">Manage main categories and subcategories. Drag rows to reorder.</p>
    </div>
    @admincan('categories', 'create')
    <a href="{{ route('admin.categories.create') }}" class="neo-btn-primary">
        <i class="fas fa-plus"></i> Add Category
    </a>
    @endadmincan
</div>

<div class="bento-box" style="padding-bottom: 0;">
    <div class="table-responsive">
        <table class="neo-table" id="categoryTable">
            <thead>
                <tr>
                    <th style="width:30px;"></th>
                    <th>Category</th>
                    <th>Icon</th>
                    <th>Parent / Level</th>
                    <th>Products</th>
                    <th>Status</th>
                    <th style="text-align:right;">Actions</th>
                </tr>
            </thead>
            <tbody id="sortableBody">
                @php
                    $mainCategories = $categories->whereNull('parent_id');
                    $processedIds = [];
                @endphp

                @forelse($mainCategories as $parent)
                    @php $processedIds[] = $parent->id; @endphp
                    <tr class="sortable-item" data-id="{{ $parent->id }}" style="background: var(--ad-hover-bg); border-bottom: 1px solid var(--ad-border);">
                        <td class="sort-handle"><i class="fas fa-grip-vertical"></i></td>
                        <td>
                            <div style="font-weight:800;color: var(--ad-text);font-size:15px;">{{ $parent->name }}</div>
                            <div style="font-size:11px;color: var(--ad-text-muted);font-weight:600;text-transform:uppercase;">/{{ $parent->slug }}</div>
                        </td>
                        <td>
                            @if($parent->icon)
                            <div style="width:38px;height:38px;border-radius:10px;background:rgba(99,102,241,0.12);display:flex;align-items:center;justify-content:center;color: var(--ad-accent);font-size:16px;border: 1px solid rgba(99,102,241,0.25);">
                                <i class="{{ $parent->icon }}"></i>
                            </div>
                            @else
                            <span style="color: var(--ad-text-muted);font-size:12px;">—</span>
                            @endif
                        </td>
                        <td><span class="neo-badge indigo">Root Main Category</span></td>
                        <td><span class="neo-badge indigo">{{ $parent->products_count }}</span></td>
                        <td>
                            @if($parent->is_active)
                                <span class="neo-badge emerald">Active</span>
                            @else
                                <span class="neo-badge gray">Inactive</span>
                            @endif
                        </td>
                        <td style="text-align:right;">
                            <div style="display:inline-flex;gap:8px;">
                                @admincan('categories', 'edit')
                                <a href="{{ route('admin.categories.edit', $parent) }}" class="neo-action-btn" title="Edit Main Category">
                                    <i class="fas fa-pencil"></i>
                                </a>
                                @endadmincan
                                @admincan('categories', 'delete')
                                <form method="POST" action="{{ route('admin.categories.destroy', $parent) }}"
                                      onsubmit="return confirm('Delete main category \'{{ addslashes($parent->name) }}\'? Subcategories will become top-level.')" style="margin:0;">
                                    @csrf @method('DELETE')
                                    <button type="submit" class="neo-action-btn rose border-0" title="Delete Main Category">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </form>
                                @endadmincan
                            </div>
                        </td>
                    </tr>

                    {{-- Children under this parent --}}
                    @foreach($categories->where('parent_id', $parent->id) as $child)
                    @php $processedIds[] = $child->id; @endphp
                    <tr class="sortable-item" data-id="{{ $child->id }}">
                        <td class="sort-handle"><i class="fas fa-grip-vertical"></i></td>
                        <td style="padding-left: 40px;">
                            <div style="display:flex; align-items:flex-start;">
                                <i class="fas fa-level-up-alt fa-rotate-90" style="color: var(--ad-text-muted); margin-right:8px; margin-top:4px;"></i>
                                <div>
                                    <div style="font-weight:700;color: var(--ad-text);font-size:14px;">{{ $child->name }}</div>
                                    <div style="font-size:12px;color: var(--ad-text-muted);">/{{ $child->slug }}</div>
                                </div>
                            </div>
                        </td>
                        <td>
                            @if($child->icon)
                            <div style="display:flex;align-items:center;gap:8px;">
                                <i class="{{ $child->icon }}" style="color: var(--ad-text-muted);font-size:14px;"></i>
                                <code style="font-size:11px;color: var(--ad-text-muted);background: var(--ad-hover-bg);padding:2px 6px;border-radius:4px;border:1px solid var(--ad-border);">{{ $child->icon }}</code>
                            </div>
                            @else
                            <span style="color: var(--ad-text-muted);font-size:12px;">—</span>
                            @endif
                        </td>
                        <td><span style="color: var(--ad-text-muted);"><i class="fas fa-folder me-1" style="font-size:11px;"></i>{{ $parent->name }}</span></td>
                        <td><span class="neo-badge indigo">{{ $child->products_count }}</span></td>
                        <td>
                            @if($child->is_active)
                                <span class="neo-badge emerald">Active</span>
                            @else
                                <span class="neo-badge gray">Inactive</span>
                            @endif
                        </td>
                        <td style="text-align:right;">
                            <div style="display:inline-flex;gap:8px;">
                                @admincan('categories', 'edit')
                                <a href="{{ route('admin.categories.edit', $child) }}" class="neo-action-btn" title="Edit">
                                    <i class="fas fa-pencil"></i>
                                </a>
                                @endadmincan
                                @admincan('categories', 'delete')
                                <form method="POST" action="{{ route('admin.categories.destroy', $child) }}"
                                      onsubmit="return confirm('Delete \'{{ addslashes($child->name) }}\'? This cannot be undone.')" style="margin:0;">
                                    @csrf @method('DELETE')
                                    <button type="submit" class="neo-action-btn rose border-0" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </form>
                                @endadmincan
                            </div>
                        </td>
                    </tr>
                    @endforeach
                @empty
                    <tr>
                        <td colspan="7" style="text-align:center;padding:48px 24px;">
                            <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-hover-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;">
                                <i class="fas fa-tags"></i>
                            </div>
                            <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No Categories Found</div>
                        </td>
                    </tr>
                @endforelse

                {{-- Orphan / Standalone Subcategories --}}
                @php
                    $remainingCategories = $categories->reject(function($c) use ($processedIds) {
                        return in_array($c->id, $processedIds);
                    });
                @endphp
                @if($remainingCategories->isNotEmpty())
                    <tr style="background: rgba(245,158,11,0.08);">
                        <td colspan="7" style="padding:10px 16px; font-size:11px; font-weight:700; color:#FCD34D; text-transform:uppercase; letter-spacing:0.8px;">
                            <i class="fas fa-exclamation-triangle me-1"></i> Standalone / Orphan Subcategories
                        </td>
                    </tr>
                    @foreach($remainingCategories as $orphan)
                    <tr class="sortable-item" data-id="{{ $orphan->id }}">
                        <td class="sort-handle"><i class="fas fa-grip-vertical"></i></td>
                        <td>
                            <div style="font-weight:700;color:#E2E8F0;font-size:14px;">{{ $orphan->name }}</div>
                            <div style="font-size:12px;color:#9CA3AF;">/{{ $orphan->slug }}</div>
                        </td>
                        <td>
                            @if($orphan->icon)
                            <i class="{{ $orphan->icon }}" style="color:#9CA3AF;"></i>
                            @else
                            <span style="color:#6B7280;">—</span>
                            @endif
                        </td>
                        <td><span class="neo-badge gray">Unassigned</span></td>
                        <td><span class="neo-badge indigo">{{ $orphan->products_count }}</span></td>
                        <td>
                            @if($orphan->is_active)
                                <span class="neo-badge emerald">Active</span>
                            @else
                                <span class="neo-badge gray">Inactive</span>
                            @endif
                        </td>
                        <td style="text-align:right;">
                            <div style="display:inline-flex;gap:8px;">
                                @admincan('categories', 'edit')
                                <a href="{{ route('admin.categories.edit', $orphan) }}" class="neo-action-btn" title="Edit">
                                    <i class="fas fa-pencil"></i>
                                </a>
                                @endadmincan
                                @admincan('categories', 'delete')
                                <form method="POST" action="{{ route('admin.categories.destroy', $orphan) }}"
                                      onsubmit="return confirm('Delete \'{{ addslashes($orphan->name) }}\'?')" style="margin:0;">
                                    @csrf @method('DELETE')
                                    <button type="submit" class="neo-action-btn rose border-0" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </form>
                                @endadmincan
                            </div>
                        </td>
                    </tr>
                    @endforeach
                @endif
            </tbody>
        </table>
    </div>
    <div id="sortStatus" style="padding:16px 24px;font-size:12px;color:#9CA3AF;border-top:1px solid rgba(255,255,255,0.05);display:none;">
        <i class="fas fa-spinner fa-spin me-2"></i> Saving order...
    </div>
</div>
@endsection

@push('scripts')
<script>
(function() {
    const tbody   = document.getElementById('sortableBody');
    const status  = document.getElementById('sortStatus');
    let dragEl    = null;

    tbody.querySelectorAll('.sortable-item').forEach(row => {
        row.setAttribute('draggable', true);

        row.addEventListener('dragstart', e => {
            dragEl = row;
            setTimeout(() => row.classList.add('dragging'), 0);
        });

        row.addEventListener('dragend', () => {
            row.classList.remove('dragging');
            tbody.querySelectorAll('.sortable-item').forEach(r => r.classList.remove('drag-over'));
            saveOrder();
        });

        row.addEventListener('dragover', e => {
            e.preventDefault();
            if (row === dragEl) return;
            tbody.querySelectorAll('.sortable-item').forEach(r => r.classList.remove('drag-over'));
            row.classList.add('drag-over');
            const rect = row.getBoundingClientRect();
            const midY = rect.top + rect.height / 2;
            if (e.clientY < midY) {
                tbody.insertBefore(dragEl, row);
            } else {
                tbody.insertBefore(dragEl, row.nextSibling);
            }
        });
    });

    function saveOrder() {
        const items = [...tbody.querySelectorAll('.sortable-item')].map((row, idx) => ({
            id: row.dataset.id,
            sort_order: idx
        }));

        status.style.display = 'block';

        fetch('{{ route('admin.categories.sort-order') }}', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]').content,
                'Accept': 'application/json',
            },
            body: JSON.stringify({ order: items })
        })
        .then(r => r.json())
        .then(data => {
            status.innerHTML = '<i class="fas fa-check me-2" style="color:#10B981;"></i> Order saved.';
            setTimeout(() => { status.style.display = 'none'; }, 2000);
        })
        .catch(() => {
            status.innerHTML = '<i class="fas fa-exclamation-circle me-2" style="color:#EF4444;"></i> Failed to save order.';
        });
    }
})();
</script>
@endpush
