@extends('layouts.admin')
@section('page_title', 'Digital Products')

@push('styles')
<style>
    .kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 20px; }
    .kpi-card {
        background: var(--ad-bg-card); border-radius: 12px; padding: 14px 18px;
        border: 1px solid var(--ad-border); position: relative; overflow: hidden;
        transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .kpi-card:hover { transform: translateY(-2px); border-color: var(--ad-accent); }
    .kpi-icon {
        width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
        font-size: 15px; margin-bottom: 10px;
    }
    .kpi-val { font-size: 22px; font-weight: 800; color: var(--ad-text); line-height: 1; letter-spacing: -0.5px; }
    .kpi-lbl { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 0.6px; margin-top: 5px; }

    /* Filter tabs */
    .filter-tabs {
        display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px; border-bottom: 1px solid var(--ad-border);
        margin-bottom: 20px;
    }
    .filter-tab {
        padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 700; text-decoration: none;
        color: var(--ad-text-muted); background: transparent; transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px;
        border: 1px solid transparent; white-space: nowrap;
    }
    .filter-tab:hover { color: var(--ad-text); background: var(--ad-hover-bg); }
    .filter-tab.active {
        color: #fff; background: var(--ad-accent); border-color: var(--ad-accent);
        box-shadow: 0 2px 8px rgba(99,102,241,0.25);
    }
    .filter-tab .badge-count {
        background: rgba(0,0,0,0.15); font-size: 10px; padding: 2px 7px; border-radius: 20px;
    }
    .filter-tab.active .badge-count {
        background: rgba(255,255,255,0.25); color: #fff;
    }

    .neo-table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--ad-table-th); padding: 12px 14px; font-weight: 700; border-bottom: 1px solid var(--ad-border); }
    .neo-table td { padding: 12px 14px; font-size: 13px; color: var(--ad-table-td); border-bottom: 1px solid var(--ad-border); vertical-align: middle; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }

    .product-thumb {
        width: 44px; height: 44px; border-radius: 8px; object-fit: cover; flex-shrink: 0;
        border: 1px solid var(--ad-border); background: var(--ad-hover-bg);
    }

    .action-btn-circle {
        width: 32px; height: 32px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
        background: var(--ad-hover-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border);
        transition: all 0.2s ease; text-decoration: none; font-size: 12px;
    }
    .action-btn-circle:hover { background: rgba(99,102,241,0.2); color: var(--ad-accent); border-color: var(--ad-accent); }

    /* Switch */
    .form-check-input {
        background-color: var(--ad-hover-bg); border-color: var(--ad-border); cursor: pointer;
    }
    .form-check-input:checked { background-color: var(--ad-accent); border-color: var(--ad-accent); }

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
    {{-- Page Header --}}
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
            <h1 class="h3 fw-bold mb-1 d-flex align-items-center gap-2" style="color: var(--ad-text);">
                <i class="fas fa-boxes-stacked text-indigo"></i> Digital Products
            </h1>
            <p class="small mb-0" style="color: var(--ad-text-muted);">Manage digital catalog items across all sellers, adjust featured listings, and process approval queues.</p>
        </div>
        <div class="d-flex gap-2">
            <a href="{{ route('admin.products.pending', ['queue' => 'new']) }}" class="btn btn-warning btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
                <i class="fas fa-clock"></i> New Submissions ({{ $counts['pending_review'] }})
            </a>
            <a href="{{ route('admin.products.pending', ['queue' => 'revisions']) }}" class="btn btn-primary btn-sm d-flex align-items-center gap-2 px-3 fw-bold">
                <i class="fas fa-code-compare"></i> Revisions ({{ $counts['pending_revisions'] }})
            </a>
        </div>
    </div>

    {{-- Main Bento Card --}}
    <div class="card bento-card p-4">
        {{-- Status Filter Tabs --}}
        <div class="filter-tabs">
            <a href="{{ route('admin.products.index', array_merge(request()->except('tab', 'page'), ['tab' => 'all'])) }}"
               class="filter-tab {{ $statusTab === 'all' ? 'active' : '' }}">
                <i class="fas fa-list"></i> All Products <span class="badge-count">{{ $counts['all'] }}</span>
            </a>
            <a href="{{ route('admin.products.index', array_merge(request()->except('tab', 'page'), ['tab' => 'pending_review'])) }}"
               class="filter-tab {{ $statusTab === 'pending_review' ? 'active' : '' }}">
                <i class="fas fa-clock text-warning"></i> Pending Review <span class="badge-count">{{ $counts['pending_review'] }}</span>
            </a>
            <a href="{{ route('admin.products.index', array_merge(request()->except('tab', 'page'), ['tab' => 'pending_revisions'])) }}"
               class="filter-tab {{ $statusTab === 'pending_revisions' ? 'active' : '' }}">
                <i class="fas fa-code-compare text-info"></i> Live Revisions <span class="badge-count">{{ $counts['pending_revisions'] }}</span>
            </a>
            <a href="{{ route('admin.products.index', array_merge(request()->except('tab', 'page'), ['tab' => 'approved'])) }}"
               class="filter-tab {{ $statusTab === 'approved' ? 'active' : '' }}">
                <i class="fas fa-check-circle text-success"></i> Live & Approved <span class="badge-count">{{ $counts['approved'] }}</span>
            </a>
            <a href="{{ route('admin.products.index', array_merge(request()->except('tab', 'page'), ['tab' => 'rejected'])) }}"
               class="filter-tab {{ $statusTab === 'rejected' ? 'active' : '' }}">
                <i class="fas fa-ban text-danger"></i> Rejected <span class="badge-count">{{ $counts['rejected'] }}</span>
            </a>
            <a href="{{ route('admin.products.index', array_merge(request()->except('tab', 'page'), ['tab' => 'suspended'])) }}"
               class="filter-tab {{ $statusTab === 'suspended' ? 'active' : '' }}">
                <i class="fas fa-lock text-muted"></i> Suspended <span class="badge-count">{{ $counts['suspended'] }}</span>
            </a>
        </div>

        {{-- Search and Category Filters --}}
        <form method="GET" action="{{ route('admin.products.index') }}" class="row g-3 align-items-center mb-4">
            <input type="hidden" name="tab" value="{{ $statusTab }}">
            <div class="col-md-5">
                <div class="input-group">
                    <span class="input-group-text" style="background: var(--ad-bg-card); border-color: var(--ad-border); color: var(--ad-text-muted);"><i class="fas fa-search"></i></span>
                    <input type="text" name="search" value="{{ request('search') }}" class="form-control" placeholder="Search by product title or vendor brand...">
                </div>
            </div>
            <div class="col-md-4">
                <select name="category_id" class="form-select">
                    <option value="">All Categories</option>
                    @foreach($categories as $category)
                        <option value="{{ $category->id }}" {{ request('category_id') == $category->id ? 'selected' : '' }}>
                            {{ $category->name }}
                        </option>
                    @endforeach
                </select>
            </div>
            <div class="col-auto">
                <button type="submit" class="btn btn-primary px-3 fw-bold">
                    <i class="fas fa-filter me-1"></i> Filter
                </button>
            </div>
            @if(request('search') || request('category_id'))
            <div class="col-auto">
                <a href="{{ route('admin.products.index', ['tab' => $statusTab]) }}" class="btn btn-outline-secondary">
                    Clear
                </a>
            </div>
            @endif
        </form>

        {{-- Products Table --}}
        <div class="table-responsive">
            <table class="table neo-table align-middle mb-0">
                <thead>
                    <tr>
                        <th>Product & Category</th>
                        <th>Vendor Merchant</th>
                        <th>Delivery Type</th>
                        <th>Price Range</th>
                        <th>Featured</th>
                        <th>Status</th>
                        <th class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($products as $product)
                    @php 
                        $primaryImg = $product->images->where('is_primary', true)->first() ?? $product->images->first();
                        $thumbPath = $primaryImg ? asset($primaryImg->path) : asset('assets/images/default-product.png');
                    @endphp
                    <tr>
                        <td>
                            <div class="d-flex align-items-center gap-3">
                                <img src="{{ $thumbPath }}" alt="{{ $product->title }}" class="product-thumb">
                                <div>
                                    <div class="fw-bold text-white fs-6">
                                        <a href="{{ route('product.show', $product->slug) }}" target="_blank" class="text-white text-decoration-none hover-indigo">
                                            {{ Str::limit($product->title, 40) }}
                                        </a>
                                        @if($product->has_pending_edit)
                                            <span class="badge bg-info-subtle text-info border border-info-subtle px-2 py-0 ms-1" style="font-size: 9px;">
                                                <i class="fas fa-code-compare me-1"></i> Has Revision
                                            </span>
                                        @endif
                                    </div>
                                    <div class="text-muted small">
                                        <span class="text-indigo">{{ $product->category?->name ?? 'Uncategorized' }}</span> &bull;
                                        <span class="font-monospace">#{{ $product->id }}</span>
                                    </div>
                                </div>
                            </div>
                        </td>
                        <td>
                            <div class="fw-bold text-white">{{ $product->vendor->vendorProfile?->brand_name ?? $product->vendor->name }}</div>
                            <div class="text-muted small">{{ $product->vendor->email }}</div>
                        </td>
                        <td>
                            @switch($product->delivery_method)
                                @case('license_key')
                                    <span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
                                        <i class="fas fa-key me-1"></i> License Key
                                    </span>
                                    @break
                                @case('download')
                                    <span class="badge bg-info-subtle text-info border border-info-subtle px-2 py-1">
                                        <i class="fas fa-cloud-download me-1"></i> File Download
                                    </span>
                                    @break
                                @case('account_credentials')
                                    <span class="badge bg-purple-subtle text-purple border border-purple-subtle px-2 py-1">
                                        <i class="fas fa-user-shield me-1"></i> Credentials
                                    </span>
                                    @break
                                @default
                                    <span class="badge bg-secondary-subtle text-muted px-2 py-1">
                                        {{ ucfirst(str_replace('_', ' ', $product->delivery_method ?? 'manual')) }}
                                    </span>
                            @endswitch
                        </td>
                        <td>
                            @if($product->variants->isNotEmpty())
                                <div class="fw-bold text-success fs-6">${{ number_format($product->variants->min('price'), 2) }}</div>
                                <div class="text-muted small">{{ $product->variants->count() }} tier(s)</div>
                            @else
                                <span class="text-muted small">No variants</span>
                            @endif
                        </td>
                        <td>
                            <div class="form-check form-switch">
                                <input class="form-check-input" type="checkbox" role="switch"
                                       {{ $product->is_featured ? 'checked' : '' }}
                                       onchange="toggleFeatured({{ $product->id }}, this)">
                            </div>
                        </td>
                        <td>
                            @switch($product->status)
                                @case('approved')
                                    <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-check-circle me-1"></i> Live
                                    </span>
                                    @break
                                @case('pending_review')
                                    <span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-clock me-1"></i> Pending Review
                                    </span>
                                    @break
                                @case('rejected')
                                    <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-times-circle me-1"></i> Rejected
                                    </span>
                                    @break
                                @case('suspended')
                                    <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill">
                                        <i class="fas fa-ban me-1"></i> Suspended
                                    </span>
                                    @break
                                @default
                                    <span class="badge bg-secondary-subtle text-muted px-2 py-1 rounded-pill">{{ ucfirst($product->status) }}</span>
                            @endswitch
                        </td>
                        <td class="text-end">
                            <div class="d-flex justify-content-end gap-1">
                                <a href="{{ route('product.show', $product->slug) }}" target="_blank" class="action-btn-circle" title="View Storefront">
                                    <i class="fas fa-external-link-alt"></i>
                                </a>
                                @if($product->status === 'pending_review' || $product->has_pending_edit)
                                <a href="{{ route('admin.products.pending', ['id' => $product->id, 'queue' => $product->has_pending_edit ? 'revisions' : 'new']) }}" class="action-btn-circle text-warning border-warning" title="Inspect & Moderate">
                                    <i class="fas fa-shield-halved"></i>
                                </a>
                                @endif
                                @if($product->status === 'approved')
                                <button type="button" class="action-btn-circle text-danger" title="Suspend Product"
                                        onclick="openProductSuspendModal({{ $product->id }}, '{{ addslashes($product->title) }}')">
                                    <i class="fas fa-ban"></i>
                                </button>
                                @endif
                            </div>
                        </td>
                    </tr>
                    @empty
                    <tr>
                        <td colspan="7" class="text-center py-5">
                            <div class="text-muted mb-2"><i class="fas fa-box-open fa-3x opacity-50"></i></div>
                            <div class="fw-bold text-white fs-6">No products found</div>
                            <div class="text-muted small">Try selecting another filter or clearing search keywords.</div>
                        </td>
                    </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($products->hasPages())
        <div class="d-flex justify-content-between align-items-center mt-4 pt-3 border-top border-secondary-subtle">
            <div class="text-muted small">
                Showing {{ $products->firstItem() }} to {{ $products->lastItem() }} of {{ $products->total() }} products
            </div>
            <div>
                {{ $products->links() }}
            </div>
        </div>
        @endif
    </div>
</div>

{{-- Product Suspend Modal --}}
<div class="modal fade" id="productSuspendModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content admin-modal-box" style="border-color: rgba(239,68,68,0.3);">
            <div class="modal-header">
                <h5 class="modal-title fw-bold text-danger"><i class="fas fa-ban me-2"></i>Suspend Product Listing</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="productSuspendForm" method="POST" action="">
                @csrf
                <div class="modal-body">
                    <p class="small" style="color: var(--ad-text-muted);">Suspending <strong id="suspendProdTitle" style="color: var(--ad-text);"></strong> will immediately remove it from storefront search, recommendations, and checkout.</p>
                    <div class="mb-3">
                        <label class="form-label small fw-bold text-uppercase" style="color: var(--ad-text-muted);">Reason for Suspension <span class="text-danger">*</span></label>
                        <textarea name="admin_notes" class="form-control" rows="3" required placeholder="Describe reason (e.g. copyright complaint, exhausted license keys)..."></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-danger fw-bold">Confirm Suspension</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
function toggleFeatured(id, checkbox) {
    fetch("{{ url('admin/products') }}/" + id + "/toggle-featured", {
        method: "POST",
        headers: {
            "X-CSRF-TOKEN": "{{ csrf_token() }}",
            "Accept": "application/json",
            "Content-Type": "application/json"
        }
    })
    .then(r => r.json())
    .then(data => {
        if (!data.success) {
            checkbox.checked = !checkbox.checked;
            alert(data.message || "Failed to toggle featured status.");
        }
    })
    .catch(() => {
        checkbox.checked = !checkbox.checked;
        alert("Server error toggling featured status.");
    });
}

function openProductSuspendModal(id, title) {
    document.getElementById('productSuspendForm').action = "{{ url('admin/products') }}/" + id + "/suspend";
    document.getElementById('suspendProdTitle').innerText = title;
    new bootstrap.Modal(document.getElementById('productSuspendModal')).show();
}
</script>
@endpush
