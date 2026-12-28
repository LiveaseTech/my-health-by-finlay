import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://myhealthbyfinlay.com';

const PUBLIC_ALLOW = [
  '/',
  '/privacy',
  '/terms',
  '/cookies',
  '/refund-policy',
  '/data-deletion',
  '/health-tips',
];

const PRIVATE_DISALLOW = [
  '/admin',
  '/owner-console',
  '/partner/',
  '/records',
  '/caregiver',
  '/daily-care',
  '/dashboard',
  '/insights',
  '/more',
  '/login',
  '/api/',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: ['OAI-SearchBot', 'PerplexityBot'],
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
