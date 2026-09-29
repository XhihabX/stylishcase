"use client";

import { useStorefrontConfig } from "@/lib/hooks/useStorefront";
import Script from "next/script";

export function AnalyticsProvider() {
  const { data: config } = useStorefrontConfig();

  const fbPixelId = config?.data?.marketing?.facebook_pixel_id;

  if (!fbPixelId) {
    return null;
  }

  return (
    <>
      {/* Facebook Pixel */}
      <Script
        id="fb-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${fbPixelId}');
            fbq('track', 'PageView');
          `,
        }}
      />
    </>
  );
}
