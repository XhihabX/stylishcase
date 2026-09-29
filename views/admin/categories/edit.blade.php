@extends('layouts.admin')
@section('page_title', 'Edit Category')

@push('styles')
<style>
    /* -- HEADER -- */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; margin-top: 4px; }

    /* -- BENTO BOX -- */
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 24px;
        border: 1px solid var(--ad-border);
        box-shadow: 0 4px 20px rgba(0,0,0,0.05);
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
    }
    .bento-header {
        display: flex; align-items: center; gap: 10px; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border);
        font-size: 15px; font-weight: 700; color: var(--ad-text);
    }

    /* -- FORM ELEMENTS -- */
    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input, .neo-select, .neo-textarea {
        width: 100%;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        padding: 10px 16px;
        color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif;
        transition: all 0.2s;
    }
    .neo-select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 16px center; padding-right: 40px; }
    .neo-select option { background: var(--ad-bg-card); color: var(--ad-text); }
    .neo-input:focus, .neo-select:focus, .neo-textarea:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-input-bg); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
    .neo-input.is-invalid, .neo-select.is-invalid { border-color: #EF4444; }

    /* -- CHECKBOX -- */
    .neo-check { display: flex; align-items: center; gap: 8px; cursor: pointer; }
    .neo-check input[type="checkbox"] {
        appearance: none; width: 20px; height: 20px; border-radius: 6px; border: 1px solid var(--ad-border); background: var(--ad-input-bg); cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    .neo-check input[type="checkbox"]:checked { background: #6366F1; border-color: #6366F1; }
    .neo-check input[type="checkbox"]:checked::after { content: '\f00c'; font-family: 'Font Awesome 6 Free'; font-weight: 900; color: #fff; font-size: 11px; }

    /* -- BUTTONS -- */
    .neo-btn-primary { background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 12px; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; transition: all 0.2s; }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    .neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 13px; font-weight: 600; padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; transition: all 0.2s; }
    .neo-btn-outline:hover { background: var(--ad-hover-bg); color: var(--ad-text); }

    /* -- ICONS -- */
    .icon-preview { width:56px;height:56px;border-radius:14px;background:rgba(99,102,241,0.1);display:flex;align-items:center;justify-content:center;color:#818CF8;font-size:24px;border:1px solid rgba(99,102,241,0.2); }
    .quick-btn { width:42px;height:42px;border-radius:10px;background:var(--ad-input-bg);border:1px solid var(--ad-border);display:flex;align-items:center;justify-content:center;color:var(--ad-text-muted);transition:all 0.15s;cursor:pointer; }
    .quick-btn:hover { background:var(--ad-hover-bg); color:var(--ad-text); }
    .quick-btn.active { background:rgba(99,102,241,0.15); border-color:rgba(99,102,241,0.3); color:#818CF8; }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-pencil-alt" style="color:#818CF8;"></i> Edit Category</h1>
        <p class="page-subtitle">Editing: <strong>{{ $category->name }}</strong></p>
    </div>
    <a href="{{ route('admin.categories.index') }}" class="neo-btn-outline"><i class="fas fa-arrow-left"></i> Back</a>
</div>

<form method="POST" action="{{ route('admin.categories.update', $category) }}">
    @csrf @method('PUT')
    <div class="row g-4">
        <div class="col-lg-8">

            {{-- Basic Info --}}
            <div class="bento-box">
                <div class="bento-header"><i class="fas fa-tags" style="color:#34D399;"></i> Category Information</div>
                <div class="row g-4">
                    <div class="col-md-6">
                        <label class="neo-label">Name <span class="text-danger">*</span></label>
                        <input type="text" name="name" class="neo-input @error('name') is-invalid @enderror"
                               value="{{ old('name', $category->name) }}" required>
                        @error('name')<div class="text-danger mt-1" style="font-size:11px;">{{ $message }}</div>@enderror
                    </div>
                    <div class="col-md-6">
                        <label class="neo-label">Parent Category</label>
                        <select name="parent_id" class="neo-select @error('parent_id') is-invalid @enderror">
                            <option value="">-- None (Top-Level Main Category) --</option>
                            @foreach($parents as $parent)
                            <option value="{{ $parent->id }}"
                                {{ old('parent_id', $category->parent_id) == $parent->id ? 'selected' : '' }}>
                                {{ $parent->name }}
                            </option>
                            @endforeach
                        </select>
                        @error('parent_id')<div class="text-danger mt-1" style="font-size:11px;">{{ $message }}</div>@enderror
                        <div style="font-size:11px;color:var(--ad-text-muted);margin-top:6px;">Set parent to convert to subcategory or leave empty for root.</div>
                    </div>
                    <div class="col-md-6">
                        <label class="neo-label">Slug</label>
                        <input type="text" class="neo-input" value="{{ $category->slug }}" disabled style="background:var(--ad-hover-bg);color:var(--ad-text-muted);font-family:monospace;">
                        <div style="font-size:11px;color:var(--ad-text-muted);margin-top:6px;">Auto-updated from name on save.</div>
                    </div>
                    <div class="col-md-6">
                        <div style="margin-top: 28px;">
                            <label class="neo-check">
                                <input type="checkbox" name="is_active" id="is_active" value="1" {{ old('is_active', $category->is_active) ? 'checked' : '' }}>
                                <span style="font-size:13px;color:var(--ad-text);font-weight:600;">Active (visible on storefront)</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {{-- SEO Meta --}}
            <div class="bento-box">
                <div class="bento-header"><i class="fas fa-search" style="color:#FBBF24;"></i> SEO Meta</div>
                <div class="mb-4">
                    <label class="neo-label">Meta Title</label>
                    <input type="text" name="meta_title" id="metaTitleInput" class="neo-input"
                           value="{{ old('meta_title', $category->meta_title) }}"
                           maxlength="255" placeholder="Leave blank to use category name">
                    <div style="display:flex;justify-content:space-between;margin-top:6px;">
                        <span style="font-size:11px;color:var(--ad-text-muted);">Recommended: under 60 characters.</span>
                        <span id="metaTitleCount" style="font-size:11px;color:var(--ad-text-muted);">{{ strlen($category->meta_title ?? '') }}/60</span>
                    </div>
                </div>
                <div class="mb-4">
                    <label class="neo-label">Meta Description</label>
                    <textarea name="meta_description" id="metaDescInput" class="neo-textarea" maxlength="500" rows="3"
                              placeholder="Describe this category for search engines...">{{ old('meta_description', $category->meta_description) }}</textarea>
                    <div style="display:flex;justify-content:space-between;margin-top:6px;">
                        <span style="font-size:11px;color:var(--ad-text-muted);">Recommended: 120–160 characters.</span>
                        <span id="metaDescCount" style="font-size:11px;color:var(--ad-text-muted);">{{ strlen($category->meta_description ?? '') }}/160</span>
                    </div>
                </div>

                {{-- SERP Preview --}}
                <div style="background:var(--ad-input-bg); border:1px solid var(--ad-border); border-radius:16px; padding:20px;">
                    <div style="font-size:11px;font-weight:700;color:var(--ad-text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:12px;">
                        <i class="fab fa-google me-1"></i> Search Preview
                    </div>
                    <div id="serpTitle" style="font-size:18px;color:#818CF8;font-weight:400;margin-bottom:2px;">
                        {{ $category->meta_title ?: $category->name }}
                    </div>
                    <div style="font-size:13px;color:#34D399;margin-bottom:4px;">https://xhihab.com/category/{{ $category->slug }}</div>
                    <div id="serpDesc" style="font-size:13px;color:var(--ad-text-muted);line-height:1.5;">
                        {{ $category->meta_description ?: 'No description set.' }}
                    </div>
                </div>
            </div>
        </div>

        {{-- RIGHT: Icon Picker + Stats --}}
        <div class="col-lg-4">
            <div class="bento-box mb-4">
                <div class="bento-header"><i class="fas fa-icons" style="color:#818CF8;"></i> Category Icon</div>
                
                <div style="display:flex;align-items:center;gap:16px;margin-bottom:24px;">
                    <div class="icon-preview">
                        <i class="{{ old('icon', $category->icon ?? 'fas fa-tag') }}" id="iconPreviewIcon"></i>
                    </div>
                    <div>
                        <div style="font-size:13px;font-weight:700;color:var(--ad-text);">Live Preview</div>
                        <div style="font-size:11px;color:var(--ad-text-muted);">Updates as you type</div>
                    </div>
                </div>

                <div class="mb-4">
                    <label class="neo-label">FontAwesome Class</label>
                    <input type="text" name="icon" id="iconInput"
                           class="neo-input @error('icon') is-invalid @enderror"
                           value="{{ old('icon', $category->icon) }}"
                           placeholder="e.g. fas fa-box"
                           style="font-family:monospace;">
                    @error('icon')<div class="text-danger mt-1" style="font-size:11px;">{{ $message }}</div>@enderror
                    <div style="font-size:11px;color:var(--ad-text-muted);margin-top:6px;">
                        Find icons at <a href="https://fontawesome.com/icons" target="_blank" style="color:#818CF8;text-decoration:none;">fontawesome.com</a>
                    </div>
                </div>

                <div>
                    <label class="neo-label">Quick Pick</label>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;" id="quickPickGrid">
                        @php
                        $quickIcons = ['fas fa-box','fas fa-key','fas fa-star','fas fa-gamepad','fas fa-laptop','fas fa-mobile','fas fa-cloud','fas fa-shield','fas fa-tag','fas fa-gift','fas fa-music','fas fa-film','fas fa-code','fas fa-server','fas fa-database','fas fa-paint-brush','fas fa-video','fas fa-headphones','fas fa-book','fas fa-graduation-cap','fas fa-shopping-cart','fas fa-cube','fas fa-plug','fas fa-cogs','fas fa-ticket-alt','fas fa-robot','fas fa-wallet','fas fa-download','fas fa-file-alt','fas fa-image'];
                        @endphp
                        @foreach($quickIcons as $iconClass)
                        <button type="button"
                                class="quick-btn {{ old('icon', $category->icon) === $iconClass ? 'active' : '' }}"
                                data-icon="{{ $iconClass }}"
                                title="{{ $iconClass }}">
                            <i class="{{ $iconClass }}"></i>
                        </button>
                        @endforeach
                    </div>
                </div>
            </div>

            {{-- Stats --}}
            <div class="bento-box">
                <div class="bento-header"><i class="fas fa-chart-bar" style="color:#F59E0B;"></i> Statistics</div>
                <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--ad-border);">
                    <span style="font-size:13px;color:var(--ad-text-muted);">Total Products</span>
                    <span style="font-weight:700;color:var(--ad-text);">{{ $category->products()->count() }}</span>
                </div>
                <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--ad-border);">
                    <span style="font-size:13px;color:var(--ad-text-muted);">Approved</span>
                    <span style="font-weight:700;color:#34D399;">{{ $category->products()->where('status','approved')->count() }}</span>
                </div>
                <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--ad-border);">
                    <span style="font-size:13px;color:var(--ad-text-muted);">Pending</span>
                    <span style="font-weight:700;color:#FBBF24;">{{ $category->products()->where('status','pending_review')->count() }}</span>
                </div>
                <div style="display:flex;justify-content:space-between;padding:12px 0;">
                    <span style="font-size:13px;color:var(--ad-text-muted);">Created</span>
                    <span style="font-size:13px;color:var(--ad-text);">{{ $category->created_at->format('d M Y') }}</span>
                </div>
            </div>
        </div>
    </div>

    <div class="d-flex justify-content-end gap-3 mt-2">
        <a href="{{ route('admin.categories.index') }}" class="neo-btn-outline">Cancel</a>
        <button type="submit" class="neo-btn-primary"><i class="fas fa-floppy-disk"></i> Save Changes</button>
    </div>
</form>
@endsection

@push('scripts')
<script>
const iconInput   = document.getElementById('iconInput');
const iconPreview = document.getElementById('iconPreviewIcon');
const categoryName = '{{ addslashes($category->name) }}';

iconInput.addEventListener('input', function() {
    iconPreview.className = this.value || 'fas fa-tag';
});

document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const cls = this.dataset.icon;
        iconInput.value = cls;
        iconPreview.className = cls;
        
        document.querySelectorAll('.quick-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
    });
});

const metaTitleInput = document.getElementById('metaTitleInput');
const metaDescInput  = document.getElementById('metaDescInput');

function updateCounter(inputEl, counterId, max) {
    const len = inputEl.value.length;
    const el  = document.getElementById(counterId);
    el.textContent = `${len}/${max}`;
    el.style.color = len > max ? '#EF4444' : (len > max * 0.85 ? '#FBBF24' : 'var(--ad-text-muted)');
}

metaTitleInput.addEventListener('input', function() {
    updateCounter(this, 'metaTitleCount', 60);
    document.getElementById('serpTitle').textContent = this.value || categoryName;
});
metaDescInput.addEventListener('input', function() {
    updateCounter(this, 'metaDescCount', 160);
    document.getElementById('serpDesc').textContent = this.value || 'No description set.';
});
</script>
@endpush
