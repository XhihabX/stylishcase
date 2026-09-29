@extends('layouts.admin')
@section('page_title', 'Product Moderation Workspace')

@push('styles')
<style>
    .queue-switcher {
        display: flex; gap: 8px; margin-bottom: 20px;
    }
    .queue-btn {
        padding: 8px 18px; border-radius: 10px; font-size: 13px; font-weight: 700; text-decoration: none;
        color: var(--ad-text-muted); background: var(--ad-bg-card); border: 1px solid var(--ad-border);
        transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px;
    }
    .queue-btn:hover { color: var(--ad-text); background: var(--ad-hover-bg); }
    .queue-btn.active {
        color: #fff; background: var(--ad-accent); border-color: var(--ad-accent);
        box-shadow: 0 2px 8px rgba(99,102,241,0.25);
    }

    .workspace {
        display: flex; gap: 0; min-height: calc(100vh - 160px);
        background: var(--ad-bg-card); border-radius: 16px; border: 1px solid var(--ad-border);
        overflow: hidden;
    }
    .workspace-sidebar {
        width: 320px; flex-shrink: 0; border-right: 1px solid var(--ad-border);
        overflow-y: auto; background: var(--ad-hover-bg);
    }
    .workspace-content {
        flex: 1; overflow-y: auto; padding: 24px; background: var(--ad-bg-card);
    }

    .queue-item {
        padding: 14px 16px; border-bottom: 1px solid var(--ad-border);
        cursor: pointer; transition: all 0.2s ease;
    }
    .queue-item:hover { background: var(--ad-hover-bg); }
    .queue-item.active {
        background: rgba(99,102,241,0.12); border-left: 4px solid var(--ad-accent);
    }
    .queue-title {
        font-size: 13px; font-weight: 700; color: var(--ad-text);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .queue-meta { font-size: 11.5px; color: var(--ad-text-muted); margin-top: 4px; }

    /* Diff side-by-side cards */
    .diff-container { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .diff-panel {
        background: var(--ad-bg-card); border-radius: 14px; border: 1px solid var(--ad-border); padding: 18px;
    }
    .diff-panel.proposed {
        border-color: rgba(99,102,241,0.4); background: rgba(99,102,241,0.03);
    }
    .diff-tag {
        font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px;
        padding: 3px 8px; border-radius: 6px;
    }
    .diff-highlight {
        background: rgba(99,102,241,0.12); border: 1px dashed rgba(99,102,241,0.4);
        padding: 6px 10px; border-radius: 8px;
    }

    .variant-card {
        background: var(--ad-hover-bg); border: 1px solid var(--ad-border);
        border-radius: 10px; padding: 12px 14px; margin-bottom: 10px;
    }
    .admin-modal-box {
        background: var(--ad-bg-card);
        border: 1px solid var(--ad-border);
        color: var(--ad-text);
        border-radius: 14px;
    }
    .admin-modal-box .modal-header, .admin-modal-box .modal-footer {
        border-color: var(--ad-border);
    }
</style>
@endpush

@section('admin_content')
<div class="container-fluid px-0">
    {{-- Top Header & Navigation --}}
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
            <h1 class="h3 fw-bold text-white mb-1 d-flex align-items-center gap-2">
                <i class="fas fa-shield-halved text-indigo"></i> Moderation Station
            </h1>
            <p class="text-muted small mb-0">Inspect digital delivery integrity, license key stocks, and review vendor live edit revisions.</p>
        </div>
        <a href="{{ route('admin.products.index') }}" class="btn btn-outline-secondary d-flex align-items-center gap-2">
            <i class="fas fa-arrow-left"></i> Product Catalogue
        </a>
    </div>

    {{-- Queue Tabs Switcher --}}
    <div class="queue-switcher">
        <a href="{{ route('admin.products.pending', ['queue' => 'new']) }}" class="queue-btn {{ $queue === 'new' ? 'active' : '' }}">
            <i class="fas fa-box-open"></i> New Submissions 
            <span class="badge {{ $pendingNew->count() > 0 ? 'bg-warning text-dark' : 'bg-secondary' }} rounded-pill ms-1">
                {{ $pendingNew->count() }}
            </span>
        </a>
        <a href="{{ route('admin.products.pending', ['queue' => 'revisions']) }}" class="queue-btn {{ $queue === 'revisions' ? 'active' : '' }}">
            <i class="fas fa-code-compare"></i> Live Edit Revisions 
            <span class="badge {{ $pendingRevisions->count() > 0 ? 'bg-primary' : 'bg-secondary' }} rounded-pill ms-1">
                {{ $pendingRevisions->count() }}
            </span>
        </a>
    </div>

    @php 
        $activeList = ($queue === 'revisions') ? $pendingRevisions : $pendingNew;
    @endphp

    @if($activeList->isEmpty())
        <div class="card bento-card text-center py-5">
            <div class="py-4">
                <i class="fas fa-check-circle text-success fa-4x mb-3 opacity-75"></i>
                <h4 class="text-white fw-bold mb-2">
                    {{ $queue === 'revisions' ? 'No pending revisions awaiting review' : 'No new products in moderation queue' }}
                </h4>
                <p class="text-muted small mb-0">
                    {{ $queue === 'revisions' ? 'When vendors modify approved products, diffs will appear here.' : 'All new vendor product submissions have been processed.' }}
                </p>
            </div>
        </div>
    @else
        <div class="workspace">
            {{-- Left Queue List --}}
            <div class="workspace-sidebar">
                <div class="p-3 border-bottom border-secondary-subtle">
                    <div class="text-muted small fw-bold text-uppercase">
                        {{ $queue === 'revisions' ? 'Pending Revisions' : 'Pending Approvals' }} ({{ $activeList->count() }})
                    </div>
                </div>
                @foreach($activeList as $prod)
                <div class="queue-item {{ $selected && $selected->id === $prod->id ? 'active' : '' }}"
                     onclick="window.location='{{ route('admin.products.pending', ['queue' => $queue, 'id' => $prod->id]) }}'">
                    <div class="queue-title">{{ $prod->title }}</div>
                    <div class="queue-meta">
                        <i class="fas fa-store text-indigo me-1"></i> {{ $prod->vendor->vendorProfile?->brand_name ?? $prod->vendor->name }}
                        <br>
                        <i class="fas fa-clock text-muted me-1"></i> {{ $prod->updated_at->diffForHumans() }}
                    </div>
                </div>
                @endforeach
            </div>

            {{-- Right Workspace Panel --}}
            <div class="workspace-content">
                @if($selected)
                    @if($queue === 'revisions' && $selected->has_pending_edit && !empty($selected->pending_changes))
                        {{-- ══════════════ REVISION DIFF COMPARATOR ══════════════ --}}
                        @php 
                            $rev = $selected->pending_changes;
                        @endphp
                        <div class="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary-subtle">
                            <div>
                                <span class="badge bg-indigo-subtle text-indigo border border-indigo-subtle px-2 py-1 mb-2">
                                    <i class="fas fa-code-compare me-1"></i> Live Revision Diff Inspection
                                </span>
                                <h2 class="h4 fw-bold text-white mb-0">{{ $selected->title }}</h2>
                                <div class="text-muted small mt-1">
                                    Merchant: <strong class="text-white">{{ $selected->vendor->vendorProfile?->brand_name ?? $selected->vendor->name }}</strong> &bull;
                                    Category: <strong class="text-white">{{ $selected->category?->name ?? 'Uncategorized' }}</strong>
                                </div>
                            </div>
                            <div class="d-flex gap-2">
                                <form method="POST" action="{{ route('admin.products.revisions.approve', $selected->id) }}" onsubmit="return confirm('Approve these changes and merge into live storefront?')">
                                    @csrf
                                    <button type="submit" class="btn btn-success fw-bold d-flex align-items-center gap-2 px-3">
                                        <i class="fas fa-check-double"></i> Approve & Publish Changes
                                    </button>
                                </form>
                                <button type="button" class="btn btn-outline-danger fw-bold d-flex align-items-center gap-2" data-bs-toggle="modal" data-bs-target="#rejectRevisionModal">
                                    <i class="fas fa-times"></i> Reject Changes
                                </button>
                            </div>
                        </div>

                        {{-- Side by Side Diff Grid --}}
                        <div class="diff-container">
                            {{-- Left: Current Live Version --}}
                            <div class="diff-panel">
                                <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom border-secondary-subtle">
                                    <span class="diff-tag bg-secondary-subtle text-muted"><i class="fas fa-globe me-1"></i> Current Live Version</span>
                                    <span class="text-muted small">Status: {{ ucfirst($selected->status) }}</span>
                                </div>

                                <div class="mb-3">
                                    <div class="text-muted small fw-bold text-uppercase mb-1">Product Title</div>
                                    <div class="text-white fw-bold">{{ $selected->title }}</div>
                                </div>

                                <div class="mb-3">
                                    <div class="text-muted small fw-bold text-uppercase mb-1">Category</div>
                                    <div class="text-secondary">{{ $selected->category?->name ?? 'None' }}</div>
                                </div>

                                <div class="mb-3">
                                    <div class="small fw-bold text-uppercase mb-1" style="color: var(--ad-text-muted);">Delivery Instructions</div>
                                    <div class="small p-2 rounded border" style="background: var(--ad-hover-bg); border-color: var(--ad-border) !important; color: var(--ad-text);">
                                        {!! nl2br(e($selected->delivery_instructions ?: 'None')) !!}
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <div class="small fw-bold text-uppercase mb-1" style="color: var(--ad-text-muted);">Description</div>
                                    <div class="small p-2 rounded border" style="background: var(--ad-hover-bg); border-color: var(--ad-border) !important; color: var(--ad-text); max-height: 200px; overflow-y: auto;">
                                        {!! nl2br(e($selected->description)) !!}
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <div class="small fw-bold text-uppercase mb-1" style="color: var(--ad-text-muted);">Current Variants ({{ $selected->variants->count() }})</div>
                                    @foreach($selected->variants as $v)
                                    <div class="variant-card p-2">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <span class="fw-bold small" style="color: var(--ad-text);">{{ $v->name }}</span>
                                            <span class="text-success fw-bold">${{ number_format($v->price, 2) }}</span>
                                        </div>
                                    </div>
                                    @endforeach
                                </div>
                            </div>

                            {{-- Right: Proposed Vendor Changes --}}
                            <div class="diff-panel proposed">
                                <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom" style="border-color: var(--ad-border) !important;">
                                    <span class="diff-tag bg-indigo-subtle text-indigo"><i class="fas fa-sparkles me-1"></i> Proposed Revision</span>
                                    <span class="text-warning small"><i class="fas fa-clock me-1"></i> Submitted for review</span>
                                </div>

                                <div class="mb-3">
                                    <div class="small fw-bold text-uppercase mb-1" style="color: var(--ad-text-muted);">Product Title</div>
                                    <div class="fw-bold {{ ($rev['title'] ?? '') !== $selected->title ? 'diff-highlight' : '' }}" style="color: var(--ad-text);">
                                        {{ $rev['title'] ?? $selected->title }}
                                        @if(($rev['title'] ?? '') !== $selected->title)
                                            <span class="badge bg-warning text-dark ms-2" style="font-size:9px;">MODIFIED</span>
                                        @endif
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <div class="small fw-bold text-uppercase mb-1" style="color: var(--ad-text-muted);">Category</div>
                                    @php 
                                        $revCatId = $rev['category_id'] ?? $selected->category_id;
                                        $revCat = \App\Models\Category::find($revCatId);
                                    @endphp
                                    <div class="{{ $revCatId != $selected->category_id ? 'diff-highlight' : '' }}" style="color: var(--ad-text);">
                                        {{ $revCat?->name ?? 'None' }}
                                        @if($revCatId != $selected->category_id)
                                            <span class="badge bg-warning text-dark ms-2" style="font-size:9px;">MODIFIED</span>
                                        @endif
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <div class="small fw-bold text-uppercase mb-1" style="color: var(--ad-text-muted);">Delivery Instructions</div>
                                    <div class="small p-2 rounded border {{ ($rev['delivery_instructions'] ?? '') !== $selected->delivery_instructions ? 'diff-highlight' : '' }}" style="background: var(--ad-hover-bg); border-color: var(--ad-border) !important; color: var(--ad-text);">
                                        {!! nl2br(e($rev['delivery_instructions'] ?? $selected->delivery_instructions)) !!}
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <div class="small fw-bold text-uppercase mb-1" style="color: var(--ad-text-muted);">Description</div>
                                    <div class="small p-2 rounded border {{ ($rev['description'] ?? '') !== $selected->description ? 'diff-highlight' : '' }}" style="background: var(--ad-hover-bg); border-color: var(--ad-border) !important; color: var(--ad-text); max-height: 200px; overflow-y: auto;">
                                        {!! nl2br(e($rev['description'] ?? $selected->description)) !!}
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <div class="small fw-bold text-uppercase mb-1" style="color: var(--ad-text-muted);">Proposed Variants / Pricing</div>
                                    @if(!empty($rev['variants']))
                                        @foreach($rev['variants'] as $v)
                                        <div class="variant-card p-2 diff-highlight mb-2">
                                            <div class="d-flex justify-content-between align-items-center">
                                                <span class="fw-bold small" style="color: var(--ad-text);">{{ $v['name'] ?? 'Option' }}</span>
                                                <span class="text-success fw-bold">${{ number_format($v['price'] ?? 0, 2) }}</span>
                                            </div>
                                        </div>
                                        @endforeach
                                    @else
                                        <div class="small" style="color: var(--ad-text-muted);">No variant pricing changes.</div>
                                    @endif
                                </div>
                            </div>
                        </div>

                        {{-- Reject Revision Modal --}}
                        <div class="modal fade" id="rejectRevisionModal" tabindex="-1">
                            <div class="modal-dialog modal-dialog-centered">
                                <div class="modal-content admin-modal-box" style="border-color: rgba(239,68,68,0.3);">
                                    <div class="modal-header">
                                        <h5 class="modal-title fw-bold text-danger"><i class="fas fa-times me-2"></i>Reject Product Revisions</h5>
                                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                    </div>
                                    <form method="POST" action="{{ route('admin.products.revisions.reject', $selected->id) }}">
                                        @csrf
                                        <div class="modal-body">
                                            <p class="small" style="color: var(--ad-text-muted);">The submitted changes will be discarded. The existing live product will remain active on the marketplace without changes.</p>
                                            <div class="mb-3">
                                                <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Feedback / Rejection Reason <span class="text-danger">*</span></label>
                                                <textarea name="admin_notes" class="form-control" rows="3" required placeholder="Explain why revisions cannot be accepted..."></textarea>
                                            </div>
                                        </div>
                                        <div class="modal-footer">
                                            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
                                            <button type="submit" class="btn btn-danger fw-bold">Reject & Keep Current Live</button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>

                    @else
                        {{-- ══════════════ NEW SUBMISSION REVIEW ══════════════ --}}
                        <div class="row g-4">
                            <div class="col-lg-8">
                                <div class="mb-4">
                                    <span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 mb-2">
                                        <i class="fas fa-clock me-1"></i> New Product Submission
                                    </span>
                                    <h2 class="h3 fw-bold text-white mb-1">{{ $selected->title }}</h2>
                                    <div class="text-muted small d-flex align-items-center gap-3 flex-wrap">
                                        <span><i class="fas fa-store text-indigo me-1"></i> {{ $selected->vendor->vendorProfile?->brand_name ?? $selected->vendor->name }}</span>
                                        <span>&bull;</span>
                                        <span><i class="fas fa-folder text-info me-1"></i> {{ $selected->category?->name ?? 'Uncategorized' }}</span>
                                        <span>&bull;</span>
                                        <span><i class="fas fa-clock text-secondary me-1"></i> Submitted {{ $selected->created_at->diffForHumans() }}</span>
                                    </div>
                                </div>

                                {{-- Images --}}
                                @if($selected->images->isNotEmpty())
                                <div class="card bento-card p-4 mb-4">
                                    <h5 class="fw-bold text-white mb-3"><i class="fas fa-images text-indigo me-2"></i>Product Gallery Images</h5>
                                    <div class="d-flex gap-3 flex-wrap">
                                        @foreach($selected->images as $img)
                                        <div class="position-relative">
                                            <img src="{{ asset($img->path) }}" alt="Preview"
                                                 style="width: 100px; height: 100px; object-fit: cover; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); cursor: pointer;"
                                                 onclick="openLightbox('{{ asset($img->path) }}')">
                                            @if($img->is_primary)
                                            <span class="badge bg-indigo position-absolute top-0 start-0 m-1" style="font-size: 8px;">Thumbnail</span>
                                            @endif
                                        </div>
                                        @endforeach
                                    </div>
                                </div>
                                @endif

                                {{-- Description --}}
                                <div class="card bento-card p-4 mb-4">
                                    <h5 class="fw-bold mb-3" style="color: var(--ad-text);"><i class="fas fa-align-left text-indigo me-2"></i>Product Description</h5>
                                    <div style="line-height: 1.7; font-size: 14px; color: var(--ad-text);">
                                        {!! nl2br(e($selected->description)) !!}
                                    </div>
                                </div>

                                {{-- Delivery Instructions --}}
                                <div class="card bento-card p-4 mb-4">
                                     <h5 class="fw-bold mb-3" style="color: var(--ad-text);"><i class="fas fa-truck-ramp-box text-indigo me-2"></i>Customer Delivery Instructions</h5>
                                     <div class="small p-3 rounded border" style="background: var(--ad-hover-bg); border-color: var(--ad-border) !important; color: var(--ad-text);">
                                         {!! nl2br(e($selected->delivery_instructions ?: 'No specific buyer instructions provided.')) !!}
                                     </div>
                                 </div>

                                 {{-- Variants & Stock Inspection --}}
                                 <div class="card bento-card p-4 mb-4">
                                     <h5 class="fw-bold mb-3" style="color: var(--ad-text);"><i class="fas fa-layer-group text-indigo me-2"></i>Variants & Digital Payloads ({{ $selected->variants->count() }})</h5>
                                     @foreach($selected->variants as $variant)
                                     @php 
                                         $cfg = $variant->delivery_config ?? [];
                                         $method = $cfg['method'] ?? $selected->delivery_method ?? 'manual';
                                     @endphp
                                     <div class="variant-card">
                                         <div class="d-flex justify-content-between align-items-center mb-2">
                                             <div>
                                                 <span class="fw-bold fs-6" style="color: var(--ad-text);">{{ $variant->name }}</span>
                                                 <span class="badge bg-secondary ms-2 small">{{ $variant->duration_days ? $variant->duration_days . ' Days' : 'Lifetime' }}</span>
                                             </div>
                                             <div class="fw-bold text-success fs-6">${{ number_format($variant->price, 2) }}</div>
                                         </div>

                                         {{-- Method payload specs --}}
                                         <div class="p-3 rounded border mt-3" style="background: var(--ad-bg-card); border-color: var(--ad-border) !important;">
                                             <div class="d-flex justify-content-between align-items-center mb-2">
                                                 <span class="small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Fulfillment Strategy:</span>
                                                 <span class="badge bg-indigo-subtle text-indigo">{{ strtoupper(str_replace('_', ' ', $method)) }}</span>
                                             </div>

                                             @if($method === 'license_key')
                                                 @php 
                                                     $availKeys = $variant->licenseKeys->where('status', 'available')->count();
                                                     $totalKeys = $variant->licenseKeys->count();
                                                 @endphp
                                                 <div class="d-flex justify-content-between align-items-center pt-2 border-top" style="border-color: var(--ad-border) !important;">
                                                     <span class="small" style="color: var(--ad-text-muted);">License Stock Pool:</span>
                                                     <span class="badge {{ $availKeys > 0 ? 'bg-success' : 'bg-danger' }}">
                                                         {{ $availKeys }} available / {{ $totalKeys }} total
                                                     </span>
                                                 </div>
                                             @elseif($method === 'account_credentials')
                                                 @php 
                                                     $availAccs = $variant->accountInventories->where('status', 'available')->count();
                                                     $totalAccs = $variant->accountInventories->count();
                                                 @endphp
                                                 <div class="d-flex justify-content-between align-items-center pt-2 border-top" style="border-color: var(--ad-border) !important;">
                                                     <span class="small" style="color: var(--ad-text-muted);">Account Pool:</span>
                                                     <span class="badge {{ $availAccs > 0 ? 'bg-success' : 'bg-danger' }}">
                                                         {{ $availAccs }} available / {{ $totalAccs }} total
                                                     </span>
                                                 </div>
                                             @endif
                                         </div>
                                     </div>
                                     @endforeach
                                 </div>
                            </div>

                            {{-- Decision Station --}}
                            <div class="col-lg-4">
                                {{-- Approve Card --}}
                                <div class="card bento-card p-4 mb-4" style="border-color: rgba(16,185,129,0.3); background: rgba(16,185,129,0.02);">
                                    <h5 class="fw-bold text-success mb-2"><i class="fas fa-check-circle me-2"></i>Approve Submission</h5>
                                    <p class="small mb-3" style="color: var(--ad-text-muted);">Publish listing live on XSITE storefront immediately for customer checkout.</p>
                                    <form method="POST" action="{{ route('admin.products.approve', $selected->id) }}">
                                        @csrf
                                        <button type="submit" class="btn btn-success fw-bold w-100 py-2">
                                            <i class="fas fa-check me-1"></i> Approve & Publish
                                        </button>
                                    </form>
                                </div>

                                {{-- Reject Card --}}
                                <div class="card bento-card p-4 mb-4" style="border-color: rgba(239,68,68,0.3); background: rgba(239,68,68,0.02);">
                                    <h5 class="fw-bold text-danger mb-2"><i class="fas fa-times-circle me-2"></i>Reject Submission</h5>
                                    <p class="small mb-3" style="color: var(--ad-text-muted);">Notify vendor with actionable feedback on necessary corrections.</p>
                                    <form method="POST" action="{{ route('admin.products.reject', $selected->id) }}">
                                        @csrf
                                        <div class="mb-3">
                                            <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Rejection Reason <span class="text-danger">*</span></label>
                                            <textarea name="admin_notes" class="form-control" rows="3" required placeholder="Specify why this product cannot be approved..."></textarea>
                                        </div>
                                        <button type="submit" class="btn btn-danger fw-bold w-100 py-2">
                                            <i class="fas fa-times me-1"></i> Reject Product
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    @endif
                @else
                    <div class="text-center py-5 text-muted">Select an item from the queue to inspect details.</div>
                @endif
            </div>
        </div>
    @endif
</div>

{{-- Lightbox modal --}}
<div id="lightbox" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,0.9); z-index:9999; align-items:center; justify-content:center;" onclick="this.style.display='none'">
    <img id="lightboxImg" src="" style="max-width:90vw; max-height:90vh; border-radius:12px; box-shadow: 0 25px 50px rgba(0,0,0,0.5);">
</div>
@endsection

@push('scripts')
<script>
function openLightbox(src) {
    document.getElementById('lightboxImg').src = src;
    document.getElementById('lightbox').style.display = 'flex';
}
</script>
@endpush
