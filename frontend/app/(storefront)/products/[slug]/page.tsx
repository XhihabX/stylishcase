import type { Metadata, ResolvingMetadata } from "next";
import ClientPage from "./client-page";
import { apiClient } from "@/lib/api/client";

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const resolvedParams = await params;
  let title = "Product - Stylish Case BD";
  let description = "Explore premium protective smartphone cases, lens protectors, and mobile accessories at Stylish Case BD.";
  let images: string[] = [];
  let price = "";

  if (resolvedParams.slug !== "item" && process.env.NEXT_PUBLIC_API_URL) {
    try {
      const { data } = await apiClient.get(`/storefront/products/${resolvedParams.slug}`);
      if (data?.data) {
        const product = data.data;
        title = product.name ? `${product.name} - Stylish Case BD` : title;
        description = product.description
          ? product.description.replace(/<[^>]+>/g, "").substring(0, 160)
          : description;

        const finalPrice = product.discount_price || product.base_price;
        price = finalPrice ? finalPrice.toString() : "";

        if (product.images && product.images.length > 0) {
          images = product.images.map((img: any) => img.url);
        }
      }
    } catch {
      // Fall back to default metadata if API is unreachable during build
    }
  }

  const previousImages = (await parent).openGraph?.images || [];

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [...images, ...previousImages],
    },
    other: {
      "product:price:amount": price,
      "product:price:currency": "BDT",
      "product:availability": "in stock",
    },
  };
}

export async function generateStaticParams() {
  let slugs: string[] = [];
  if (process.env.NEXT_PUBLIC_API_URL) {
    try {
      const { data } = await apiClient.get("/storefront/products?per_page=1000");
      if (data?.data && Array.isArray(data.data)) {
        slugs = data.data.map((p: any) => p.slug).filter(Boolean);
      }
    } catch {
      // No live API required during build
    }
  }

  // Always include 'item' as the guaranteed static template slug for Apache dynamic product rewrite
  if (!slugs.includes("item")) {
    slugs.push("item");
  }

  return slugs.map((slug) => ({ slug }));
}

export default function Page() {
  return <ClientPage />;
}
