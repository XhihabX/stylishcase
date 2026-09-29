@extends('customer.layout')
@section('page_title', 'My Dashboard')

@section('customer_content')
<div class="row g-4 mb-4">
    <div class="col-md-4">
        <div class="card bg-white border-0 shadow-sm rounded-4 h-100 p-4 d-flex flex-column justify-content-center align-items-center text-center">
            <div style="width: 48px; height: 48px; background: rgba(79, 70, 229, 0.1); border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                <i class="fas fa-shopping-bag fs-4" style="color: #4F46E5;"></i>
            </div>
            <h3 class="fw-bold mb-1" style="color: #0F1B4C;">{{ $orders->count() }}</h3>
            <div class="text-muted" style="font-size: 13px;">Total Orders</div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card bg-white border-0 shadow-sm rounded-4 h-100 p-4 d-flex flex-column justify-content-center align-items-center text-center">
            <div style="width: 48px; height: 48px; background: rgba(16, 185, 129, 0.1); border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                <i class="fas fa-box-open text-success fs-4"></i>
            </div>
            <h3 class="fw-bold mb-1" style="color: #0F1B4C;">{{ $orders->where('status', 'paid')->count() }}</h3>
            <div class="text-muted" style="font-size: 13px;">Completed Orders</div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card bg-white border-0 shadow-sm rounded-4 h-100 p-4 d-flex flex-column justify-content-center align-items-center text-center">
            <div style="width: 48px; height: 48px; background: rgba(245, 158, 11, 0.1); border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                <i class="fas fa-clock text-warning fs-4"></i>
            </div>
            <h3 class="fw-bold mb-1" style="color: #0F1B4C;">{{ $orders->where('status', 'pending')->count() }}</h3>
            <div class="text-muted" style="font-size: 13px;">Pending Orders</div>
        </div>
    </div>
</div>

<div class="card bg-white border-0 shadow-sm rounded-4">
    <div class="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
        <h5 class="mb-0 fw-bold" style="color: #0F1B4C;"><i class="fas fa-shopping-bag me-2" style="color: #4F46E5;"></i>Recent Orders</h5>
        <a href="{{ route('customer.orders.index') }}" class="btn btn-sm text-white" style="background: #4F46E5; border-radius: 6px; font-weight: 500;">View All</a>
    </div>
    <div class="card-body p-0">
        @if($orders->isEmpty())
            <div class="text-center py-5">
                <div style="width: 64px; height: 64px; background: rgba(79,70,229,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
                    <i class="fas fa-shop fs-3" style="color: #4F46E5;"></i>
                </div>
                <h5 class="fw-bold" style="color: #0F1B4C;">No purchases yet</h5>
                <p class="text-muted mb-4">When you buy digital products, they will appear here securely.</p>
                <a href="{{ route('home') }}" class="btn btn-primary px-4 border-0" style="background: #4F46E5;">Explore Marketplace</a>
            </div>
        @else
            <div class="table-responsive">
                <table class="table mb-0 align-middle">
                    <thead class="bg-light">
                        <tr>
                            <th class="border-0 text-uppercase text-muted" style="font-size: 11px; padding: 12px 24px;">Order #</th>
                            <th class="border-0 text-uppercase text-muted" style="font-size: 11px;">Amount</th>
                            <th class="border-0 text-uppercase text-muted" style="font-size: 11px;">Status</th>
                            <th class="border-0 text-uppercase text-muted" style="font-size: 11px;">Date</th>
                            <th class="border-0 text-uppercase text-muted text-end" style="font-size: 11px; padding-right: 24px;">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($orders->take(5) as $order)
                            @php
                                $badgeClasses = [
                                    'pending'   => 'bg-warning text-dark',
                                    'paid'      => 'bg-primary text-white',
                                    'delivered' => 'bg-success text-white',
                                    'failed'    => 'bg-danger text-white',
                                    'refunded'  => 'bg-secondary text-white',
                                    'cancelled' => 'bg-dark text-white',
                                    'expired'   => 'bg-dark text-white'
                                ];
                                $statusClass = $badgeClasses[$order->status] ?? 'bg-secondary text-white';
                            @endphp
                            <tr>
                                <td style="padding: 16px 24px;">
                                    <span class="fw-bold text-dark">{{ $order->order_number }}</span>
                                </td>
                                <td class="fw-bold text-dark">${{ number_format($order->total_amount, 2) }}</td>
                                <td>
                                    <span class="badge {{ $statusClass }}" style="font-weight:600; padding:5px 10px; border-radius:6px; letter-spacing:0.5px; text-transform:uppercase; font-size:10px;">
                                        {{ $order->status }}
                                    </span>
                                </td>
                                <td class="text-muted" style="font-size: 14px;">{{ $order->created_at->format('M d, Y') }}</td>
                                <td class="text-end" style="padding-right: 24px;">
                                    <a href="{{ route('customer.orders.show', $order->order_number) }}" class="btn btn-sm btn-light border fw-semibold" style="color: #4B5563; font-size: 12px; border-radius: 6px;">
                                        View Details
                                    </a>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </div>
</div>
@endsection
