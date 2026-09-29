@extends('layouts.admin')
@section('page_title', 'Pages (CMS)')

@push('styles')
<style>
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; margin-top: 4px; }
    
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 24px;
        border: 1px solid var(--ad-border);
        box-shadow: 0 4px 20px rgba(0,0,0,0.05);
        padding: 0;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .neo-table th { font-size: 10px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; padding: 16px 24px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap; }
    .neo-table td { padding: 16px 24px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s; }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    .neo-btn-primary { background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    .neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 8px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; text-decoration: none; }
    .neo-btn-outline:hover { background: var(--ad-hover-bg); color: var(--ad-text); }
</style>
@endpush

@section('admin_content')
<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-file-alt" style="color:#818CF8;"></i> Dynamic Pages</h1>
        <p class="page-subtitle">Manage your policies, terms, and custom CMS pages</p>
    </div>
    <a href="{{ route('admin.pages.create') }}" class="neo-btn-primary">
        <i class="fas fa-plus"></i> Create Page
    </a>
</div>

<div class="bento-box">
    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Title</th>
                    <th>URL Slug</th>
                    <th>Status</th>
                    <th style="text-align: right;">Actions</th>
                </tr>
            </thead>
            <tbody>
                @forelse($pages as $page)
                @php
                    $legalUrls = [
                        'terms'            => route('terms'),
                        'terms-of-service' => route('terms'),
                        'privacy'          => route('privacy'),
                        'privacy-policy'   => route('privacy'),
                        'refund-policy'    => route('refund-policy'),
                        'refund'           => route('refund-policy'),
                        'vendor-agreement' => route('legal.vendor'),
                        'prohibited-items' => route('legal.prohibited'),
                        'cookie-policy'    => route('legal.cookies'),
                    ];
                    $isLegal = isset($legalUrls[$page->slug]);
                    $liveUrl = $isLegal ? $legalUrls[$page->slug] : url('/page/' . $page->slug);
                    $displayPath = parse_url($liveUrl, PHP_URL_PATH) ?? ('/' . $page->slug);
                @endphp
                <tr>
                    <td style="font-weight: 700; color: var(--ad-text);">
                        {{ $page->title }}
                        @if($isLegal)
                            <span class="badge ms-2" style="background: rgba(99,102,241,0.15); color: #818CF8; border: 1px solid rgba(99,102,241,0.3); font-size: 10.5px; font-weight: 700; border-radius: 6px; padding: 3px 8px;">
                                <i class="fas fa-balance-scale me-1"></i> Legal Policy
                            </span>
                        @endif
                    </td>
                    <td style="font-family: monospace; font-size: 12px; color: var(--ad-text-muted);">{{ $displayPath }}</td>
                    <td>
                        @if($page->status === 'published')
                            <span class="badge" style="background: rgba(16,185,129,0.15); color: #34D399; border: 1px solid rgba(16,185,129,0.3); font-weight: 700; border-radius: 8px; padding: 5px 10px;">Published</span>
                        @else
                            <span class="badge" style="background: rgba(245,158,11,0.15); color: #FBBF24; border: 1px solid rgba(245,158,11,0.3); font-weight: 700; border-radius: 8px; padding: 5px 10px;">Draft</span>
                        @endif
                    </td>
                    <td style="text-align: right;">
                        <div class="d-inline-flex gap-2">
                            <a href="{{ $liveUrl }}" target="_blank" class="neo-btn-outline" title="View Live">
                                <i class="fas fa-external-link-alt"></i>
                            </a>
                            <a href="{{ route('admin.pages.edit', $page) }}" class="neo-btn-outline" title="Edit">
                                <i class="fas fa-edit"></i>
                            </a>
                            @if(!$isLegal)
                                <form action="{{ route('admin.pages.destroy', $page) }}" method="POST" class="d-inline" onsubmit="return confirm('Are you sure you want to delete this page?');">
                                    @csrf
                                    @method('DELETE')
                                    <button class="neo-btn-outline" style="color: #EF4444; border-color: rgba(239,68,68,0.3);" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </form>
                            @endif
                        </div>
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="4" class="text-center py-5">
                        <div style="width: 64px; height: 64px; border-radius: 20px; background: var(--ad-input-bg); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; color: var(--ad-text-muted); font-size: 24px; border: 1px solid var(--ad-border);">
                            <i class="fas fa-file-alt"></i>
                        </div>
                        <div style="font-size: 15px; font-weight: 700; color: var(--ad-text); margin-bottom: 4px;">No pages found</div>
                        <p style="font-size: 13px; color: var(--ad-text-muted); margin: 0;">Get started by creating your first dynamic page.</p>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
