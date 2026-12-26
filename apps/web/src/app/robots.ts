import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://myhealthbyfinlay.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/privacy',
          '/terms',
          '/cookies',
          '/refund-policy',
          '/data-deletion',
          '/health-tips',
        ],
        disallow: [
          '/admin',
          '/owner-console',
          '/partner/',
          '/records',
          '/caregiver',
          '/daily-care',
          '/dashboard',
          '/api/',
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
