{{-- Instant Vendor Chat Modal --}}
<div class="modal fade" id="instantVendorChatModal" tabindex="-1" aria-labelledby="instantVendorChatModalLabel" aria-hidden="true" style="z-index: 1060;">
  <div class="modal-dialog modal-dialog-centered" style="max-width:480px;">
    <div class="modal-content" style="border-radius:18px; border:none; box-shadow:0 20px 40px rgba(15,27,76,0.18); overflow:hidden;">
      
      {{-- Header --}}
      <div class="modal-header" style="background:#0F1B4C; color:#FFFFFF; border-bottom:none; padding:18px 24px;">
        <div class="d-flex align-items-center gap-3">
          <div style="width:42px; height:42px; border-radius:12px; background:rgba(255,255,255,0.12); display:flex; align-items:center; justify-content:center; color:#818CF8; font-size:18px; font-weight:700;">
            <i class="fas fa-comments"></i>
          </div>
          <div>
            <h5 class="modal-title mb-0" id="instantVendorChatModalLabel" style="font-size:16px; font-weight:700; color:#FFFFFF;">
              Chat with <span id="ivcVendorName">Vendor</span>
            </h5>
            <div style="font-size:12px; color:#94A3B8;" class="mt-1" id="ivcProductTitle">Digital Asset Support</div>
          </div>
        </div>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>

      {{-- Form --}}
      <form method="POST" action="{{ route('customer.portal.tickets.store') }}" enctype="multipart/form-data">
        @csrf
        <input type="hidden" name="order_item_id" id="ivcOrderItemId">
        <input type="hidden" name="order_id" id="ivcOrderId">
        <input type="hidden" name="vendor_id" id="ivcVendorId">
        <input type="hidden" name="subject" id="ivcSubject" value="Order Inquiry">
        <input type="hidden" name="category" value="order_issue">

        <div class="modal-body" style="padding:22px 24px; background:#FFFFFF;">
          <div class="alert alert-info py-2 px-3 mb-3 d-flex align-items-center gap-2" style="font-size:12px; border-radius:10px; background:#EEF2FF; border-color:#C7D2FE; color:#3730A3;">
            <i class="fas fa-shield-alt text-primary"></i>
            <span><strong>XSITE Guarantee:</strong> Chatting inside XSITE protects your buyer escrow rights.</span>
          </div>

          <div class="mb-3">
            <label class="form-label" style="font-size:12.5px; font-weight:700; color:#334155;">Your Message</label>
            <textarea name="body" class="form-control" rows="3"
                      placeholder="Type your message or question to the vendor..." required
                      style="border-radius:12px; font-size:13.5px; border:1.5px solid #CBD5E1; padding:10px 14px; background:#F8FAFC; resize:none;"></textarea>
          </div>

          <div class="mb-2">
            <label class="d-inline-flex align-items-center gap-2 text-muted" style="cursor:pointer; font-size:12px;">
              <i class="fas fa-paperclip text-primary"></i>
              <span>Attach File / Screenshot (Optional)</span>
              <input type="file" name="attachment" accept=".jpg,.jpeg,.png,.webp,.pdf,.zip" style="display:none;" onchange="if(this.files[0]){ this.previousElementSibling.textContent = this.files[0].name; }">
            </label>
          </div>
        </div>

        {{-- Footer --}}
        <div class="modal-footer" style="background:#F8FAFC; border-top:1px solid #E2E8F0; padding:14px 24px;">
          <button type="button" class="btn btn-light" data-bs-dismiss="modal" style="border-radius:10px; font-size:13px; font-weight:600; padding:8px 16px;">Cancel</button>
          <button type="submit" class="btn btn-primary" style="background:#4F46E5; border:none; border-radius:10px; font-size:13px; font-weight:700; padding:8px 20px; display:inline-flex; align-items:center; gap:6px;">
            <i class="fas fa-paper-plane"></i> Send Message
          </button>
        </div>
      </form>

    </div>
  </div>
</div>

<script>
  function openInstantVendorChat(orderItemId, vendorName, productTitle, vendorId = null, orderId = null) {
    document.getElementById('ivcOrderItemId').value = orderItemId || '';
    document.getElementById('ivcOrderId').value = orderId || '';
    document.getElementById('ivcVendorId').value = vendorId || '';
    document.getElementById('ivcVendorName').textContent = vendorName || 'Vendor';
    document.getElementById('ivcProductTitle').textContent = productTitle ? 'Re: ' + productTitle : 'Order Inquiry';
    document.getElementById('ivcSubject').value = 'Inquiry re: ' + (productTitle || 'Purchased Item');
    
    const modalEl = document.getElementById('instantVendorChatModal');
    if (modalEl && typeof bootstrap !== 'undefined') {
      const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      modal.show();
    }
  }
</script>
