"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Plays once per browser session on the homepage only so direct Facebook Ad landings
// on /products/[slug] or /checkout open instantaneously with zero delay.
let hasShownSplash = false;
const SPLASH_SESSION_KEY = "stylishcase_splash_seen";

export default function StorefrontSplashScreen() {
  const pathname = usePathname();
  const [visible, setVisible] = useState<boolean>(false);
  const [exiting, setExiting] = useState<boolean>(false);

  useEffect(() => {
    if (hasShownSplash) return;
    if (pathname && pathname !== "/" && pathname !== "") {
      hasShownSplash = true;
      try {
        sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
      } catch {}
      return;
    }

    try {
      if (sessionStorage.getItem(SPLASH_SESSION_KEY) === "1") {
        hasShownSplash = true;
        return;
      }
      sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {}

    hasShownSplash = true;

    // Respect OS accessibility preference for reduced motion
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    setVisible(true);

    const liftTimer = window.setTimeout(() => {
      setExiting(true);
    }, 520);

    const unmountTimer = window.setTimeout(() => {
      setVisible(false);
    }, 960);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(unmountTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F8F7F4] overflow-hidden will-change-transform splash-curtain ${
        exiting ? "-translate-y-full pointer-events-none" : "translate-y-0"
      }`}
    >
      {/* Subtle Warm Botanical Radial Studio Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(214, 226, 197, 0.45) 0%, rgba(234, 227, 213, 0.32) 34%, rgba(248, 247, 244, 0) 68%)",
        }}
      />

      {/* Fine Editorial Corner Framing Marks */}
      <div className="pointer-events-none absolute inset-5 sm:inset-8 border border-[#0E3A2F]/[0.07] rounded-3xl" />

      {/* Centerpiece: Bespoke Self-Drawing MagSafe iPhone Case + Magnetic Snap Pulse */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div className="relative flex items-center justify-center mb-6">
          {/* Magnetic Snap Ripple Waves */}
          <span className="pointer-events-none absolute w-24 h-24 rounded-full border border-[#0E3A2F]/25 splash-magsafe-ripple" />
          <span className="pointer-events-none absolute w-24 h-24 rounded-full border border-[#0E3A2F]/15 splash-magsafe-ripple-delay" />

          <svg
            width="78"
            height="136"
            viewBox="0 0 88 156"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_14px_28px_rgba(14,58,47,0.14)]"
          >
            {/* Soft Warm Sand Case Fill */}
            <rect
              x="6"
              y="6"
              width="76"
              height="144"
              rx="18"
              fill="#EFE7DA"
              className="splash-case-fill"
            />

            {/* Self-Drawing Outer Case Frame */}
            <rect
              x="6"
              y="6"
              width="76"
              height="144"
              rx="18"
              stroke="#0E3A2F"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="430"
              strokeDashoffset="430"
              className="splash-case-draw"
            />

            {/* Precision Inner Bezel Accent */}
            <rect
              x="10.5"
              y="10.5"
              width="67"
              height="135"
              rx="14"
              stroke="#0E3A2F"
              strokeOpacity="0.16"
              strokeWidth="1"
              className="splash-case-fill"
            />

            {/* Triple-Lens Pro Camera Island */}
            <g className="splash-camera-fade">
              <rect
                x="16"
                y="16"
                width="31"
                height="31"
                rx="8.5"
                fill="#FFFFFF"
                fillOpacity="0.65"
                stroke="#0E3A2F"
                strokeWidth="1.5"
              />
              <circle cx="24.5" cy="24.5" r="4.3" stroke="#0E3A2F" strokeWidth="1.4" fill="#E6F1ED" />
              <circle cx="24.5" cy="38.5" r="4.3" stroke="#0E3A2F" strokeWidth="1.4" fill="#E6F1ED" />
              <circle cx="38" cy="31.5" r="4.3" stroke="#0E3A2F" strokeWidth="1.4" fill="#E6F1ED" />
              <circle cx="38" cy="22" r="1.4" fill="#0E3A2F" fillOpacity="0.45" />
            </g>

            {/* Signature MagSafe Magnetic Ring + Alignment Bar */}
            <g className="splash-magsafe-snap" style={{ transformOrigin: "44px 86px" }}>
              <circle
                cx="44"
                cy="86"
                r="19.5"
                stroke="#0E3A2F"
                strokeWidth="3.2"
                strokeDasharray="112 12"
                strokeLinecap="round"
              />
              <line
                x1="44"
                y1="112"
                x2="44"
                y2="123"
                stroke="#0E3A2F"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>

        {/* Masked Editorial Wordmark Reveal */}
        <div className="overflow-hidden">
          <span className="block font-serif font-bold text-[22px] sm:text-[26px] tracking-tight text-[#12231E] leading-none splash-text-rise">
            STYLISH CASE
          </span>
        </div>

        <div className="overflow-hidden mt-2">
          <span className="block text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#5A6B65] splash-subtitle-rise">
            Protect In Style · Bangladesh
          </span>
        </div>
      </div>

      {/* Subtle Bottom Hairline Edge That Sweeps Up With the Curtain */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#0E3A2F]/35 to-transparent" />
    </div>
  );
}
