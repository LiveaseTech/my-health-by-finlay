import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import type { ReactNode } from 'react';
import { PwaRegistrar } from '@/components/layout/PwaRegistrar';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'My Health by Finlay | Provider & Operations Portal',
  description:
    'Secondary web portal for platform administrators, hospitals, clinics, doctors, and healthcare operations.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/brand/app-icon.svg',
    apple: '/brand/app-icon.svg',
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
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
