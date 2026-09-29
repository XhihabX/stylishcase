@extends('layouts.admin')
@section('page_title', 'KYC Compliance Station')

@push('styles')
<style>
    .compliance-card {
        background: var(--ad-bg-card);
        border-radius: 16px;
        border: 1px solid var(--ad-border);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        margin-bottom: 24px;
        overflow: hidden;
    }
    .compliance-header {
        padding: 16px 22px;
        border-bottom: 1px solid var(--ad-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
    }
    .compliance-body {
        padding: 22px;
    }

    /* Document cards */
    .doc-preview-card {
        border-radius: 12px;
        border: 1px solid var(--ad-border);
        background: var(--ad-hover-bg);
        overflow: hidden;
        transition: transform 0.2s, border-color 0.2s;
    }
    .doc-preview-card:hover {
        transform: translateY(-2px);
        border-color: var(--ad-accent);
    }
    .doc-preview-img {
        width: 100%;
        height: 160px;
        object-fit: cover;
        cursor: zoom-in;
        display: block;
        transition: opacity 0.2s;
    }
    .doc-preview-img:hover {
        opacity: 0.9;
    }
    .doc-pdf-fallback {
        height: 160px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: rgba(99, 102, 241, 0.05);
        color: var(--ad-accent);
        cursor: pointer;
    }

    /* Lightbox */
    #docLightbox {
        display: none;
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: rgba(3, 7, 18, 0.92);
        backdrop-filter: blur(8px);
        align-items: center;
        justify-content: center;
        padding: 24px;
    }
    #docLightbox.is-open {
        display: flex;
    }
    #docLightbox img {
        max-width: 90vw;
        max-height: 88vh;
        border-radius: 16px;
        box-shadow: 0 25px 60px rgba(0,0,0,0.8);
        border: 1px solid rgba(255,255,255,0.1);
    }

    .data-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 0;
        border-bottom: 1px solid var(--ad-border);
        font-size: 13px;
    }
    .data-row:last-child {
        border-bottom: none;
    }
    .data-label {
        color: var(--ad-text-muted);
        font-weight: 600;
    }
    .data-val {
        color: var(--ad-text);
        font-weight: 600;
        text-align: right;
    }
</style>
@endpush

@section('admin_content')

{{-- Header --}}
<div class="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 mb-4">
    <div>
        <div class="d-flex align-items-center gap-2 mb-1">
            <a href="{{ route('admin.vendors.index') }}" class="text-muted" style="text-decoration:none;"><i class="fas fa-arrow-left"></i> Vendors</a>
            <span class="text-muted">/</span>
            <span class="fw-bold" style="color:var(--ad-text);">KYC Verification Station</span>
        </div>
        <h1 class="fw-bold mb-0" style="font-size: 22px; color: var(--ad-text);">
            {{ $vendorProfile->brand_name ?? 'Vendor Store' }}
            <span class="badge bg-opacity-20 ms-2 {{ $vendorProfile->kyc_status === 'approved' ? 'bg-success text-success' : ($vendorProfile->kyc_status === 'pending' ? 'bg-warning text-warning' : 'bg-danger text-danger') }}" style="font-size:12px; border-radius:8px;">
                {{ strtoupper($vendorProfile->kyc_status) }}
            </span>
        </h1>
    </div>
    
    <div class="d-flex align-items-center gap-2">
        <a href="{{ route('admin.vendors.show', $vendorProfile->id) }}" class="btn btn-outline-secondary btn-sm px-3 py-2 rounded-3" style="color:var(--ad-text);border-color:var(--ad-border);">
            <i class="fas fa-store me-1"></i> Store Profile
        </a>
    </div>
</div>

<div class="row g-4">

    {{-- LEFT: 5-DOCUMENT COMPLIANCE DOSSIER (8 Cols) --}}
    <div class="col-12 col-xl-8">
        
        <!-- Document Dossier Card -->
        <div class="compliance-card">
            <div class="compliance-header">
                <div class="d-flex align-items-center gap-2">
                    <i class="fas fa-id-card-clip text-indigo-400"></i>
                    <span class="fw-bold text-white" style="font-size: 15px;">Official Identity & Address Verification Documents</span>
                </div>
                <span class="badge bg-primary bg-opacity-15 text-indigo-300 px-3 py-1 fw-bold rounded-pill" style="font-size:11px;">
                    {{ $docType }}
                </span>
            </div>
            
            <div class="compliance-body">
                <p class="text-muted mb-4" style="font-size: 13px;">
                    Click any document thumbnail to inspect in full-resolution zoom. Verify that the name, photo, and details match the legal records.
                </p>

                <div class="row g-3">
                    
                    {{-- 1. Front Side --}}
                    <div class="col-12 col-sm-6 col-md-4">
                        <div class="doc-preview-card">
                            @if($kyc->nid_front_path)
                                <img src="{{ xsite_asset($kyc->nid_front_path) }}" class="doc-preview-img" onclick="openLightbox(this.src)" alt="ID Front">
                            @else
                                <div class="doc-pdf-fallback"><i class="fas fa-file-excel fs-2 mb-2 text-danger"></i><span>Missing</span></div>
                            @endif
                            <div class="p-3 border-top d-flex align-items-center justify-content-between" style="background: var(--ad-bg-card); border-color: var(--ad-border) !important;">
                                <span class="fw-bold" style="font-size: 12px; color: var(--ad-text);">1. ID Front Side</span>
                                @if($kyc->nid_front_path)
                                    <a href="{{ xsite_asset($kyc->nid_front_path) }}" target="_blank" class="text-muted" title="Download"><i class="fas fa-arrow-up-right-from-square"></i></a>
                                @endif
                            </div>
                        </div>
                    </div>

                    {{-- 2. Back Side --}}
                    <div class="col-12 col-sm-6 col-md-4">
                        <div class="doc-preview-card">
                            @if($kyc->nid_back_path)
                                <img src="{{ xsite_asset($kyc->nid_back_path) }}" class="doc-preview-img" onclick="openLightbox(this.src)" alt="ID Back">
                            @else
                                <div class="doc-pdf-fallback"><i class="fas fa-file-excel fs-2 mb-2 text-danger"></i><span>Missing</span></div>
                            @endif
                            <div class="p-3 border-top d-flex align-items-center justify-content-between" style="background: var(--ad-bg-card); border-color: var(--ad-border) !important;">
                                <span class="fw-bold" style="font-size: 12px; color: var(--ad-text);">2. ID Back Side</span>
                                @if($kyc->nid_back_path)
                                    <a href="{{ xsite_asset($kyc->nid_back_path) }}" target="_blank" class="text-muted" title="Download"><i class="fas fa-arrow-up-right-from-square"></i></a>
                                @endif
                            </div>
                        </div>
                    </div>

                    {{-- 3. Selfie with ID --}}
                    <div class="col-12 col-sm-6 col-md-4">
                        <div class="doc-preview-card">
                            @if($kyc->selfie_path)
                                <img src="{{ xsite_asset($kyc->selfie_path) }}" class="doc-preview-img" onclick="openLightbox(this.src)" alt="Selfie with ID">
                            @else
                                <div class="doc-pdf-fallback"><i class="fas fa-file-excel fs-2 mb-2 text-danger"></i><span>Missing</span></div>
                            @endif
                            <div class="p-3 border-top d-flex align-items-center justify-content-between" style="background: var(--ad-bg-card); border-color: var(--ad-border) !important;">
                                <span class="fw-bold" style="font-size: 12px; color: var(--ad-text);">3. Selfie with ID</span>
                                @if($kyc->selfie_path)
                                    <a href="{{ xsite_asset($kyc->selfie_path) }}" target="_blank" class="text-muted" title="Download"><i class="fas fa-arrow-up-right-from-square"></i></a>
                                @endif
                            </div>
                        </div>
                    </div>

                    {{-- 4. Proof of Address (Utility Bill) --}}
                    <div class="col-12 col-sm-6">
                        <div class="doc-preview-card">
                            @if($kyc->utility_bill_path)
                                @php $isPdf = str_ends_with(strtolower($kyc->utility_bill_path), '.pdf'); @endphp
                                @if($isPdf)
                                    <a href="{{ xsite_asset($kyc->utility_bill_path) }}" target="_blank" class="doc-pdf-fallback text-decoration-none">
                                        <i class="fas fa-file-pdf fs-1 mb-2 text-danger"></i>
                                        <span class="fw-bold" style="font-size:12px; color: var(--ad-text);">Utility Bill (PDF)</span>
                                        <span class="small" style="font-size:11px; color: var(--ad-text-muted);">Click to view in new tab</span>
                                    </a>
                                @else
                                    <img src="{{ xsite_asset($kyc->utility_bill_path) }}" class="doc-preview-img" onclick="openLightbox(this.src)" alt="Utility Bill">
                                @endif
                            @else
                                <div class="doc-pdf-fallback"><i class="fas fa-file-invoice fs-2 mb-2 text-muted"></i><span>Not Provided</span></div>
                            @endif
                            <div class="p-3 border-top d-flex align-items-center justify-content-between" style="background: var(--ad-bg-card); border-color: var(--ad-border) !important;">
                                <div>
                                    <span class="fw-bold d-block" style="font-size: 12px; color: var(--ad-text);">4. Proof of Address</span>
                                    <span style="font-size: 11px; color: var(--ad-text-muted);">Utility Bill</span>
                                </div>
                                @if($kyc->utility_bill_path)
                                    <a href="{{ xsite_asset($kyc->utility_bill_path) }}" target="_blank" class="btn btn-sm btn-outline-secondary px-2 py-1" style="font-size:11px;">View File</a>
                                @endif
                            </div>
                        </div>
                    </div>

                    {{-- 5. Bank Statement Verification --}}
                    <div class="col-12 col-sm-6">
                        <div class="doc-preview-card">
                            @if($kyc->bank_statement_path)
                                @php $isPdf = str_ends_with(strtolower($kyc->bank_statement_path), '.pdf'); @endphp
                                @if($isPdf)
                                    <a href="{{ xsite_asset($kyc->bank_statement_path) }}" target="_blank" class="doc-pdf-fallback text-decoration-none">
                                        <i class="fas fa-file-invoice-dollar fs-1 mb-2 text-warning"></i>
                                        <span class="fw-bold" style="font-size:12px; color: var(--ad-text);">Bank Statement (PDF)</span>
                                        <span class="small" style="font-size:11px; color: var(--ad-text-muted);">Click to view in new tab</span>
                                    </a>
                                @else
                                    <img src="{{ xsite_asset($kyc->bank_statement_path) }}" class="doc-preview-img" onclick="openLightbox(this.src)" alt="Bank Statement">
                                @endif
                            @else
                                <div class="doc-pdf-fallback"><i class="fas fa-building-columns fs-2 mb-2 text-muted"></i><span>Not Provided</span></div>
                            @endif
                            <div class="p-3 border-top d-flex align-items-center justify-content-between" style="background: var(--ad-bg-card); border-color: var(--ad-border) !important;">
                                <div>
                                    <span class="fw-bold d-block" style="font-size: 12px; color: var(--ad-text);">5. Bank Verification</span>
                                    <span style="font-size: 11px; color: var(--ad-text-muted);">Bank Statement</span>
                                </div>
                                @if($kyc->bank_statement_path)
                                    <a href="{{ xsite_asset($kyc->bank_statement_path) }}" target="_blank" class="btn btn-sm btn-outline-secondary px-2 py-1" style="font-size:11px;">View File</a>
                                @endif
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>

        <!-- Submitted Legal Identity & Decrypted Credentials -->
        <div class="compliance-card">
            <div class="compliance-header">
                <span class="fw-bold text-white" style="font-size: 15px;"><i class="fas fa-shield-check text-emerald-400 me-2"></i>Decrypted Government Identity Details</span>
            </div>
            <div class="compliance-body">
                <div class="data-row">
                    <span class="data-label">Document Identification Type</span>
                    <span class="data-val text-indigo-400">{{ $docType }}</span>
                </div>
                <div class="data-row">
                    <span class="data-label">Decrypted Document Number</span>
                    <span class="data-val font-monospace fw-bold text-emerald-400 fs-6">{{ $docNumber }}</span>
                </div>
                <div class="data-row">
                    <span class="data-label">Legal Name</span>
                    <span class="data-val">{{ $vendorProfile->user?->name ?? 'N/A' }}</span>
                </div>
                <div class="data-row">
                    <span class="data-label">Registered Account Email</span>
                    <span class="data-val">{{ $vendorProfile->user?->email ?? 'N/A' }}</span>
                </div>
                <div class="data-row">
                    <span class="data-label">Submission Date</span>
                    <span class="data-val">{{ $kyc->created_at ? $kyc->created_at->format('M d, Y · H:i A') : 'N/A' }}</span>
                </div>
                @if($kyc->reviewed_at)
                <div class="data-row">
                    <span class="data-label">Previous Review Date</span>
                    <span class="data-val text-muted">{{ $kyc->reviewed_at->format('M d, Y · H:i A') }} (by {{ $kyc->reviewer?->name ?? 'Admin' }})</span>
                </div>
                @endif
                @if($kyc->admin_notes)
                <div class="data-row">
                    <span class="data-label">Previous Admin Notes</span>
                    <span class="data-val text-warning">{{ $kyc->admin_notes }}</span>
                </div>
                @endif
            </div>
        </div>

        <!-- Vendor Withdrawal Bank Account Profile -->
        <div class="compliance-card">
            <div class="compliance-header">
                <span class="fw-bold text-white" style="font-size: 15px;"><i class="fas fa-building-columns text-info me-2"></i>Payout & Banking Profile</span>
            </div>
            <div class="compliance-body">
                @if($bankAccount)
                <div class="data-row">
                    <span class="data-label">Bank Name</span>
                    <span class="data-val">{{ $bankAccount->bank_name ?? 'N/A' }}</span>
                </div>
                <div class="data-row">
                    <span class="data-label">Account Holder Name</span>
                    <span class="data-val">{{ $bankAccount->account_holder_name ?? $vendorProfile->user?->name }}</span>
                </div>
                <div class="data-row">
                    <span class="data-label">Bank Account Number</span>
                    <span class="data-val font-monospace">{{ $bankAccount->account_number ?? 'N/A' }}</span>
                </div>
                <div class="data-row">
                    <span class="data-label">Branch & Routing</span>
                    <span class="data-val">{{ $bankAccount->branch_name ?? 'N/A' }} &bull; Routing: {{ $bankAccount->routing_number ?? 'N/A' }}</span>
                </div>
                <div class="data-row">
                    <span class="data-label">Mobile Banking</span>
                    <span class="data-val">{{ $bankAccount->mobile_banking_provider ? ucfirst($bankAccount->mobile_banking_provider) . ' (' . $bankAccount->mobile_banking_number . ')' : 'None' }}</span>
                </div>
                @else
                <div class="text-muted py-2" style="font-size: 13px;">
                    Vendor has not yet configured their withdrawal bank account.
                </div>
                @endif
            </div>
        </div>

        <!-- GDPR & Policy Consent Logs -->
        <div class="compliance-card">
            <div class="compliance-header">
                <span class="fw-bold text-white" style="font-size: 15px;"><i class="fas fa-file-contract text-warning me-2"></i>GDPR & Policy Consent Records</span>
            </div>
            <div class="compliance-body p-0">
                <div class="table-responsive">
                    <table class="ad-table mb-0">
                        <thead>
                            <tr>
                                <th>Consent Type</th>
                                <th>Version</th>
                                <th>IP Address</th>
                                <th>Timestamp</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($consentLogs as $consent)
                            <tr>
                                <td class="fw-bold text-white">{{ ucwords(str_replace('_', ' ', $consent->consent_type)) }}</td>
                                <td><span class="badge bg-secondary" style="font-size:10px;">{{ $consent->version ?? 'v1.0' }}</span></td>
                                <td class="font-monospace text-muted" style="font-size: 11.5px;">{{ $consent->ip_address ?? '127.0.0.1' }}</td>
                                <td class="text-muted" style="font-size: 11.5px;">{{ $consent->consented_at ? $consent->consented_at->format('M d, Y H:i') : $consent->created_at->format('M d, Y H:i') }}</td>
                            </tr>
                            @empty
                            <tr>
                                <td colspan="4" class="text-center py-3 text-muted">No explicit consent records found.</td>
                            </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

    </div>

    {{-- RIGHT: ACTION STATION & DECISION PANEL (4 Cols) --}}
    <div class="col-12 col-xl-4">

        <!-- Vendor Store Metrics Card -->
        <div class="compliance-card mb-4">
            <div class="compliance-header">
                <span class="fw-bold" style="font-size: 14px; color: var(--ad-text);"><i class="fas fa-store text-indigo-400 me-2"></i>Store Summary</span>
            </div>
            <div class="compliance-body">
                <div class="d-flex align-items-center gap-3 mb-3">
                    <div class="ad-topbar-avatar" style="width:48px;height:48px;font-size:18px;border-radius:14px; background: rgba(99,102,241,0.15); color: var(--ad-accent); display:flex; align-items:center; justify-content:center; font-weight:800;">
                        {{ strtoupper(substr($vendorProfile->brand_name ?? 'V', 0, 1)) }}
                    </div>
                    <div>
                        <div class="fw-bold fs-6" style="color: var(--ad-text);">{{ $vendorProfile->brand_name }}</div>
                        <div style="font-size: 12px; color: var(--ad-text-muted);">Joined {{ $vendorProfile->created_at->format('M Y') }}</div>
                    </div>
                </div>

                <div class="p-3 rounded-3 mb-3" style="background: var(--ad-hover-bg); border: 1px solid var(--ad-border);">
                    <div class="d-flex justify-content-between mb-2" style="font-size: 12.5px;">
                        <span style="color: var(--ad-text-muted);">Current Commission:</span>
                        <strong style="color: var(--ad-text);">{{ $vendorProfile->commission_rate ? $vendorProfile->commission_rate . '%' : 'Default (' . get_setting('default_commission', get_setting('vendor_commission_rate', '10')) . '%)' }}</strong>
                    </div>
                    <div class="d-flex justify-content-between mb-2" style="font-size: 12.5px;">
                        <span style="color: var(--ad-text-muted);">Total Products:</span>
                        <strong style="color: var(--ad-text);">{{ number_format($productsCount) }} items</strong>
                    </div>
                    <div class="d-flex justify-content-between" style="font-size: 12.5px;">
                        <span style="color: var(--ad-text-muted);">Paid Orders:</span>
                        <strong class="text-emerald-400 text-success">{{ number_format($salesCount) }} sales</strong>
                    </div>
                </div>
            </div>
        </div>

        <!-- Compliance Decision Station -->
        <div class="compliance-card" style="border-color: rgba(99, 102, 241, 0.3);">
            <div class="compliance-header" style="background: rgba(99, 102, 241, 0.08);">
                <span class="fw-bold" style="font-size: 15px; color: var(--ad-text);"><i class="fas fa-gavel text-indigo-400 me-2"></i>Compliance Decision</span>
            </div>
            <div class="compliance-body">
                
                {{-- APPROVE FORM --}}
                @admincan('vendors', 'approve')
                <div class="mb-4">
                    <p class="mb-3" style="font-size: 12.5px; line-height: 1.5; color: var(--ad-text-muted);">
                        Approving will immediately mark this vendor as <strong>Verified</strong>, send a confirmation email, and permit them to publish digital products.
                    </p>
                    <form method="POST" action="{{ route('admin.vendors.kyc.approve', $vendorProfile->id) }}" onsubmit="return confirm('Confirm approval of this vendor KYC?');">
                        @csrf
                        <button type="submit" class="btn w-100 py-3 fw-bold text-white d-flex align-items-center justify-content-center gap-2 rounded-3 shadow" style="background: linear-gradient(135deg, #10B981, #059669); border:none;">
                            <i class="fas fa-shield-check fs-5"></i> Approve Vendor Identity
                        </button>
                    </form>
                </div>
                @endadmincan

                <hr style="border-color: var(--ad-border);">

                {{-- REJECT FORM --}}
                @admincan('vendors', 'reject')
                <div class="mt-4">
                    <label class="fw-bold text-danger mb-2 d-block" style="font-size: 12.5px;">
                        <i class="fas fa-times-circle me-1"></i> Reject KYC with Explanation
                    </label>
                    <p class="mb-2" style="font-size: 11.5px; color: var(--ad-text-muted);">
                        This reason will be recorded in the audit log and emailed directly to the vendor with instructions on what documents need resubmission.
                    </p>
                    <form method="POST" action="{{ route('admin.vendors.kyc.reject', $vendorProfile->id) }}" onsubmit="return confirm('Are you sure you want to reject this KYC submission?');">
                        @csrf
                        <textarea name="admin_notes" class="form-control mb-3" rows="4" required placeholder="e.g. The selfie image is blurry and does not clearly display the document number. Please resubmit a well-lit photo." style="font-size:13px;"></textarea>
                        
                        <button type="submit" class="btn btn-outline-danger w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 rounded-3">
                            <i class="fas fa-xmark"></i> Reject Submission
                        </button>
                    </form>
                </div>
                @endadmincan

            </div>
        </div>

    </div>

</div>

{{-- Fullscreen Document Lightbox --}}
<div id="docLightbox" onclick="closeLightbox()">
    <img id="docLightboxImg" src="" alt="Full Resolution Preview">
</div>

@endsection

@push('scripts')
<script>
    function openLightbox(src) {
        if (!src) return;
        document.getElementById('docLightboxImg').src = src;
        document.getElementById('docLightbox').classList.add('is-open');
    }
    function closeLightbox() {
        document.getElementById('docLightbox').classList.remove('is-open');
    }
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeLightbox();
    });
</script>
@endpush

