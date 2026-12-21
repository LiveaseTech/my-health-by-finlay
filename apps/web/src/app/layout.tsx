import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import type { ReactNode } from 'react';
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

export const metadata: Metadata = {
  title: 'My Health by Finlay',
  description:
    'Simple, visual global health companion for 3D symptom checks, daily health tracking, records, and doctor follow-ups.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/brand/app-icon.png',
    apple: '/brand/app-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#049493',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="min-h-screen bg-brand-canvas font-sans text-brand-body">
        <I18nProvider>
          <AuthProvider>
            <PwaRegistrar />
            {children}
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
