{{-- Only show to users who have not yet accepted cookies --}}
@unless(request()->cookie('xsite_cookie_consent'))
<div class="cookie-banner" id="cookie-banner">
  <div class="cookie-banner-content">
    <div class="cookie-banner-text">
      <span class="cookie-icon">🍪</span>
      <div>
        <strong>We use cookies</strong> to keep you signed in
        and ensure a secure experience.
        Essential cookies are required for the platform to function.
        <a href="{{ route('legal.cookies') }}" target="_blank">
          Cookie Policy
        </a>
      </div>
    </div>
    <div class="cookie-banner-actions">
      <button onclick="acceptCookies()"
              class="cookie-btn-accept">
        Accept &amp; Continue
      </button>
      <a href="{{ route('legal.cookies') }}"
         class="cookie-btn-learn">
        Learn More
      </a>
    </div>
  </div>
</div>

<style>
.cookie-banner {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  background: #0F172A;
  border-top: 1px solid #1E293B;
  padding: 16px 24px;
  z-index: 9999;
  animation: slide-up 0.3s ease;
}
@keyframes slide-up {
  from { transform: translateY(100%); }
  to   { transform: translateY(0); }
}
.cookie-banner-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}
.cookie-banner-text {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 14px;
  color: #CBD5E1;
  line-height: 1.5;
  flex: 1;
}
.cookie-icon { font-size: 20px; flex-shrink: 0; }
.cookie-banner-text strong { color: white; }
.cookie-banner-text a {
  color: #A5B4FC;
  text-decoration: underline;
}
.cookie-banner-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.cookie-btn-accept {
  background: #4F46E5;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 9px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}
.cookie-btn-accept:hover { background: #3730A3; }
.cookie-btn-learn {
  font-size: 13px;
  color: #94A3B8;
  text-decoration: none;
  white-space: nowrap;
}
.cookie-btn-learn:hover { color: #CBD5E1; }
</style>

<script>
function acceptCookies() {
  const expires = new Date();
  expires.setFullYear(expires.getFullYear() + 1);
  document.cookie = 'xsite_cookie_consent=1; expires='
    + expires.toUTCString() + '; path=/; SameSite=Lax';

  const banner = document.getElementById('cookie-banner');
  if (banner) {
    banner.style.transform = 'translateY(100%)';
    banner.style.transition = 'transform 0.3s ease';
    setTimeout(() => banner.remove(), 300);
  }
}
</script>
@endunless
