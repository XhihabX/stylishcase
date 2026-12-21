"use client";

import Script from "next/script";
import { useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";

interface QueuedFbEvent {
  eventName: string;
  params?: Record<string, any>;
  options?: { eventID?: string };
}

const pendingFbEvents: QueuedFbEvent[] = [];

function flushPendingFbEvents() {
  if (typeof window === "undefined" || !(window as any).fbq) return;
  while (pendingFbEvents.length > 0) {
    const evt = pendingFbEvents.shift();
    if (!evt) break;
    if (evt.options?.eventID) {
      (window as any).fbq("track", evt.eventName, evt.params, { eventID: evt.options.eventID });
    } else {
      (window as any).fbq("track", evt.eventName, evt.params);
    }
  }
}

export function trackFbEvent(
  eventName: string,
  params?: Record<string, any>,
  options?: { eventID?: string }
) {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/adminportal")) return;

  if ((window as any).fbq) {
    if (options?.eventID) {
      (window as any).fbq("track", eventName, params, { eventID: options.eventID });
    } else {
      (window as any).fbq("track", eventName, params);
    }
  } else {
    // Queue cold-landing events (like ViewContent) until fbevents.js finishes initializing
    pendingFbEvents.push({ eventName, params, options });
    if (pendingFbEvents.length > 25) pendingFbEvents.shift();
  }
}

/**
 * Read Meta browser identifiers (_fbp and _fbc cookies, or synthesize _fbc from ?fbclid=)
 * so server-side Meta CAPI can match conversions to Facebook/Instagram ad clicks.
 */
export function getMetaBrowserIds(): { fbp?: string; fbc?: string; event_source_url?: string } {
  if (typeof window === "undefined") return {};
  const cookies = document.cookie ? document.cookie.split(";") : [];
  let fbp: string | undefined;
  let fbc: string | undefined;

  for (const raw of cookies) {
    const [k, ...rest] = raw.trim().split("=");
    const val = rest.join("=");
    if (k === "_fbp" && val) fbp = decodeURIComponent(val);
    if (k === "_fbc" && val) fbc = decodeURIComponent(val);
  }

  if (!fbc) {
    try {
      const fbclid = new URLSearchParams(window.location.search).get("fbclid");
      if (fbclid) {
        fbc = `fb.1.${Date.now()}.${fbclid}`;
      }
    } catch {}
  }

  return {
    ...(fbp ? { fbp } : {}),
    ...(fbc ? { fbc } : {}),
    event_source_url: window.location.href,
  };
}

export default function FacebookPixel() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname && pathname.startsWith("/adminportal"));
  const { data: sfConfig } = useStorefrontConfig();

  const rawPixelId = (
    sfConfig?.marketing?.facebook_pixel_id ||
    process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID ||
    ""
  ).trim();
  const pixelId = !isAdminRoute && /^\d{5,25}$/.test(rawPixelId) ? rawPixelId : "";

  const rawGa4Id = (
    sfConfig?.marketing?.ga4_measurement_id ||
    process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ||
    ""
  ).trim();
  const ga4Id = !isAdminRoute && /^(G|AW|GT)-[A-Z0-9]{4,20}$/i.test(rawGa4Id) ? rawGa4Id : "";

  const handlePixelReady = useCallback(() => {
    flushPendingFbEvents();
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;
    if (pixelId && typeof window !== "undefined" && (window as any).fbq) {
      flushPendingFbEvents();
      (window as any).fbq("track", "PageView");
    }
    if (ga4Id && typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("config", ga4Id, { page_path: pathname });
    }
  }, [pathname, pixelId, ga4Id, isAdminRoute]);

  if (isAdminRoute || (!pixelId && !ga4Id)) return null;

  return (
    <>
      {pixelId && (
        <>
          <Script
            id="fb-pixel"
            strategy="afterInteractive"
            onReady={handlePixelReady}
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
                fbq('init', '${pixelId}');
                fbq('track', 'PageView');
              `,
            }}
          />
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
              alt="facebook-pixel"
            />
          </noscript>
        </>
      )}

      {ga4Id && (
        <>
          <Script
            id="ga4-loader"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
          />
          <Script
            id="ga4-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', '${ga4Id}');
              `,
            }}
          />
        </>
      )}
    </>
  );
}
