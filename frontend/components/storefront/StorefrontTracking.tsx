"use client";

import Script from "next/script";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";

export default function StorefrontTracking() {
  const { data: config } = useStorefrontConfig();

  // Note: GA4 & Meta Pixel are loaded with strict ID validation in FacebookPixel.tsx.
  // This component loads Google Tag Manager (GTM) if configured.
  const rawGtm = config?.marketing?.gtm_container_id;
  const gtm = rawGtm && /^GTM-[A-Z0-9]+$/i.test(String(rawGtm).trim()) ? String(rawGtm).trim() : null;

  return (
    <>
      {/* GTM */}
      {gtm && (
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${gtm}');
          `}
        </Script>
      )}
    </>
  );
}
