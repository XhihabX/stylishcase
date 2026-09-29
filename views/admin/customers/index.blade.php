@extends('layouts.admin')
@section('page_title', 'Customers')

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

    /* ── FORM & FILTERS ── */
    .neo-label { font-size: 11px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: block; }
    .neo-input-wrap { position: relative; }
    .neo-input-wrap i { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: var(--ad-text-muted); font-size: 13px; }
    .neo-input, .neo-select {
        width: 100%;
        background: var(--ad-input-bg);
        border: 1px solid var(--ad-border);
        border-radius: 12px;
        padding: 10px 16px;
        color: var(--ad-text); font-size: 13px; font-family: 'Inter', sans-serif;
        transition: all 0.2s;
    }
    .neo-input { padding-left: 40px; }
    .neo-select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 16px center; padding-right: 40px; }
    .neo-select option { background: var(--ad-bg-card); color: var(--ad-text); }
    .neo-input:focus, .neo-select:focus { outline: none; border-color: rgba(99,102,241,0.5); background: var(--ad-bg-card); box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }

    /* ── BUTTONS ── */
    .neo-btn-primary {
        background: linear-gradient(135deg, #6366F1, #8B5CF6);
        color: #fff; font-size: 13px; font-weight: 700;
        padding: 10px 20px; border-radius: 12px; border: none;
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        box-shadow: 0 4px 12px rgba(99,102,241,0.3); width: 100%; text-decoration: none;
    }
    .neo-btn-primary:hover { box-shadow: 0 6px 16px rgba(99,102,241,0.4); transform: translateY(-1px); color: #fff; }
    
    .neo-btn-outline {
        background: var(--ad-hover-bg); color: var(--ad-text); font-size: 13px; font-weight: 600;
        padding: 10px 20px; border-radius: 12px; border: 1px solid var(--ad-border);
        transition: all 0.2s; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; width: 100%; text-decoration: none;
    }
    .neo-btn-outline:hover { background: var(--ad-border); color: var(--ad-text); }

    /* ── TABLE ── */
    .table-responsive { margin: 0 -24px; padding: 0 24px; overflow-x: auto; }
    .neo-table { width: 100%; border-collapse: separate; border-spacing: 0; min-width: 800px; }
    .neo-table th { 
        font-size: 10px; font-weight: 700; color: var(--ad-text-muted); text-transform: uppercase; letter-spacing: 1px; 
        padding: 0 16px 16px 16px; text-align: left; border-bottom: 1px solid var(--ad-border); white-space: nowrap;
    }
    .neo-table td { 
        padding: 16px; font-size: 13px; color: var(--ad-text); border-bottom: 1px solid var(--ad-border); vertical-align: middle; transition: background 0.2s;
    }
    .neo-table tbody tr:hover td { background: var(--ad-hover-bg); }
    .neo-table tbody tr:last-child td { border-bottom: none; }

    /* ── BADGES ── */
    .neo-badge { 
        display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; white-space: nowrap;
    }
    .neo-badge.green   { background: rgba(16,185,129,0.15); color: #10B981; box-shadow: inset 0 0 0 1px rgba(16,185,129,0.3); }
    .neo-badge.amber   { background: rgba(245,158,11,0.15); color: #F59E0B; box-shadow: inset 0 0 0 1px rgba(245,158,11,0.3); }
    .neo-badge.red     { background: rgba(239,68,68,0.15); color: #EF4444; box-shadow: inset 0 0 0 1px rgba(239,68,68,0.3); }
    .neo-badge.blue    { background: rgba(56,189,248,0.15); color: #38BDF8; box-shadow: inset 0 0 0 1px rgba(56,189,248,0.3); }
    .neo-badge.gray    { background: var(--ad-hover-bg); color: var(--ad-text-muted); box-shadow: inset 0 0 0 1px var(--ad-border); }

    /* ── ACTIONS ── */
    .neo-action-btn {
        width: 32px; height: 32px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
        background: var(--ad-hover-bg); color: var(--ad-text-muted); border: 1px solid var(--ad-border); transition: all 0.2s; text-decoration: none; cursor: pointer;
    }
    .neo-action-btn:hover { background: var(--ad-border); color: var(--ad-text); }

    /* ── PAGINATION ── */
    .pagination { margin: 0; display: flex; gap: 4px; }
    .page-item .page-link { 
        background: var(--ad-hover-bg); border: 1px solid var(--ad-border); color: var(--ad-text-muted); border-radius: 8px; font-size: 13px; font-weight: 600;
    }
    .page-item.active .page-link { 
        background: linear-gradient(135deg, #6366F1, #8B5CF6); border-color: transparent; color: #fff;
    }
    .page-item.disabled .page-link { opacity: 0.5; background: transparent; }
    .page-item .page-link:hover:not(.active) { background: var(--ad-border); color: var(--ad-text); }
</style>
@endpush

@section('admin_content')

<div class="page-header">
    <div>
        <h1 class="page-title"><i class="fas fa-users" style="color:#818CF8;"></i> Customers</h1>
        <p class="page-subtitle">{{ $customers->total() }} registered customers</p>
    </div>
</div>

{{-- Filters --}}
<div class="bento-box">
    <form method="GET" action="{{ route('admin.customers.index') }}" class="row g-3 align-items-end">
        <div class="col-md-5">
            <label class="neo-label">Search</label>
            <div class="neo-input-wrap">
                <i class="fas fa-search"></i>
                <input type="text" name="search" value="{{ request('search') }}" placeholder="Name or email..." class="neo-input">
            </div>
        </div>
        <div class="col-md-3">
            <label class="neo-label">Account Status</label>
            <select name="status" class="neo-select">
                <option value="">All Customers</option>
                <option value="active"    {{ request('status') === 'active'    ? 'selected' : '' }}>Active</option>
                <option value="suspended" {{ request('status') === 'suspended' ? 'selected' : '' }}>Suspended</option>
            </select>
        </div>
        <div class="col-md-2">
            <button type="submit" class="neo-btn-primary"><i class="fas fa-filter"></i> Filter</button>
        </div>
        <div class="col-md-2">
            <a href="{{ route('admin.customers.index') }}" class="neo-btn-outline">Clear</a>
        </div>
    </form>
</div>

{{-- Table --}}
<div class="bento-box" style="padding-bottom: 0;">
    <div class="table-responsive">
        <table class="neo-table">
            <thead>
                <tr>
                    <th>Customer</th>
                    <th>Orders</th>
                    <th>Refunds</th>
                    <th>Tickets</th>
                    <th>Joined</th>
                    <th>Last Login</th>
                    <th>Status</th>
                    <th style="text-align:right;">Actions</th>
                </tr>
            </thead>
            <tbody>
                @forelse($customers as $customer)
                <tr @if($customer->suspended_at) style="box-shadow: inset 3px 0 0 #EF4444;" @endif>
                    <td>
                        <div style="display:flex;align-items:center;gap:12px;">
                            <div style="width:40px;height:40px;border-radius:12px;background:rgba(99,102,241,0.1);border:1px solid rgba(99,102,241,0.2);display:flex;align-items:center;justify-content:center;color:#818CF8;font-size:15px;font-weight:800;flex-shrink:0;">
                                {{ strtoupper(substr($customer->name, 0, 1)) }}
                            </div>
                            <div>
                                <a href="{{ route('admin.customers.show', $customer->id) }}" class="text-decoration-none">
                                    <div style="font-weight:700;font-size:14px;color:var(--ad-text);">{{ $customer->name }}</div>
                                </a>
                                <div style="font-size:12px;color:var(--ad-text-muted);">{{ $customer->email }}</div>
                            </div>
                        </div>
                    </td>
                    <td><span class="neo-badge blue">{{ $customer->orders_count }}</span></td>
                    <td><span class="neo-badge {{ $customer->refunds_count > 0 ? 'amber' : 'gray' }}">{{ $customer->refunds_count }}</span></td>
                    <td><span class="neo-badge {{ $customer->tickets_count > 0 ? 'amber' : 'gray' }}">{{ $customer->tickets_count }}</span></td>
                    <td><span style="font-size:12px;color:var(--ad-text-muted);">{{ $customer->created_at->format('M d Y') }}</span></td>
                    <td><span style="font-size:12px;color:var(--ad-text-muted);">{{ $customer->last_login_at?->diffForHumans() ?? 'Never' }}</span></td>
                    <td>
                        @if($customer->suspended_at)
                            <span class="neo-badge red">Suspended</span>
                        @else
                            <span class="neo-badge green">Active</span>
                        @endif
                    </td>
                    <td style="text-align:right;">
                        <a href="{{ route('admin.customers.show', $customer->id) }}" class="neo-action-btn" title="View Customer">
                            <i class="fas fa-eye"></i>
                        </a>
                    </td>
                </tr>
                @empty
                <tr>
                    <td colspan="8" style="text-align:center;padding:48px 24px;">
                        <div style="width:64px;height:64px;border-radius:16px;background:var(--ad-hover-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:var(--ad-text-muted);font-size:24px;">
                            <i class="fas fa-users"></i>
                        </div>
                        <div style="font-weight:700;color:var(--ad-text);font-size:15px;margin-bottom:4px;">No Customers Found</div>
                        <div style="color:var(--ad-text-muted);font-size:13px;">Adjust filters or wait for new sign-ups.</div>
                    </td>
                </tr>
                @endforelse
            </tbody>
        </table>
    </div>
    
    @if($customers->hasPages())
    <div style="padding: 16px 24px; border-top: 1px solid var(--ad-border); display:flex; justify-content:flex-end;">
        {{ $customers->links() }}
    </div>
    @else
    <div style="height: 16px;"></div>
    @endif
</div>
@endsection
