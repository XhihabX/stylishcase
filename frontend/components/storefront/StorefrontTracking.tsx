"use client";

import Script from "next/script";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";

export default function StorefrontTracking() {
  const { data: config } = useStorefrontConfig();

  const ga4 = config?.marketing?.ga4_measurement_id;
  const pixel = config?.marketing?.facebook_pixel_id;
  const gtm = config?.marketing?.gtm_container_id;

  return (
    <>
      {/* GA4 */}
      {ga4 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${ga4}');
            `}
          </Script>
        </>
      )}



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
