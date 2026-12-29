'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  Ambulance,
  Bell,
  Building2,
  FileHeart,
  Globe,
  Heart,
  HeartHandshake,
  HeartPulse,
  Home,
  LogIn,
  LogOut,
  Menu,
  Pill,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { SmartScreenGuide } from '@/components/ui/SmartScreenGuide';
import { LanguageSelect } from '@/components/ui/LanguageSelect';
import { useAuth } from '@/features/auth';
import { useI18n, type MessageKey } from '@/lib/i18n';

interface NavItem {
  href: string;
  label: string;
  labelKey?: MessageKey;
  icon: typeof Home;
  iconBg: string;
  iconColor: string;
}

const PATIENT_NAV_ITEMS: NavItem[] = [
  {
    href: '/daily-care',
    label: 'Daily Records',
    labelKey: 'navDailyCare',
    icon: HeartPulse,
    iconBg: 'bg-[#E6FAEE]',
    iconColor: 'text-[#10B981]',
  },
  {
    href: '/dashboard',
    label: '3D Body & Doctors',
    labelKey: 'navHome',
    icon: Home,
    iconBg: 'bg-[#E8F3FF]',
    iconColor: 'text-[#0D47A1]',
  },
  {
    href: '/records',
    label: 'Records & Share',
    labelKey: 'navRecords',
    icon: FileHeart,
    iconBg: 'bg-[#FFEBE8]',
    iconColor: 'text-[#F5654A]',
  },
  {
    href: '/caregiver',
    label: 'Caregiver Hub',
    labelKey: 'navCaregiver',
    icon: HeartHandshake,
    iconBg: 'bg-[#EEF2FF]',
    iconColor: 'text-[#6366F1]',
  },
  {
    href: '/health-tips',
    label: 'Health Tips',
    labelKey: 'navTips',
    icon: Heart,
    iconBg: 'bg-[#E6FAEE]',
    iconColor: 'text-[#10B981]',
  },
  {
    href: '/more',
    label: 'More',
    labelKey: 'navMore',
    icon: Menu,
    iconBg: 'bg-[#FFF5D6]',
    iconColor: 'text-[#D97706]',
  },
];

const CLINICIAN_NAV_ITEMS: NavItem[] = [
  {
    href: '/partner/clinician',
    label: 'Doctor & Assistant',
    labelKey: 'navDoctor',
    icon: Stethoscope,
    iconBg: 'bg-[#E0F7FD]',
    iconColor: 'text-[#00A8E8]',
  },
  {
    href: '/partner/wellness',
    label: 'Wellness Clinic',
    labelKey: 'navWellness',
    icon: Sparkles,
    iconBg: 'bg-[#E6FAEE]',
    iconColor: 'text-[#10B981]',
  },
  {
    href: '/partner/clinician/login',
    label: 'Clinician Sign-In',
    icon: LogIn,
    iconBg: 'bg-[#E8F3FF]',
    iconColor: 'text-[#0D47A1]',
  },
];

const PHARMACY_NAV_ITEMS: NavItem[] = [
  {
    href: '/partner/pharmacy',
    label: 'Pharmacy Orders',
    labelKey: 'navPharmacy',
    icon: Pill,
    iconBg: 'bg-[#FFF5D6]',
    iconColor: 'text-[#D97706]',
  },
  {
    href: '/partner/pharmacy/login',
    label: 'Pharmacy Sign-In',
    icon: LogIn,
    iconBg: 'bg-[#E8F3FF]',
    iconColor: 'text-[#0D47A1]',
  },
];

const MOBILITY_NAV_ITEMS: NavItem[] = [
  {
    href: '/partner/mobility',
    label: 'SOS & Dispatch',
    labelKey: 'navMobility',
    icon: Ambulance,
    iconBg: 'bg-[#FFEBE8]',
    iconColor: 'text-[#F5654A]',
  },
  {
    href: '/partner/mobility/login',
    label: 'Mobility Sign-In',
    icon: LogIn,
    iconBg: 'bg-[#E8F3FF]',
    iconColor: 'text-[#0D47A1]',
  },
];

const PARTNER_NAV_ITEMS: NavItem[] = [
  {
    href: '/partner/clinician',
    label: 'Doctor Portal',
    icon: Stethoscope,
    iconBg: 'bg-[#E0F7FD]',
    iconColor: 'text-[#00A8E8]',
  },
  {
    href: '/partner/pharmacy',
    label: 'Pharmacy Portal',
    icon: Pill,
    iconBg: 'bg-[#FFF5D6]',
    iconColor: 'text-[#D97706]',
  },
  {
    href: '/partner/mobility',
    label: 'Mobility SOS',
    icon: Ambulance,
    iconBg: 'bg-[#FFEBE8]',
    iconColor: 'text-[#F5654A]',
  },
  {
    href: '/partner/wellness',
    label: 'Wellness Clinic',
    icon: Building2,
    iconBg: 'bg-[#E6FAEE]',
    iconColor: 'text-[#10B981]',
  },
];

const OWNER_NAV_ITEMS: NavItem[] = [
  {
    href: '/admin',
    label: 'Owner Console',
    labelKey: 'navOwner',
    icon: ShieldCheck,
    iconBg: 'bg-[#EEF2FF]',
    iconColor: 'text-[#6366F1]',
  },
  {
    href: '/owner-console/login',
    label: 'Owner Sign-In',
    icon: LogIn,
    iconBg: 'bg-[#FFF5D6]',
    iconColor: 'text-[#D97706]',
  },
];

function resolveNavItems(pathname: string | null): {
  items: NavItem[];
  loginHref: string;
  homeHref: string;
  portalLabel: string;
} {
  if (pathname?.startsWith('/owner-console') || pathname?.startsWith('/admin')) {
    return {
      items: OWNER_NAV_ITEMS,
      loginHref: '/owner-console/login',
      homeHref: '/admin',
      portalLabel: 'Owner Console',
    };
  }
  if (pathname?.startsWith('/partner/pharmacy')) {
    return {
      items: PHARMACY_NAV_ITEMS,
      loginHref: '/partner/pharmacy/login',
      homeHref: '/partner/pharmacy',
      portalLabel: 'Pharmacy Portal',
    };
  }
  if (pathname?.startsWith('/partner/mobility')) {
    return {
      items: MOBILITY_NAV_ITEMS,
      loginHref: '/partner/mobility/login',
      homeHref: '/partner/mobility',
      portalLabel: 'Mobility Dispatch',
    };
  }
  if (pathname?.startsWith('/partner/clinician') || pathname?.startsWith('/partner/wellness')) {
    return {
      items: CLINICIAN_NAV_ITEMS,
      loginHref: '/partner/clinician/login',
      homeHref: '/partner/clinician',
      portalLabel: pathname.startsWith('/partner/wellness')
        ? 'Wellness & Therapy'
        : 'Doctor & Assistant',
    };
  }
  if (pathname?.startsWith('/partners')) {
    return {
      items: PARTNER_NAV_ITEMS,
      loginHref: '/partner/clinician/login',
      homeHref: '/partners',
      portalLabel: 'Partner Workspace',
    };
  }
  return {
    items: PATIENT_NAV_ITEMS,
    loginHref: '/login',
    homeHref: '/dashboard',
    portalLabel: 'Patient & Family Care',
  };
}

interface AppShellProps {
  children: ReactNode;
  pageTitle?: string;
}

export function AppShell({ children, pageTitle }: AppShellProps) {
  const pathname = usePathname();
  const { status, user, logout } = useAuth();
  const { t } = useI18n();
  const navScope = resolveNavItems(pathname);

  return (
    <div className="min-h-screen bg-brand-canvas text-brand-body">
      {/* Top Color Spectrum Strip + Header */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#0D47A1] via-[#00A8E8] via-[#10B981] to-[#F5654A]" />
      <header className="sticky top-0 z-30 border-b border-brand-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href={navScope.homeHref}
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
            {status === 'authenticated' && user ? (
              <div className="flex items-center gap-2">
                <Badge tone="indigo" className="hidden md:inline-flex">
                  {user.role}
                </Badge>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-border bg-white px-3 py-1 text-xs font-semibold text-brand-deep-blue transition hover:bg-brand-light-blue"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                href={navScope.loginHref}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#0D47A1] to-[#00A8E8] px-3.5 py-1 text-xs font-semibold text-white shadow-brand-card transition hover:opacity-95"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{t('signIn')}</span>
              </Link>
            )}
            <LanguageSelect />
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
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-coral" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Layout: Focused Role-Only Sidebar + Content */}
      <div className="mx-auto flex max-w-7xl gap-6 px-4 pb-24 pt-6 sm:px-6 md:pb-24 lg:px-8">
        <aside
          aria-label="Primary Navigation"
          className="hidden w-60 shrink-0 md:block"
        >
          <div className="sticky top-24 flex flex-col gap-2 rounded-brand-lg border border-brand-border bg-white p-4 shadow-brand-card">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wide text-brand-muted">
              {navScope.portalLabel}
            </p>
            {navScope.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-brand px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-gradient-to-r from-[#0D47A1] to-[#00A8E8] text-white shadow-brand-card'
                      : 'text-brand-deep-blue hover:bg-brand-light-blue'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      active ? 'bg-white/20 text-white' : `${item.iconBg} ${item.iconColor}`
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>{item.labelKey ? t(item.labelKey) : item.label}</span>
                </Link>
              );
            })}

            <div className="mt-3 rounded-brand bg-gradient-to-br from-[#E8F3FF] via-[#F0FDFA] to-[#FFF5EB] p-4 border border-brand-border">
              <p className="text-xs font-bold uppercase tracking-wide text-brand-deep-blue">
                Your Health. Our Priority.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-brand-body">
                Free worldwide access. Safe, private, and guided at every tap.
              </p>
            </div>
          </div>
        </aside>

        <main key={pathname} className="min-w-0 flex-1 animate-fade-up">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-border bg-white/95 shadow-brand-nav backdrop-blur md:hidden"
      >
        <div
          className={`mx-auto grid max-w-md px-2 py-1.5 ${
            navScope.items.length >= 5
              ? 'grid-cols-5'
              : navScope.items.length === 4
                ? 'grid-cols-4'
                : 'grid-cols-2'
          }`}
        >
          {navScope.items.map((item) => {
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
                  className={`flex h-7 w-10 items-center justify-center rounded-full transition-all duration-200 ease-out ${
                    active ? `${item.iconBg} ${item.iconColor} scale-105 shadow-sm` : 'group-hover:scale-105'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${
                      active ? item.iconColor : 'text-brand-muted'
                    }`}
                  />
                </span>
                <span className="truncate max-w-[68px]">
                  {item.labelKey ? t(item.labelKey) : item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      <SmartScreenGuide />
    </div>
  );
}
