'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  Globe,
  Heart,
  Home,
  Menu,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Badge } from '@/components/ui/Badge';

interface NavItem {
  href: string;
  label: string;
  icon: typeof Home;
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/insights', label: 'Insights', icon: BarChart3 },
  { href: '/health-tips', label: 'Health Tips', icon: Heart },
  { href: '/more', label: 'More', icon: Menu },
];

const PORTAL_NAV_ITEMS: NavItem[] = [
  { href: '/admin', label: 'Admin & RBAC', icon: ShieldCheck },
  { href: '/partners', label: 'Partner Consoles', icon: Building2 },
];

interface AppShellProps {
  children: ReactNode;
  pageTitle?: string;
}

export function AppShell({ children, pageTitle }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-brand-canvas text-brand-body">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-brand-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-lg focus-visible:outline-none"
              aria-label="My Health by Finlay Home"
            >
              <BrandLogo variant="horizontal" className="h-9 w-auto sm:h-10" priority />
            </Link>
            {pageTitle ? (
              <span className="hidden border-l border-brand-border pl-4 text-sm font-semibold text-brand-muted md:inline">
                {pageTitle}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Badge tone="green" className="hidden sm:inline-flex">
              Free Global Launch
            </Badge>
            <Link
              href="/more"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-light-blue px-3 py-1.5 text-xs font-semibold text-brand-deep-blue transition hover:bg-white"
              aria-label="Global Region and Language"
            >
              <Globe className="h-4 w-4 text-brand-cyan" />
              <span className="hidden sm:inline">Global</span>
            </Link>
            <button
              type="button"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-white text-brand-deep-blue transition hover:bg-brand-light-blue"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-amber" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Layout: Tablet/Desktop Sidebar + Content */}
      <div className="mx-auto flex max-w-7xl gap-6 px-4 pb-24 pt-6 sm:px-6 md:pb-10 lg:px-8">
        <aside
          aria-label="Primary Navigation"
          className="hidden w-60 shrink-0 md:block"
        >
          <div className="sticky top-24 flex flex-col gap-2 rounded-brand-lg border border-brand-border bg-white p-4 shadow-brand-card">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-brand px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? 'bg-brand-deep-blue text-white shadow-brand-card'
                      : 'text-brand-deep-blue hover:bg-brand-light-blue'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${
                      active ? 'text-brand-cyan-light' : 'text-brand-cyan'
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="my-2 border-t border-brand-border pt-2">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wide text-brand-muted">
                Operations &amp; Partners
              </p>
              {PORTAL_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-brand px-4 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-brand-deep-blue text-white shadow-brand-card'
                        : 'text-brand-deep-blue hover:bg-brand-light-blue'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        active ? 'text-brand-cyan-light' : 'text-brand-cyan'
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-2 rounded-brand bg-brand-light-blue p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-brand-deep-blue">
                Your Health. Our Priority.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                All launch features are free worldwide. Connect your country ID
                provider when ready.
              </p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Mobile Bottom Navigation (4 Tabs: Home, Insights, Health Tips, More) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-border bg-white/95 shadow-brand-nav backdrop-blur md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                  active
                    ? 'text-brand-deep-blue'
                    : 'text-brand-muted hover:text-brand-deep-blue'
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                    active ? 'bg-brand-light-blue text-brand-deep-blue' : ''
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${
                      active ? 'text-brand-deep-blue' : 'text-brand-muted'
                    }`}
                  />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
