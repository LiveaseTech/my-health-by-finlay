'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Compass,
  FileHeart,
  Globe,
  HeartHandshake,
  HeartPulse,
  HelpCircle,
  Home,
  Layers,
  LogIn,
  Share2,
  Shield,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  getWebScreenGuide,
  type GuideAccentTone,
  type GuideIconKey,
} from '@/lib/screen-guides';
import { Button } from './Button';

const IDLE_DELAY_MS = 45000;
const AUTO_OPT_OUT_KEY = 'finlay_guide_auto_disabled';
const SEEN_PATH_PREFIX = 'finlay_guide_seen:';

const GUIDE_ICONS: Record<GuideIconKey, typeof Activity> = {
  body: Activity,
  daily: HeartPulse,
  records: FileHeart,
  tips: Sparkles,
  globe: Globe,
  login: LogIn,
  home: Home,
  partners: Stethoscope,
  admin: ShieldCheck,
  share: Share2,
  shield: Shield,
  heart: HeartHandshake,
};

const ACCENT_STYLES: Record<
  GuideAccentTone,
  { card: string; badge: string; title: string }
> = {
  blue: {
    card: 'border-[#B8D7FF] bg-[#EEF5FF] hover:border-[#0D47A1]',
    badge: 'bg-[#0D47A1] text-white',
    title: 'text-[#0D47A1]',
  },
  cyan: {
    card: 'border-[#A7E6FB] bg-[#E8F8FE] hover:border-[#0284C7]',
    badge: 'bg-[#00A8E8] text-white',
    title: 'text-[#0369A1]',
  },
  green: {
    card: 'border-[#A7F3D0] bg-[#ECFDF5] hover:border-[#059669]',
    badge: 'bg-[#10B981] text-white',
    title: 'text-[#047857]',
  },
  amber: {
    card: 'border-[#FDE68A] bg-[#FFFBEB] hover:border-[#D97706]',
    badge: 'bg-[#F59E0B] text-white',
    title: 'text-[#B45309]',
  },
  coral: {
    card: 'border-[#FECACA] bg-[#FFF1EE] hover:border-[#DC2626]',
    badge: 'bg-[#F5654A] text-white',
    title: 'text-[#C2410C]',
  },
  indigo: {
    card: 'border-[#C7D2FE] bg-[#EEF2FF] hover:border-[#4338CA]',
    badge: 'bg-[#6366F1] text-white',
    title: 'text-[#4338CA]',
  },
};

export function SmartScreenGuide() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const guide = useMemo(() => getWebScreenGuide(pathname), [pathname]);

  const [open, setOpen] = useState<boolean>(false);
  const [autoDisabled, setAutoDisabled] = useState<boolean>(false);

  useEffect(() => {
    try {
      setAutoDisabled(window.sessionStorage.getItem(AUTO_OPT_OUT_KEY) === '1');
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const markCurrentPathSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(`${SEEN_PATH_PREFIX}${pathname}`, '1');
    } catch {
      // Ignore storage access restrictions
    }
  }, [pathname]);

  useEffect(() => {
    if (open || autoDisabled) {
      return;
    }

    let alreadySeen = false;
    try {
      alreadySeen =
        window.sessionStorage.getItem(`${SEEN_PATH_PREFIX}${pathname}`) === '1';
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) {
      return;
    }

    let timerId: number | null = null;

    const scheduleTimer = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      timerId = window.setTimeout(() => {
        markCurrentPathSeen();
        setOpen(true);
      }, IDLE_DELAY_MS);
    };

    const handleActivity = () => {
      scheduleTimer();
    };

    scheduleTimer();
    window.addEventListener('pointerdown', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('scroll', handleActivity, { passive: true });

    return () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      window.removeEventListener('pointerdown', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('scroll', handleActivity);
    };
  }, [pathname, open, autoDisabled, markCurrentPathSeen]);

  function handleClose() {
    markCurrentPathSeen();
    setOpen(false);
  }

  function handleDisableAuto() {
    setAutoDisabled(true);
    try {
      window.sessionStorage.setItem(AUTO_OPT_OUT_KEY, '1');
    } catch {
      // Ignore
    }
    handleClose();
  }

  function handleNavigate(href: string) {
    handleClose();
    router.push(href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Need Help? Guide Me"
        className="fixed bottom-20 right-3 z-40 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-brand-border bg-brand-deep-blue/95 px-3.5 py-2 text-xs font-bold text-white shadow-brand-modal transition hover:opacity-100 md:bottom-4 md:right-4"
      >
        <HelpCircle className="h-4 w-4 shrink-0" />
        <span>Guide Me</span>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep-blue/50 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={handleClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="smart-screen-guide-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-brand-lg border border-brand-border bg-white p-5 shadow-brand-modal sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0D47A1] text-white shadow-sm">
                  <Compass className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-brand-cyan">
                    {guide.screenTitle}
                  </p>
                  <h2
                    id="smart-screen-guide-title"
                    className="text-lg font-bold text-brand-deep-blue"
                  >
                    {guide.welcomeQuestion}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close screen guide"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-border bg-white text-brand-deep-blue transition hover:bg-brand-light-blue"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Pictorial 2x2 Action Tiles */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {guide.quickOptions.map((option) => {
                const Icon = GUIDE_ICONS[option.icon];
                const tone = ACCENT_STYLES[option.accent];
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => handleNavigate(option.href)}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-sm ${tone.card}`}
                  >
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm ${tone.badge}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-bold ${tone.title}`}>
                        {option.label}
                      </p>
                      <p className="truncate text-[11px] font-medium text-brand-muted">
                        {option.description}
                      </p>
                    </div>
                    <ArrowRight className={`h-4 w-4 shrink-0 ${tone.title}`} />
                  </button>
                );
              })}
            </div>

            {/* Compact Visual Screen Strips */}
            <div className="mt-5 space-y-2">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-muted">
                <Layers className="h-3.5 w-3.5 text-brand-cyan" />
                <span>On this screen</span>
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {guide.sections.map((section) => {
                  const Icon = GUIDE_ICONS[section.icon];
                  const tone = ACCENT_STYLES[section.accent];
                  return (
                    <div
                      key={section.name}
                      className="flex items-center gap-2.5 rounded-xl border border-brand-border bg-brand-card-tint/60 p-2.5"
                    >
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${tone.badge}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-brand-deep-blue">
                          {section.name}
                        </p>
                        <p className="truncate text-[11px] text-brand-muted">
                          {section.whatItIs} • {section.howItHelps}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-4">
              <button
                type="button"
                onClick={handleDisableAuto}
                className="text-xs font-semibold text-brand-muted underline hover:no-underline"
              >
                Hide Auto-Popups
              </button>
              <Button variant="primary" size="md" onClick={handleClose}>
                Continue
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
