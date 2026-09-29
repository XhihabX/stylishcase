@extends('customer.layout')
@section('page_title', 'My Orders')

@section('customer_content')
<div class="card bg-white border-0 shadow-sm rounded-4">
    <div class="card-header bg-white border-bottom py-3 px-4">
        <h5 class="mb-0 fw-bold" style="color: #0F1B4C;"><i class="fas fa-shopping-bag me-2" style="color: #4F46E5;"></i>Order History</h5>
    </div>
    <div class="card-body p-0">
        @if($orders->isEmpty())
            <div class="text-center py-5">
                <div style="width: 64px; height: 64px; background: rgba(79,70,229,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
                    <i class="fas fa-shop fs-3" style="color: #4F46E5;"></i>
                </div>
                <h5 class="fw-bold" style="color: #0F1B4C;">No orders yet</h5>
                <p class="text-muted mb-4">You haven't placed any orders on the marketplace yet.</p>
                <a href="{{ route('home') }}" class="btn btn-primary px-4 border-0" style="background: #4F46E5;">Browse Products</a>
            </div>
        @else
            <div class="table-responsive">
                <table class="table mb-0 align-middle">
                    <thead class="bg-light">
                        <tr>
                            <th class="border-0 text-uppercase text-muted" style="font-size: 11px; padding: 12px 24px;">Order #</th>
                            <th class="border-0 text-uppercase text-muted" style="font-size: 11px;">Product(s)</th>
                            <th class="border-0 text-uppercase text-muted" style="font-size: 11px;">Amount</th>
                            <th class="border-0 text-uppercase text-muted" style="font-size: 11px;">Status</th>
                            <th class="border-0 text-uppercase text-muted" style="font-size: 11px;">Date</th>
                            <th class="border-0 text-uppercase text-muted text-end" style="font-size: 11px; padding-right: 24px;">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($orders as $order)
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
                                <td>
                                    @if($order->items->count() == 1)
                                        <div class="d-flex align-items-center">
                                            @if($order->items->first()->product)
                                                <div class="text-dark fw-medium text-truncate" style="max-width: 200px; font-size: 14px;">
                                                    {{ $order->items->first()->product->title }}
                                                </div>
                                            @else
                                                <span class="text-muted" style="font-size: 14px;">Unknown Product</span>
                                            @endif
                                        </div>
                                    @else
                                        <span class="text-dark fw-medium" style="font-size: 14px;">{{ $order->items->count() }} items</span>
                                    @endif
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
            
            @if($orders->hasPages())
                <div class="p-3 border-top">
                    {{ $orders->links('pagination::bootstrap-5') }}
                </div>
            @endif
        @endif
    </div>
</div>
@endsection
