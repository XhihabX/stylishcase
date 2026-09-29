<div class="d-flex justify-content-between align-items-end mb-4 border-bottom pb-3">
    <div>
        <h2 class="fw-bold mb-1" style="color: #0F1B4C;">{{ $title ?? 'My Account' }}</h2>
        <p class="text-muted mb-0" style="font-size: 14px;">Manage your purchases and support tickets</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ route('customer.dashboard') }}" class="btn fw-semibold {{ request()->routeIs('customer.dashboard') ? 'btn-primary border-0 shadow-sm text-white' : 'btn-light text-muted border-0' }}" style="{{ request()->routeIs('customer.dashboard') ? 'background: linear-gradient(135deg, #4F46E5, #3730A3);' : 'background: #F1F5F9;' }} padding: 8px 16px; border-radius: 8px; font-size: 14px;">
            <i class="fas fa-shopping-bag me-2"></i>My Purchases
        </a>
        <a href="/customer/tickets" class="btn fw-semibold {{ request()->is('customer/tickets*') ? 'btn-primary border-0 shadow-sm text-white' : 'btn-light text-muted border-0' }}" style="{{ request()->is('customer/tickets*') ? 'background: linear-gradient(135deg, #4F46E5, #3730A3);' : 'background: #F1F5F9;' }} padding: 8px 16px; border-radius: 8px; font-size: 14px;">
            <i class="fas fa-life-ring me-2"></i>Support Tickets
        </a>
        <a href="{{ route('customer.subscriptions.index') }}" class="btn fw-semibold {{ request()->routeIs('customer.subscriptions.*') ? 'btn-primary border-0 shadow-sm text-white' : 'btn-light text-muted border-0' }}" style="{{ request()->routeIs('customer.subscriptions.*') ? 'background: linear-gradient(135deg, #4F46E5, #3730A3);' : 'background: #F1F5F9;' }} padding: 8px 16px; border-radius: 8px; font-size: 14px;">
            <i class="fas fa-sync-alt me-2"></i>Subscriptions
        </a>
        <form action="/logout" method="POST" class="ms-2">
            @csrf
            <button type="submit" class="btn btn-outline-danger fw-semibold shadow-sm" style="padding: 8px 16px; border-radius: 8px; font-size: 14px; background: white;">
                <i class="fas fa-sign-out-alt me-2"></i>Sign Out
            </button>
        </form>
    </div>
</div>
