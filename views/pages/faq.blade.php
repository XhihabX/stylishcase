@extends('layouts.main')

@section('title', 'Frequently Asked Questions — XSITE')

@section('content')
<div class="py-5" style="background:#F8FAFC; min-height:75vh;">
  <div class="container" style="max-width:960px;">
    
    <div class="bg-white rounded-4 shadow-sm p-4 p-md-5 border">
      <div class="text-center mb-4">
        <h1 class="fw-bold mb-2" style="color:#0F1B4C; font-size:28px;">Frequently Asked Questions</h1>
        <p class="text-muted">Everything you need to know about purchasing, keys, and vendor communication.</p>
      </div>

      <div class="accordion accordion-flush mt-4" id="faqAccordion">
        
        <div class="accordion-item border rounded-3 mb-3">
          <h2 class="accordion-header">
            <button class="accordion-button fw-bold collapsed text-dark" type="button" data-bs-toggle="collapse" data-bs-target="#faq1">
              ⚡ How are digital license keys and products delivered?
            </button>
          </h2>
          <div id="faq1" class="accordion-collapse collapse" data-bs-parent="#faqAccordion">
            <div class="accordion-body text-muted" style="font-size:14px; line-height:1.6;">
              Delivery is 100% instant! Upon successful payment confirmation, your license key, account credentials, access link, or file download token is generated immediately and displayed on your Checkout Confirmation screen and saved in your <strong>Customer Portal &gt; My Orders</strong> area.
            </div>
          </div>
        </div>

        <div class="accordion-item border rounded-3 mb-3">
          <h2 class="accordion-header">
            <button class="accordion-button fw-bold collapsed text-dark" type="button" data-bs-toggle="collapse" data-bs-target="#faq2">
              💬 How do I chat with a vendor if I need setup help?
            </button>
          </h2>
          <div id="faq2" class="accordion-collapse collapse" data-bs-parent="#faqAccordion">
            <div class="accordion-body text-muted" style="font-size:14px; line-height:1.6;">
              After purchasing an item, you can click the <strong>"Chat Vendor"</strong> button on your order confirmation, order details, or from your <strong>Messages</strong> tab in your customer portal to chat directly with the seller.
            </div>
          </div>
        </div>

        <div class="accordion-item border rounded-3 mb-3">
          <h2 class="accordion-header">
            <button class="accordion-button fw-bold collapsed text-dark" type="button" data-bs-toggle="collapse" data-bs-target="#faq3">
              🛒 Can I purchase items without creating an account (Guest Checkout)?
            </button>
          </h2>
          <div id="faq3" class="accordion-collapse collapse" data-bs-parent="#faqAccordion">
            <div class="accordion-body text-muted" style="font-size:14px; line-height:1.6;">
              Yes! XSITE supports guest checkout. You can enter your email, complete payment, and view your instant license key on the checkout success screen. You can also sign in via Google anytime using the same email to access your past order history.
            </div>
          </div>
        </div>

        <div class="accordion-item border rounded-3 mb-3">
          <h2 class="accordion-header">
            <button class="accordion-button fw-bold collapsed text-dark" type="button" data-bs-toggle="collapse" data-bs-target="#faq4">
              🛡️ What happens if a license key is invalid or fails activation?
            </button>
          </h2>
          <div id="faq4" class="accordion-collapse collapse" data-bs-parent="#faqAccordion">
            <div class="accordion-body text-muted" style="font-size:14px; line-height:1.6;">
              All products sold on XSITE are backed by our Vendor Guarantee & Refund Policy. If a key fails, send a message to the vendor via the chat system. Vendors are required to replace defective keys or issue refunds within 48 hours.
            </div>
          </div>
        </div>

      </div>

      <div class="mt-5 text-center pt-3 border-top">
        <a href="{{ route('home') }}" class="btn btn-primary rounded-pill px-4 fw-semibold">Browse Marketplace</a>
      </div>

    </div>

  </div>
</div>
@endsection
