import type { Metadata, Viewport } from "next";
import "./globals.css";
import QueryProvider from "@/components/providers/QueryProvider";
import FacebookPixel from "@/components/storefront/FacebookPixel";

const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://stylishcasebd.com").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Stylish Case BD — Your Style, Our Case | Premium Phone Cases & Mobile Accessories",
    template: "%s | Stylish Case BD",
  },
  description:
    "Discover premium smartphone cases, MagSafe covers, 9H camera lens protectors, tempered glass, and fast chargers at Stylish Case BD. Nationwide Cash on Delivery across Bangladesh with doorstep inspection.",
  keywords: [
    "Stylish Case BD",
    "phone case Bangladesh",
    "Samsung Galaxy cover BD",
    "iPhone MagSafe case Bangladesh",
    "camera lens protector BD",
    "mobile accessories Cash on Delivery Bangladesh",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_BD",
    url: SITE_URL,
    siteName: "Stylish Case BD",
    title: "Stylish Case BD — Premium Phone Cases & Mobile Accessories",
    description:
      "Precision-fit smartphone cases, MagSafe covers, 9H lens protectors & fast chargers. Nationwide Cash on Delivery across Bangladesh.",
    images: [
      {
        url: "/hero-samsung.jpg",
        width: 1200,
        height: 630,
        alt: "Stylish Case BD — Premium Smartphone Covers & Accessories",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Stylish Case BD — Premium Phone Cases & Mobile Accessories",
    description:
      "Precision-fit smartphone cases, MagSafe covers & mobile accessories with Nationwide Cash on Delivery across Bangladesh.",
    images: ["/hero-samsung.jpg"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Stylish Case BD",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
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

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Stylish Case BD",
      url: SITE_URL,
      logo: `${SITE_URL}/hero-samsung.jpg`,
      areaServed: {
        "@type": "Country",
        name: "Bangladesh",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Stylish Case BD",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/products?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/hero-samsung.jpg" fetchPriority="high" />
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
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
