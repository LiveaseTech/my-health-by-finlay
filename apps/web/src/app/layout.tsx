import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import type { ReactNode } from 'react';
import { CookieConsentBanner } from '@/components/layout/CookieConsentBanner';
import { PwaRegistrar } from '@/components/layout/PwaRegistrar';
import { AuthProvider } from '@/features/auth';
import { I18nProvider } from '@/lib/i18n';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://myhealthbyfinlay.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'My Health by Finlay',
  description:
    'Simple, visual global health companion for 3D symptom checks, daily health tracking, records, and doctor follow-ups.',
  manifest: '/manifest.webmanifest',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: 'My Health by Finlay',
    title: 'My Health by Finlay',
    description:
      'Patient-owned health records, low-effort symptom checks, and calm daily care coordination.',
    url: '/',
  },
  twitter: {
    card: 'summary',
    title: 'My Health by Finlay',
    description:
      'Patient-owned health records, low-effort symptom checks, and calm daily care coordination.',
  },
  icons: {
    icon: '/brand/my-health-icon.jpg',
    apple: '/brand/my-health-icon.jpg',
  },
};

export const viewport: Viewport = {
  themeColor: '#073B8C',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="min-h-screen bg-brand-canvas font-sans text-brand-body">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: 'My Health by Finlay',
              applicationCategory: 'HealthApplication',
              operatingSystem: 'Web, iOS, Android',
              description:
                'Global health companion for organising health records, daily symptom tracking, and care coordination. Not an emergency or diagnostic service.',
            }),
          }}
        />
        <I18nProvider>
          <AuthProvider>
            <PwaRegistrar />
            {children}
            <CookieConsentBanner />
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
