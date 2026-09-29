<x-guest-layout>
    <div class="text-center mb-4">
        <h2 class="fw-bold" style="color: #0F1B4C; font-size: 24px; letter-spacing: -0.5px;">Payment Sandbox</h2>
        <p class="text-muted" style="font-size: 14px;">Simulated payment gateway for local development.</p>
    </div>

    <div class="alert alert-warning rounded-3 border-0 bg-warning bg-opacity-10 text-dark fw-medium mb-4 shadow-sm" style="font-size: 13px;">
        <i class="fas fa-exclamation-triangle text-warning me-2"></i> This is a test transaction. No real money will be deducted.
    </div>

    <div class="bg-light p-4 rounded-4 mb-4" style="border: 1px solid #E2E8F0;">
        <div class="d-flex justify-content-between mb-2">
            <span class="text-muted fw-semibold" style="font-size: 13px;">Transaction ID</span>
            <span class="fw-bold text-dark">{{ $txnId }}</span>
        </div>
        <div class="d-flex justify-content-between mb-2">
            <span class="text-muted fw-semibold" style="font-size: 13px;">Order ID</span>
            <span class="fw-bold text-dark">{{ $orderId }}</span>
        </div>
        <hr style="border-color: #CBD5E1; margin: 12px 0;">
        <div class="d-flex justify-content-between align-items-center">
            <span class="text-muted fw-bold" style="font-size: 14px;">Total Amount</span>
            <span class="fw-bold text-primary fs-4">${{ number_format($amount, 2) }}</span>
        </div>
    </div>

    <form action="/sandbox/process" method="POST">
        @csrf
        <input type="hidden" name="txn_id" value="{{ $txnId }}">
        <input type="hidden" name="order_id" value="{{ $orderId }}">
        
        <div class="d-grid gap-3">
            <button type="submit" name="action" value="success" class="btn btn-success fw-bold border-0 shadow-sm" 
                style="padding: 12px; border-radius: 12px; font-size: 15px; transition: transform 0.2s, box-shadow 0.2s;"
                onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 16px rgba(25, 135, 84, 0.25)';"
                onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(25, 135, 84, 0.15)';">
                <i class="fas fa-check-circle me-2"></i> Simulate Successful Payment
            </button>
            <button type="submit" name="action" value="fail" class="btn btn-danger fw-bold border-0 shadow-sm" 
                style="padding: 12px; border-radius: 12px; font-size: 15px; background: #EF4444; transition: transform 0.2s, box-shadow 0.2s;"
                onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 16px rgba(239, 68, 68, 0.25)';"
                onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(239, 68, 68, 0.15)';">
                <i class="fas fa-times-circle me-2"></i> Simulate Failed Payment
            </button>
        </div>
    </form>
</x-guest-layout>
