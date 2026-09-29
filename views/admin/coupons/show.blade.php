@extends('layouts.admin')
@section('page_title', 'Coupon: ' . $coupon->code)

@push('styles')
<style>
    /* ── HEADER ── */
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-title { font-size: 20px; font-weight: 800; color: var(--ad-text); margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-subtitle { color: var(--ad-text-muted); font-size: 13px; margin-top: 4px; }
    
    /* ── BENTO BOX ── */
    .bento-box {
        background: var(--ad-bg-card);
        border-radius: 20px;
        border: 1px solid var(--ad-border);
        box-shadow: var(--ad-card-shadow, 0 4px 20px rgba(0,0,0,0.08));
        padding: 24px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }
    .bento-header {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--ad-border);
    }
    .bento-title { font-size: 15px; font-weight: 700; color: var(--ad-text); display: flex; align-items: center; gap: 10px; }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -24px; padding: 0 24px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 600px; }
    .neo-table th { 
        font-size: 10px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; 
        padding: 0 16px 16px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap;
    }
    .neo-table td { 
        padding: 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s;
    }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    /* ── PAGINATION ── */
    .pagination { margin: 0; display: flex; gap: 4px; }
    .page-item .page-link { background: var(--ad-hover-bg); border: 1px solid var(--ad-border); color: var(--ad-text-muted); border-radius: 8px; font-size: 13px; font-weight: 600; }
    .page-item.active .page-link { background: linear-gradient(135deg, #6366F1, #8B5CF6); border-color: transparent; color: #fff; }
    .page-item.disabled .page-link { opacity: 0.5; background: transparent; }
    .page-item .page-link:hover:not(.active) { background: var(--ad-border); color: var(--ad-text); }

    /* ── BUTTONS ── */
    .neo-btn-outline {
        background: var(--ad-hover-bg); color: var(--ad-text); font-size: 13px; font-weight: 600;
        padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border); transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none;
    }
    .neo-btn-outline:hover { background: var(--ad-border); color: var(--ad-text); }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <div style="font-family:monospace;font-size:11px;color:#818CF8;font-weight:700;letter-spacing:1px;margin-bottom:4px;">COUPON</div>
        <h1 class="page-title" style="font-size:24px;">{{ $coupon->code }}</h1>
        <p class="page-subtitle">{{ $coupon->description }}</p>
    </div>
    <div style="display:flex;gap:8px;">
        <a href="{{ route('admin.coupons.edit', $coupon) }}" class="neo-btn-outline"><i class="fas fa-pencil"></i> Edit</a>
        <a href="{{ route('admin.coupons.index') }}" class="neo-btn-outline"><i class="fas fa-arrow-left"></i> Back</a>
    </div>
</div>

{{-- Stats row --}}
<div class="row g-3 mb-4">
    <div class="col-6 col-md-3">
        <div class="bento-box" style="padding:24px;text-align:center;margin:0;">
            <div style="font-size:32px;font-weight:800;color:#818CF8;">{{ $usages->total() }}</div>
            <div style="font-size:11px;color:var(--ad-text-muted);font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Total Uses</div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="bento-box" style="padding:24px;text-align:center;margin:0;">
            <div style="font-size:32px;font-weight:800;color:var(--ad-text);">{{ $coupon->max_uses ?? '∞' }}</div>
            <div style="font-size:11px;color:var(--ad-text-muted);font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Max Uses</div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="bento-box" style="padding:24px;text-align:center;margin:0;">
            <div style="font-size:32px;font-weight:800;color:var(--ad-text);">{{ $coupon->formatted_value }}</div>
            <div style="font-size:11px;color:var(--ad-text-muted);font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Discount</div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="bento-box" style="padding:24px;text-align:center;margin:0;">
            @if($coupon->isValid())
                <div style="font-size:32px;font-weight:800;color:#10B981;"><i class="fas fa-check-circle"></i></div>
                <div style="font-size:11px;color:var(--ad-text-muted);font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Active</div>
            @else
                <div style="font-size:32px;font-weight:800;color:#EF4444;"><i class="fas fa-times-circle"></i></div>
                <div style="font-size:11px;color:var(--ad-text-muted);font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-top:4px;">Inactive</div>
            @endif
        </div>
    </div>
</div>

{{-- Usage Log --}}
<div class="bento-box">
    <div class="bento-header"><span class="bento-title"><i class="fas fa-clock-rotate-left text-indigo-400"></i>Usage Log</span></div>
    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Customer</th>
                    <th>Order ID</th>
                    <th>Order Total</th>
                    <th>Date Used</th>
                </tr>
            </thead>
            <tbody>
                @forelse($usages as $usage)
                <tr>
                    <td>
                        <div style="font-weight:600;color:var(--ad-text);font-size:14px;">{{ $usage->customer?->name ?? 'Guest' }}</div>
                        <div style="font-size:12px;color:var(--ad-text-muted);">{{ $usage->customer?->email }}</div>
                    </td>
                    <td>
                        @if($usage->order)
                        <a href="{{ route('admin.orders.show', $usage->order_id) }}" style="font-family:monospace;font-weight:700;color:#818CF8;text-decoration:none;">
                            {{ $usage->order->order_number }}
                        </a>
                        @else
                        <span style="color:var(--ad-text-muted);">—</span>
                        @endif
                    </td>
                    <td style="font-weight:700;color:var(--ad-text);">${{ number_format($usage->order?->total_amount ?? 0, 2) }}</td>
                    <td style="font-size:12px;color:var(--ad-text-muted);">{{ $usage->created_at->format('d M Y, H:i') }}</td>
                </tr>
                @empty
                <tr>
                    <td colspan="4" style="text-align:center;padding:48px 24px;">
                        <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-hover-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;">
                            <i class="fas fa-inbox"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No usage records yet</div>
                        <div style="color:var(--ad-text-muted);font-size:13px;">Customers haven't used this coupon.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>
    
    @if($usages->hasPages())
    <div style="display:flex; justify-content:flex-end; margin-top:20px;">
        {{ $usages->links() }}
    </div>
    @endif
</div>
@endsection
