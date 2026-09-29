@php
  $unreadNotifications = auth()->user()->unreadNotifications;
  $unreadCount = $unreadNotifications->count();
  $latestUnread = $unreadNotifications->take(5);
@endphp

<div class="dropdown">
    <a class="hdr-link" href="#" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Notifications">
        <div class="hdr-cart__icon position-relative">
            <i class="far fa-bell"></i>
            @if($unreadCount > 0)
                <span id="notification-badge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 9px; padding: 2px 4px;">
                    {{ $unreadCount > 99 ? '99+' : $unreadCount }}
                </span>
            @endif
        </div>
    </a>
    <ul class="dropdown-menu dropdown-menu-end hdr-dropdown" style="width: 320px; max-height: 400px; overflow-y: auto; padding: 0;">
        <li class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
            <h6 class="dropdown-header text-uppercase p-0 m-0" style="font-size:11px; letter-spacing:0.5px; color:#9CA3AF;">Notifications</h6>
            @if($unreadCount > 0)
                <form action="{{ route('notifications.markAllAsRead') ?? '#' }}" method="POST" class="m-0">
                    @csrf
                    <button type="submit" class="btn btn-link p-0 text-decoration-none fw-bold" style="font-size: 11px; color: #4F46E5;">Mark all as read</button>
                </form>
            @endif
        </li>
        @if($unreadCount > 0)
            @foreach($latestUnread as $notification)
                <li>
                    @php
                      $data = is_array($notification->data)
                        ? $notification->data
                        : json_decode($notification->data, true);

                      $icon = match($data['icon'] ?? 'default') {
                        'ticket' => '🎫',
                        'reply'  => '💬',
                        'status' => '🔄',
                        'order'  => '📦',
                        'wallet' => '💰',
                        'kyc'    => '🪪',
                        default  => '🔔',
                      };
                    @endphp

                    <div class="notification-item {{ is_null($notification->read_at) ? 'unread' : '' }}"
                         data-id="{{ $notification->id }}">
                      <span class="notif-icon">{{ $icon }}</span>
                      <div class="notif-body">
                        <div class="notif-title">{{ $data['title'] ?? 'Notification' }}</div>
                        <div class="notif-message">{{ $data['message'] ?? '' }}</div>
                        <div class="notif-time">{{ $notification->created_at->diffForHumans() }}</div>
                      </div>
                      @if(!empty($data['action_url']))
                        <a href="{{ $data['action_url'] }}"
                           class="notif-link stretched-link"
                           aria-label="View"></a>
                      @endif
                    </div>
                </li>
            @endforeach
        @else
            <li class="px-4 py-4 text-muted text-center" style="font-size: 13.5px;">
                <i class="fas fa-check-circle mb-2" style="font-size: 28px; color: #10B981;"></i><br>
                You're all caught up!
            </li>
        @endif
    </ul>
</div>

<style>
.notification-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #1E293B;
  transition: background 0.15s;
}
.notification-item:hover {
  background: rgba(79, 70, 229, 0.06);
}
.notification-item.unread {
  border-left: 3px solid #4F46E5;
  background: rgba(79, 70, 229, 0.04);
}
.notification-item.unread .notif-title {
  font-weight: 700;
  color: #F1F5F9;
}
.notif-icon {
  font-size: 20px;
  flex-shrink: 0;
  margin-top: 2px;
}
.notif-title {
  font-size: 13px;
  font-weight: 600;
  color: #E2E8F0;
  margin-bottom: 2px;
}
.notif-message {
  font-size: 12px;
  color: #94A3B8;
  line-height: 1.4;
}
.notif-time {
  font-size: 11px;
  color: #475569;
  margin-top: 4px;
}
.notif-link {
  position: absolute;
  inset: 0;
}
</style>

<script>
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.notification-item[data-id]').forEach(item => {
      item.addEventListener('click', function () {
        const id = this.dataset.id;

        // Mark as read via AJAX
        fetch(`/notifications/${id}/read`, {
          method: 'POST',
          headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
            'Accept': 'application/json',
          }
        }).then(() => {
          this.classList.remove('unread');
          this.style.borderLeft = '';

          // Update badge count
          const badge = document.getElementById('notification-badge');
          if (badge) {
            const current = parseInt(badge.textContent) || 0;
            const newCount = Math.max(0, current - 1);
            badge.textContent = newCount;
            badge.style.display = newCount === 0 ? 'none' : 'inline-flex';
          }
        });
      });
    });
});
</script>
