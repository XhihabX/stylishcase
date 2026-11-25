import { MetadataRoute } from 'next';
import { apiClient } from '@/lib/api/client';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://stylishcase.com';

  // Fetch all active products
  let products = [];
  try {
    const { data } = await apiClient.get('/storefront/products?per_page=1000');
    if (data?.data) {
      products = data.data;
    }
  } catch (e) {
    // Silently ignore if API is unreachable during build
  }

  const productUrls = products.map((product: any) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: new Date(product.updated_at),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    ...productUrls,
  ];
}
