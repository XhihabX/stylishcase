import { Metadata } from "next";
import { apiClient } from "@/lib/api/client";

type Props = {
  params: Promise<{ slug: string }>;
};


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { slug } = await params;
    const { data } = await apiClient.get(`/storefront/products/${slug}`);
    if (data?.data) {
      const product = data.data;
      return {
        title: product.meta_title || `${product.name} | Stylish Case`,
        description: product.meta_description || product.description?.substring(0, 160),
        openGraph: {
          title: product.name,
          description: product.meta_description || product.description?.substring(0, 160),
          images: product.images?.[0]?.url ? [{ url: product.images[0].url }] : [],
        }
      };
    }
  } catch (e) {
    // Fallback
  }

  return {
    title: "Product | Stylish Case",
  };
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
