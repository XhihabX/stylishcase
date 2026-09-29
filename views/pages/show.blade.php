@extends('layouts.main')
@section('title', $page->title)

@section('content')
<div class="xs-wrap py-5 mt-5">
    <div class="row justify-content-center">
        <div class="col-lg-10 col-xl-8">
            <div class="card border-0 shadow-sm rounded-4" style="background: #ffffff;">
                <div class="card-body p-4 p-md-5">
                    <h1 class="fw-bold text-dark mb-4">{{ $page->title }}</h1>
                    <div style="height: 4px; width: 60px; background: #4F46E5; border-radius: 2px; margin-bottom: 30px;"></div>
                    
                    <div class="page-content" style="line-height: 1.8; color: #475569; font-size: 16px;">
                        {!! $page->content !!}
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<style>
    .page-content h2, .page-content h3, .page-content h4 {
        color: #0F1B4C;
        font-weight: 700;
        margin-top: 30px;
        margin-bottom: 15px;
    }
    .page-content p {
        margin-bottom: 20px;
    }
    .page-content ul, .page-content ol {
        margin-bottom: 20px;
        padding-left: 20px;
    }
    .page-content li {
        margin-bottom: 10px;
    }
</style>
@endsection
