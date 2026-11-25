import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/adminportal/superadmin/', '/checkout/', '/api/'],
    },
    sitemap: 'https://stylishcase.com/sitemap.xml',
  };
}
