@extends('layouts.admin')
@section('page_title', 'Edit Page')

@push('styles')
<!-- Summernote CSS -->
<link href="https://cdn.jsdelivr.net/npm/summernote@0.8.18/dist/summernote-lite.min.css" rel="stylesheet">
<style>
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; margin-top: 4px; }

    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 24px;
        border: 1px solid var(--ad-border);
        box-shadow: 0 4px 20px rgba(0,0,0,0.05);
        padding: 24px;
        margin-bottom: 24px;
    }
    .bento-header {
        font-size: 14px; font-weight: 700; color: var(--ad-text); margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid var(--ad-border); display: flex; align-items: center; gap: 8px;
    }

    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input, .neo-select {
        width: 100%; background: var(--ad-input-bg); border: 1px solid var(--ad-border); border-radius: 12px;
        padding: 10px 16px; color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif; transition: all 0.2s;
    }
    .neo-select option { background: var(--ad-bg-card); color: var(--ad-text); }
    .neo-input:focus, .neo-select:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-input-bg); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }

    .neo-btn-primary { background: linear-gradient(135deg, #6366F1, #8B5CF6); color: #fff; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 12px; border: none; transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); text-decoration: none; }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    .neo-btn-outline { background: var(--ad-input-bg); color: var(--ad-text); font-size: 13px; font-weight: 600; padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; }
    .neo-btn-outline:hover { background: var(--ad-hover-bg); color: var(--ad-text); }

    .note-editor.note-frame {
        border-color: var(--ad-border) !important;
        border-radius: 12px;
        background: var(--ad-bg-card);
        color: var(--ad-text);
    }
    .note-editor.note-frame .note-statusbar {
        background-color: var(--ad-hover-bg) !important;
        border-top: 1px solid var(--ad-border) !important;
    }
    .note-toolbar {
        background-color: var(--ad-hover-bg) !important;
        border-bottom: 1px solid var(--ad-border) !important;
        border-radius: 12px 12px 0 0;
    }
    .note-btn {
        background-color: var(--ad-input-bg) !important;
        color: var(--ad-text) !important;
        border-color: var(--ad-border) !important;
    }
    .note-btn:hover {
        background-color: var(--ad-hover-bg) !important;
        color: var(--ad-text) !important;
    }
    .note-editable {
        background-color: var(--ad-bg-card) !important;
        color: var(--ad-text) !important;
        border-radius: 0 0 12px 12px;
    }
</style>
@endpush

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

@section('admin_content')
<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-edit" style="color:#818CF8;"></i> Edit Page: {{ $page->title }}</h1>
        <p class="page-subtitle">
            URL: <code>{{ $displayPath }}</code>
            @if($isLegal)
                <span class="badge ms-2" style="background: rgba(99,102,241,0.15); color: #818CF8; border: 1px solid rgba(99,102,241,0.3); font-size: 10.5px; font-weight: 700; border-radius: 6px; padding: 3px 8px;">
                    <i class="fas fa-balance-scale me-1"></i> Core Legal Policy
                </span>
            @endif
        </p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ $liveUrl }}" target="_blank" class="neo-btn-outline">
            <i class="fas fa-external-link-alt"></i> View Live
        </a>
        <a href="{{ route('admin.pages.index') }}" class="neo-btn-outline">
            <i class="fas fa-arrow-left"></i> Back
        </a>
    </div>
</div>

<form action="{{ route('admin.pages.update', $page) }}" method="POST">
    @csrf
    @method('PUT')
    <div class="row g-4">
        <div class="col-md-8">
            <div class="bento-box">
                <div class="mb-4">
                    <label class="neo-label">Page Title <span class="text-danger">*</span></label>
                    <input type="text" name="title" class="neo-input" required value="{{ old('title', $page->title) }}">
                </div>
                <div>
                    <label class="neo-label">Page Content</label>
                    <textarea name="content" id="summernote" class="form-control">{{ old('content', $page->content) }}</textarea>
                </div>
            </div>
        </div>
        <div class="col-md-4">
            <div class="bento-box">
                <div class="bento-header"><i class="fas fa-cog text-indigo-400"></i> Page Options</div>
                <div class="mb-3">
                    <label class="neo-label">URL Slug</label>
                    <input type="text" name="slug" class="neo-input" value="{{ old('slug', $page->slug) }}">
                </div>
                <div class="mb-4">
                    <label class="neo-label">Status</label>
                    <select name="status" class="neo-select">
                        <option value="published" {{ $page->status === 'published' ? 'selected' : '' }}>Published</option>
                        <option value="draft" {{ $page->status === 'draft' ? 'selected' : '' }}>Draft (Hidden)</option>
                    </select>
                </div>
                <button type="submit" class="neo-btn-primary w-100">
                    <i class="fas fa-save"></i> Update Page
                </button>
            </div>
        </div>
    </div>
</form>
@endsection

@push('scripts')
<!-- Summernote JS -->
<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/summernote@0.8.18/dist/summernote-lite.min.js"></script>
<script>
    $(document).ready(function() {
        $('#summernote').summernote({
            placeholder: 'Write your page content here...',
            tabsize: 2,
            height: 400,
            toolbar: [
                ['style', ['style']],
                ['font', ['bold', 'underline', 'clear']],
                ['color', ['color']],
                ['para', ['ul', 'ol', 'paragraph']],
                ['table', ['table']],
                ['insert', ['link', 'picture', 'video']],
                ['view', ['fullscreen', 'codeview', 'help']]
            ],
            callbacks: {
                onChange: function(contents) {
                    $('#summernote').val(contents);
                }
            }
        });

        $('form').on('submit', function() {
            if ($('#summernote').summernote('codeview.isActivated')) {
                $('#summernote').summernote('codeview.deactivate');
            }
        });
    });
</script>
@endpush
