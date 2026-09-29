{{-- Hero Banner — International Standard Banner Container --}}
<section class="hero-section pb-4 pt-4">
    <div class="xs-wrap">
        <div class="hero-img-wrap position-relative" style="border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(79, 70, 229, 0.15); border: 1px solid rgba(226, 232, 240, 0.8);">
            {{-- Desktop Image --}}
            <img
                class="hero-banner-desktop"
                src="{{ asset('assets/images/hero-banner.webp') }}"
                alt="XSITE — Premium Digital Marketplace"
                fetchpriority="high"
                decoding="async"
                width="1200"
                height="400"
                style="width: 100%; height: auto; display: block; transition: transform 0.4s ease;"
            >
            {{-- Mobile Image --}}
            <img
                class="hero-banner-mobile"
                src="{{ asset('assets/images/hero-banner-mobile.webp') }}?v=1"
                alt="XSITE — Premium Digital Marketplace"
                fetchpriority="high"
                decoding="async"
                width="600"
                height="300"
                style="width: 100%; height: auto; display: block;"
            >
        </div>
    </div>
</section>

<style>
    .hero-banner-mobile { display: none !important; width: 100%; height: auto; }
    .hero-banner-desktop { display: block !important; width: 100%; height: auto; }
    
    @media (max-width: 767px) {
        .hero-banner-desktop { display: none !important; }
        .hero-banner-mobile { display: block !important; }
        .hero-section { padding-top: 12px !important; padding-bottom: 0 !important; }
        .hero-img-wrap { border-radius: 16px !important; box-shadow: 0 10px 24px rgba(79, 70, 229, 0.12) !important; }
    }
</style>
