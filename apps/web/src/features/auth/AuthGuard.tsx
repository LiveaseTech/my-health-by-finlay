'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Eye, Loader2, Lock, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StepGuide } from '@/components/ui/StepGuide';
import { useAuth } from './AuthContext';
import type { PlatformUserRole } from './types';

interface AuthGuardProps {
  allowedRoles: PlatformUserRole[];
  sectionLabel: string;
  loginHref?: string;
  children: ReactNode;
}

export function AuthGuard({
  allowedRoles,
  sectionLabel,
  loginHref = '/login',
  children,
}: AuthGuardProps) {
  const { status, user, firebaseConfigured, switchGoogleAccount } = useAuth();
  const [localPreviewUnlocked, setLocalPreviewUnlocked] = useState<boolean>(false);

  if (status === 'initializing' || status === 'loading') {
    return (
      <Card surface="white" padding="lg" className="flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-brand-cyan" />
        <span className="text-sm font-semibold text-brand-deep-blue">
          Checking Firebase session for {sectionLabel}...
        </span>
      </Card>
    );
  }

  if (status !== 'authenticated' || !user) {
    if (!firebaseConfigured && localPreviewUnlocked) {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-brand border-2 border-[#F59E0B] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#9A5B00]">
            <div className="flex items-center gap-2 font-semibold">
              <Eye className="h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                Local Preview Mode for {sectionLabel} — Firebase Sign-In &amp; Strict RBAC enforce automatically once live Firebase keys are configured.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLocalPreviewUnlocked(false)}
              className="rounded-full border border-[#F59E0B] bg-white px-3 py-1 font-bold text-[#9A5B00] hover:bg-[#FFF5D6]"
            >
              Lock Preview
            </button>
          </div>
          {children}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <StepGuide
          heading="How to open this page (3 easy steps)"
          currentStep={1}
          steps={[
            {
              title: 'Open Sign-In',
              helperText: 'Click the button below to go to your sign-in page.',
            },
            {
              title: 'Choose Google Account',
              helperText: 'Pick your authorized Google account.',
            },
            {
              title: 'Open Your Page',
              helperText: 'Your page unlocks right after sign-in.',
            },
          ]}
          nextActionTip={
            firebaseConfigured
              ? `Click "Go to Google Sign-In" below to unlock ${sectionLabel}.`
              : `Firebase sign-in keys are not added yet. Ask your administrator to finish Firebase setup, or click "Back to Home".`
          }
        />

        <Card surface="white" padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone="amber">Sign-In Required</Badge>
            {!firebaseConfigured ? (
              <Badge tone="blue">Firebase Setup Pending</Badge>
            ) : null}
          </div>
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep-blue" />
            <div>
              <h2 className="text-lg font-bold text-brand-deep-blue">
                You need to sign in first
              </h2>
              <p className="mt-1 text-sm text-brand-body">
                Please sign in with an authorized Google account to open{' '}
                {sectionLabel}. Access rules are checked automatically by Cloud
                Firestore Security Rules.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {!firebaseConfigured ? (
              <Button
                variant="cyan"
                size="md"
                onClick={() => setLocalPreviewUnlocked(true)}
              >
                <Eye className="h-4 w-4" />
                <span>Open Local Preview Console (Firebase Pending)</span>
              </Button>
            ) : null}
            <Link href={loginHref}>
              <Button variant="primary" size="md">
                Go to Google Sign-In
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="md">
                Back to Home
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="space-y-4">
        <StepGuide
          heading="Wrong account for this page (2 easy steps)"
          currentStep={1}
          steps={[
            {
              title: 'Check Your Current Account',
              helperText: 'You are signed in with a different role.',
            },
            {
              title: 'Switch Account or Go Home',
              helperText:
                'Pick the right Google account or go to your patient dashboard.',
            },
          ]}
          nextActionTip="Click 'Switch Google Account' to pick an authorized account, or click 'Go to Patient Dashboard'."
        />

        <Card surface="white" padding="lg" className="space-y-4">
          <Badge tone="amber">Different Role Required</Badge>
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#8F6500]" />
            <div>
              <h2 className="text-lg font-bold text-brand-deep-blue">
                This account cannot open {sectionLabel}
              </h2>
              <p className="mt-1 text-sm text-brand-body">
                You are signed in as <strong>{user.email}</strong> (role:{' '}
                <strong>{user.role}</strong>). This page needs one of these roles:{' '}
                <strong>{allowedRoles.join(', ')}</strong>.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="cyan"
              size="md"
              onClick={() => void switchGoogleAccount()}
            >
              Switch Google Account
            </Button>
            <Link href="/dashboard">
              <Button variant="outline" size="md">
                Go to Patient Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
