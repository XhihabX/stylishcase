import type { Metadata, Viewport } from "next";
import "./globals.css";
import QueryProvider from "@/components/providers/QueryProvider";
import FacebookPixel from "@/components/storefront/FacebookPixel";

export const metadata: Metadata = {
  title: {
    default: "Stylish Case BD — Your Style, Our Case | Premium Phone Cases & Mobile Accessories",
    template: "%s | Stylish Case BD",
  },
  description:
    "Discover premium smartphone cases, MagSafe covers, lens protectors, and fast chargers at Stylish Case BD. Nationwide Cash on Delivery across Bangladesh.",
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0E3A2F",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn-BD" suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/hero-cases.jpg" fetchPriority="high" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700;800&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap"
        />
      </head>
      <body className="antialiased">
        <QueryProvider>
          <FacebookPixel />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
