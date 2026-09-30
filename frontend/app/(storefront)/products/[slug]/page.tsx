import type { Metadata, ResolvingMetadata } from "next";
import ClientPage from "./client-page";
import { apiClient } from "@/lib/api/client";

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const resolvedParams = await params;
  let title = "Product - Mir Fashion";
  let description = "View our exclusive product details.";
  let images: string[] = [];
  let price = "";
  
  try {
    const { data } = await apiClient.get(`/storefront/products/${resolvedParams.slug}`);
    if (data?.data) {
      const product = data.data;
      title = product.name ? `${product.name} - Mir Fashion` : title;
      description = product.description 
        ? product.description.replace(/<[^>]+>/g, '').substring(0, 160) 
        : description;
      
      const finalPrice = product.discount_price || product.base_price;
      price = finalPrice ? finalPrice.toString() : "";
      
      if (product.images && product.images.length > 0) {
        images = product.images.map((img: any) => img.url);
      }
    }
  } catch (e) {
    // Silently fall back to default metadata if API fails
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
  try {
    const { data } = await apiClient.get('/storefront/products?per_page=1000');
    if (data?.data && Array.isArray(data.data)) {
      slugs = data.data.map((p: any) => p.slug).filter(Boolean);
    }
  } catch (e) {}

  // Current active live database slugs and IDs to guarantee prerendered HTML
  const guaranteedSlugs = [
    "eligzant-printed-ktn-panjabi-grme-aramer-sathe-klasik-stail-6a80c27a5491a",
    "klasik-sada-dhuti-kapder-primizam-panjabi-eligzant-oo-klasik-luk-6a7df851e4bf1",
    "klasik-sada-dhuti-kapder-primizam-panjabi-eligzant-oo-klasik-luk-6a7df6d822866",
    "klasik-sada-dhuti-kapder-primizam-panjabi-eligzant-oo-klasik-luk-6a7d5a0d8fd7a",
    "doijfkdjfkdjfd-6a7af1a1cb6f0",
    "eoutfoidhugfoidsjfoidsjfkdjf-6a793d10d73f4",
    "premium-cotton-panjabi-indian-premium-cotton-6a785cbacd3c5",
    "1", "2", "7", "9", "10", "11", "12",
  ];

  for (const s of guaranteedSlugs) {
    if (!slugs.includes(s)) {
      slugs.push(s);
    }
  }

  // Always include 'item' as a guaranteed template slug for Apache dynamic rewrite
  if (!slugs.includes('item')) {
    slugs.push('item');
  }

  return slugs.map(slug => ({ slug }));
}

export default function Page() {
  return <ClientPage />;
}
