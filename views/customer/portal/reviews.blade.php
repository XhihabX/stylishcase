@extends('customer.portal.layout')

@section('title', 'My Reviews — XSITE Customer Portal')

@section('portal-content')

<div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
  <div>
    <h2 class="m-0 fw-bold" style="font-size:20px; color:var(--portal-text-primary);">My Reviews</h2>
    <div style="font-size:13px; color:var(--portal-text-secondary); margin-top:2px;">All ratings & feedback you submitted for marketplace digital assets.</div>
  </div>
</div>

<div id="reviewsContainer">
  @forelse($reviews as $review)
    @php
      $product   = $review->product;
      $imgObj    = $product?->images?->where('is_primary', true)->first() ?? $product?->images?->first();
      $imgPath   = $imgObj ? xsite_asset($imgObj->path) : null;
      $isEditable = $review->created_at->diffInHours(now()) <= 48;

      $statusBadgeClass = match(strtolower($review->status)) {
        'approved' => 'badge-delivered',
        'pending'  => 'badge-pending',
        'rejected' => 'badge-failed',
        default    => 'badge-pending'
      };

      $statusLabel = match(strtolower($review->status)) {
        'approved' => '✓ Published',
        'pending'  => '⏳ Awaiting Approval',
        'rejected' => '✗ Rejected',
        default    => ucfirst($review->status)
      };
    @endphp

    <div class="portal-card p-4 mb-3">
      
      {{-- Card Header --}}
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
        <div class="d-flex align-items-center gap-3" style="min-width:0;">
          @if($imgPath)
            <img src="{{ $imgPath }}" alt="{{ $product->title ?? 'Product' }}" style="width:44px; height:44px; object-fit:cover; border-radius:var(--radius-sm); border:1px solid var(--portal-border); flex-shrink:0;">
          @else
            <div style="width:44px; height:44px; background:var(--portal-surface-2); border-radius:var(--radius-sm); border:1px solid var(--portal-border); display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">
              ⭐
            </div>
          @endif
          
          <div style="min-width:0;">
            <h3 class="m-0 fw-bold" style="font-size:14px; color:var(--portal-text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              {{ $product->title ?? 'Digital Product' }}
            </h3>
            <div style="font-size:12px; color:var(--portal-text-muted); margin-top:2px;">
              Submitted {{ $review->created_at->format('d M Y') }}
            </div>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2">
          <span class="order-status-badge {{ $statusBadgeClass }}">
            {{ $statusLabel }}
          </span>

          @if($isEditable)
            <button type="button" class="btn-portal-ghost" style="font-size:12px; padding:4px 10px;" onclick="toggleEditForm({{ $review->id }})">
              <i class="fas fa-edit me-1"></i> Edit Review
            </button>
          @endif
        </div>
      </div>

      {{-- Star Rating Display --}}
      <div class="d-flex align-items-center gap-1 mb-2">
        @for($i = 1; $i <= 5; $i++)
          <i class="fas fa-star" style="color:{{ $i <= $review->rating ? '#FBBF24' : '#E2E8F0' }}; font-size:16px;"></i>
        @endfor
        <span class="ms-2 fw-semibold" style="font-size:13px; color:var(--portal-text-primary);">{{ $review->rating }}.0</span>
      </div>

      {{-- Review Text --}}
      <p class="m-0" style="font-size:14px; color:var(--portal-text-secondary); line-height:1.5;">
        "{!! nl2br(e($review->comment)) !!}"
      </p>

      @if(!$isEditable)
        <div class="mt-3 pt-2 border-top" style="font-size:11px; color:var(--portal-text-muted);">
          <i class="fas fa-info-circle me-1"></i> Reviews can only be edited within 48 hours of submission.
        </div>
      @endif

      {{-- Inline Edit Form --}}
      @if($isEditable)
        <div id="editReviewForm-{{ $review->id }}" class="mt-3 pt-3 border-top d-none">
          <form method="POST" action="{{ route('customer.portal.reviews.update', $review->id) }}">
            @csrf
            @method('PUT')
            
            <div class="mb-3">
              <label class="form-label fw-semibold" style="font-size:13px;">Rating</label>
              <div class="d-flex gap-2">
                @for($i = 1; $i <= 5; $i++)
                  <label style="cursor:pointer;">
                    <input type="radio" name="rating" value="{{ $i }}" {{ $review->rating == $i ? 'checked' : '' }} class="d-none star-radio" onchange="updateStarHighlight(this, {{ $review->id }})">
                    <i class="fas fa-star edit-star-{{ $review->id }}" data-star-val="{{ $i }}" style="font-size:22px; color:{{ $i <= $review->rating ? '#FBBF24' : '#CBD5E1' }};"></i>
                  </label>
                @endfor
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold" style="font-size:13px;">Your Feedback</label>
              <textarea name="comment" class="form-control" rows="3" style="font-size:13px; border-radius:var(--radius-sm);" required>{{ $review->comment }}</textarea>
            </div>

            <div class="d-flex align-items-center gap-2">
              <button type="submit" class="btn-portal-primary" style="font-size:13px; padding:6px 14px;">
                Save Changes
              </button>
              <button type="button" class="btn-portal-ghost" style="font-size:13px; padding:6px 14px;" onclick="toggleEditForm({{ $review->id }})">
                Cancel
              </button>
            </div>
          </form>
        </div>
      @endif

    </div>
  @empty
    <div class="portal-empty-state">
      <div class="empty-circle">
        <i class="fas fa-star"></i>
      </div>
      <h3 class="empty-title">No reviews yet</h3>
      <p class="empty-subtitle">After purchasing products, share your experience by leaving star ratings & reviews.</p>
      <a href="{{ route('customer.portal.orders') }}" class="btn-portal-primary">
        View Purchased Orders <i class="fas fa-arrow-right ms-1"></i>
      </a>
    </div>
  @endforelse
</div>

<div class="mt-4">{{ $reviews->links() }}</div>

@endsection

@push('scripts')
<script>
  function toggleEditForm(id) {
    const el = document.getElementById('editReviewForm-' + id);
    if (el) {
      if (el.classList.contains('d-none')) {
        el.classList.remove('d-none');
      } else {
        el.classList.add('d-none');
      }
    }
  }

  function updateStarHighlight(radio, reviewId) {
    const val = parseInt(radio.value);
    const stars = document.querySelectorAll('.edit-star-' + reviewId);
    stars.forEach(star => {
      const starVal = parseInt(star.dataset.starVal);
      star.style.color = starVal <= val ? '#FBBF24' : '#CBD5E1';
    });
  }
</script>
@endpush
