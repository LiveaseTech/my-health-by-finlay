'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Fingerprint,
  HeartPulse,
  HelpCircle,
  Loader2,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorGuidanceModal } from '@/components/ui/ErrorGuidanceModal';
import { StepGuide } from '@/components/ui/StepGuide';
import { buildAuthErrorSolution } from '@/lib/error-solutions';
import {
  checkWebBiometricSupport,
  registerWebPasskey,
  saveWebBiometricPreference,
  type WebBiometricCapability,
} from '@/lib/passkey-biometric';
import { useAuth } from './AuthContext';
import { USER_PORTALS, type PortalId } from './portals';

type PasswordlessTab = 'phone_otp' | 'email_link' | 'biometric';

interface AuthPanelProps {
  portalId?: PortalId;
}

export function AuthPanel({ portalId = 'patient' }: AuthPanelProps) {
  const portal = USER_PORTALS[portalId];
  const {
    status,
    user,
    isNewUserSession,
    firebaseConfigured,
    missingConfigKeys,
    errorMessage,
    errorCategory,
    requiresReauth,
    emailLinkSentTo,
    phoneOtpSentTo,
    signInWithGoogle,
    signInWithApple,
    signInWithFacebook,
    signInWithMicrosoft,
    switchGoogleAccount,
    sendEmailMagicLink,
    sendPhoneOtp,
    confirmPhoneOtp,
    refreshSession,
    logout,
    clearAuthError,
  } = useAuth();

  const busy = status === 'initializing' || status === 'loading';
  const [modalDismissed, setModalDismissed] = useState<boolean>(false);
  const [setupHelpOpen, setSetupHelpOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<PasswordlessTab>('phone_otp');
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [otpCode, setOtpCode] = useState<string>('');
  const [magicEmail, setMagicEmail] = useState<string>('');
  const [biometricCap, setBiometricCap] = useState<WebBiometricCapability>({
    platformAuthenticatorAvailable: false,
    enabled: false,
    label: 'Checking Face ID / Fingerprint support...',
  });
  const [passkeyStatusMsg, setPasskeyStatusMsg] = useState<string | null>(null);

  const roleAllowedForPortal =
    user !== null && portal.allowedRoles.includes(user.role);

  useEffect(() => {
    setModalDismissed(false);
  }, [errorMessage, errorCategory]);

  useEffect(() => {
    void checkWebBiometricSupport().then(setBiometricCap);
  }, []);

  const errorSolution = useMemo(() => {
    if (!errorMessage) {
      return null;
    }
    return buildAuthErrorSolution(
      errorCategory ?? 'unknown',
      errorMessage,
      requiresReauth,
    );
  }, [errorCategory, errorMessage, requiresReauth]);

  const currentGuideStep =
    status === 'authenticated' && user ? (roleAllowedForPortal ? 3 : 2) : 1;
  const guideTip = !firebaseConfigured
    ? `Sign in with 1 tap once Firebase keys are added, or open ${portal.badgeLabel} preview right away.`
    : status === 'authenticated' && user
      ? roleAllowedForPortal
        ? `Tap "Open ${portal.badgeLabel}" below.`
        : 'Tap "Switch Account" to pick your approved account.'
      : 'Pick Google, Apple (iOS), Facebook, Microsoft, Phone OTP, or Email Link — no password needed!';

  return (
    <div className="space-y-5">
      <StepGuide
        heading="Zero Passwords — 3 Easy Steps"
        currentStep={currentGuideStep}
        steps={[
          { title: 'Pick 1-Tap Option' },
          { title: 'Verify No Password' },
          { title: 'Open Your Portal' },
        ]}
        nextActionTip={guideTip}
      />

      <Card
        surface="white"
        padding="lg"
        className="space-y-5 border-t-4 border-t-[#0D47A1]"
      >
        {/* Role Switcher so users can sign up or sign in as any role from one place */}
        <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-canvas/60 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wide text-brand-muted">
            Switch Role / Sign Up as Another User
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'patient', label: 'Patient & Family', href: '/login' },
                { id: 'clinician', label: 'Doctor & Wellness', href: '/partner/clinician/login' },
                { id: 'pharmacy', label: 'Pharmacy', href: '/partner/pharmacy/login' },
                { id: 'mobility', label: 'Mobility & Hands', href: '/partner/mobility/login' },
                { id: 'owner', label: 'Owner / Admin', href: '/owner-console/login' },
              ] as const
            ).map((item) => {
              const active = item.id === portalId;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                    active
                      ? 'border-[#0D47A1] bg-[#0D47A1] text-white'
                      : 'border-brand-border bg-white text-brand-deep-blue hover:border-[#0D47A1]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#E8F3FF] p-3 text-center">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0D47A1] text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-xs font-bold text-[#0D47A1]">1. Zero Passwords</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#E6FAEE] p-3 text-center">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#10B981] text-white">
              <Fingerprint className="h-5 w-5" />
            </span>
            <span className="text-xs font-bold text-[#0F7A4D]">2. Face &amp; Touch</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#FFEBE8] p-3 text-center">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F5654A] text-white">
              <HeartPulse className="h-5 w-5" />
            </span>
            <span className="text-xs font-bold text-[#B8321B]">3. Instant Access</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Badge tone={firebaseConfigured ? 'green' : 'amber'}>
              {firebaseConfigured ? '1-Tap Auth Active' : 'Connect Firebase Keys'}
            </Badge>
            <Badge tone="cyan">No Passwords to Remember</Badge>
          </div>
          <Badge tone={portalId === 'owner' ? 'coral' : 'indigo'}>
            {portal.badgeLabel}
          </Badge>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-brand-deep-blue">{portal.title}</h1>
          <p className="mt-1 text-sm text-brand-body">{portal.subtitle}</p>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-brand border border-[#FFE082] bg-[#FFF5D6] p-4 text-xs text-[#9A5B00]"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-bold">
                  {errorCategory === 'cancelled'
                    ? 'Sign-In Cancelled'
                    : errorCategory === 'permission'
                      ? 'Access Denied'
                      : requiresReauth
                        ? 'Session Expired'
                        : 'Authentication Issue'}
                </p>
                <p className="mt-0.5">{errorMessage}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setModalDismissed(false)}
                className="font-bold text-brand-deep-blue underline hover:no-underline"
              >
                Show step-by-step fix
              </button>
              <button
                type="button"
                onClick={clearAuthError}
                className="font-semibold underline hover:no-underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        <ErrorGuidanceModal
          open={Boolean(errorSolution) && !modalDismissed}
          guide={errorSolution}
          onClose={() => setModalDismissed(true)}
          onRetry={firebaseConfigured ? () => void signInWithGoogle() : undefined}
          retryLabel="Try Google Sign-In Again"
        />

        <ErrorGuidanceModal
          open={setupHelpOpen}
          guide={{
            title: 'Connect Firebase Sign-In (Admin Setup)',
            whatHappened:
              'Google, Apple, Facebook, Phone OTP, and Email Link sign-in use your Firebase project keys.',
            whyItHappened:
              'Keys are kept outside Git for security in apps/web/.env.local.',
            steps: [
              'Copy apps/web/.env.local.example to apps/web/.env.local.',
              `Fill in: ${missingConfigKeys.join(', ')}.`,
              'Enable Google, Apple, Facebook, Phone, and Email Link in Firebase Console -> Authentication -> Sign-in method.',
            ],
            secondaryLink: { label: `Open ${portal.badgeLabel}`, href: portal.destinationPath },
          }}
          onClose={() => setSetupHelpOpen(false)}
        />

        {status === 'authenticated' && user ? (
          <div className="space-y-4">
            <div className="rounded-brand border border-brand-border bg-brand-card-tint p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-brand-deep-blue">
                  <UserCheck className="h-5 w-5 text-brand-green" />
                  <span className="text-sm font-bold">{user.fullName}</span>
                </div>
                <Badge tone={isNewUserSession ? 'cyan' : 'green'}>
                  {isNewUserSession ? 'New Account' : 'Signed In'}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-brand-body">{user.email}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="blue">{user.role}</Badge>
                <Badge tone="amber">{user.verificationStatus}</Badge>
                <Badge tone="cyan">{user.countryCode}</Badge>
              </div>
            </div>

            {!roleAllowedForPortal ? (
              <div
                role="alert"
                className="rounded-brand border border-[#FFE082] bg-[#FFF5D6] p-4 text-xs text-[#9A5B00]"
              >
                Role <strong>{user.role}</strong> cannot open{' '}
                <strong>{portal.title}</strong>. Switch account below.
              </div>
            ) : (
              <Link href={portal.destinationPath} className="inline-block">
                <Button variant="green" size="md">
                  Open {portal.badgeLabel}
                </Button>
              </Link>
            )}

            <div className="flex flex-wrap gap-3">
              <Button
                variant="cyan"
                size="md"
                disabled={busy}
                onClick={() => void switchGoogleAccount()}
              >
                <RefreshCw className="h-4 w-4" />
                <span>Switch Account</span>
              </Button>
              <Button
                variant="outline"
                size="md"
                disabled={busy}
                onClick={() => void refreshSession()}
              >
                <span>Refresh</span>
              </Button>
              <Button
                variant="outline"
                size="md"
                disabled={busy}
                onClick={() => void logout()}
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Fast 1-Tap Social Providers */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={busy || !firebaseConfigured}
                onClick={() => void signInWithGoogle()}
                className="flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#0D47A1] bg-[#0D47A1] px-4 py-3 text-xs font-bold text-white transition hover:opacity-95 disabled:opacity-55"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                disabled={busy || !firebaseConfigured}
                onClick={() => void signInWithApple()}
                className="flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#0F172A] bg-[#0F172A] px-4 py-3 text-xs font-bold text-white transition hover:opacity-95 disabled:opacity-55"
              >
                <Smartphone className="h-4 w-4" />
                <span>Continue with Apple (iOS)</span>
              </button>

              <button
                type="button"
                disabled={busy || !firebaseConfigured}
                onClick={() => void signInWithFacebook()}
                className="flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#1877F2] bg-[#1877F2] px-4 py-3 text-xs font-bold text-white transition hover:opacity-95 disabled:opacity-55"
              >
                <UserCheck className="h-4 w-4" />
                <span>Continue with Facebook</span>
              </button>

              <button
                type="button"
                disabled={busy || !firebaseConfigured}
                onClick={() => void signInWithMicrosoft()}
                className="flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#0284C7] bg-[#0284C7] px-4 py-3 text-xs font-bold text-white transition hover:opacity-95 disabled:opacity-55"
              >
                <Sparkles className="h-4 w-4" />
                <span>Continue with Microsoft</span>
              </button>
            </div>

            {/* Other Passwordless Options: Phone OTP, Email Magic Link, Passkey / Biometrics */}
            <div className="space-y-3 rounded-2xl border border-[#C9DDF7] bg-[#F8FBFF] p-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'phone_otp', label: 'Phone SMS OTP', icon: Smartphone },
                    { id: 'email_link', label: 'Email Magic Link', icon: MailCheck },
                    { id: 'biometric', label: 'Face / Fingerprint', icon: Fingerprint },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'border-[#0D47A1] bg-[#0D47A1] text-white'
                          : 'border-brand-border bg-white text-brand-deep-blue'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeTab === 'phone_otp' ? (
                <div className="space-y-2.5">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+971 50 123 4567 (Country code + mobile)"
                      className="flex-1 rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep-blue"
                    />
                    <Button
                      variant="cyan"
                      size="sm"
                      disabled={busy || !firebaseConfigured}
                      onClick={() =>
                        void sendPhoneOtp(phoneInput, 'finlay-recaptcha-container')
                      }
                    >
                      Send 1-Tap SMS Code
                    </Button>
                  </div>
                  {phoneOtpSentTo ? (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder={`Enter 6-digit SMS code sent to ${phoneOtpSentTo}`}
                        className="flex-1 rounded-xl border border-[#10B981] bg-white px-3 py-2 text-xs font-semibold"
                      />
                      <Button
                        variant="green"
                        size="sm"
                        disabled={busy}
                        onClick={() => void confirmPhoneOtp(otpCode)}
                      >
                        Confirm &amp; Sign In
                      </Button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {activeTab === 'email_link' ? (
                <div className="space-y-2">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="email"
                      value={magicEmail}
                      onChange={(e) => setMagicEmail(e.target.value)}
                      placeholder="you@example.com — we send a 1-click sign-in link (no password)"
                      className="flex-1 rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep-blue"
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busy || !firebaseConfigured}
                      onClick={() => void sendEmailMagicLink(magicEmail)}
                    >
                      Send Instant Link
                    </Button>
                  </div>
                  {emailLinkSentTo ? (
                    <p className="text-xs font-bold text-[#0F7A4D]">
                      Sign-in link sent to {emailLinkSentTo}. Tap the link in your inbox — no password needed!
                    </p>
                  ) : null}
                </div>
              ) : null}

              {activeTab === 'biometric' ? (
                <div className="space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-brand-deep-blue">
                        {biometricCap.label}
                      </p>
                      <p className="text-[11px] text-brand-muted">
                        Works with iOS Face ID, Android Fingerprint, Touch ID, and Windows Hello Passkeys.
                      </p>
                    </div>
                    <Button
                      variant={biometricCap.enabled ? 'green' : 'outline'}
                      size="sm"
                      onClick={() => {
                        if (biometricCap.enabled) {
                          saveWebBiometricPreference(false);
                          setBiometricCap((prev) => ({ ...prev, enabled: false }));
                          setPasskeyStatusMsg('Biometric quick unlock turned off.');
                          return;
                        }
                        void registerWebPasskey(portal.badgeLabel).then((res) => {
                          setPasskeyStatusMsg(res.message);
                          if (res.ok) {
                            setBiometricCap((prev) => ({ ...prev, enabled: true }));
                          }
                        });
                      }}
                    >
                      <Fingerprint className="h-4 w-4" />
                      <span>
                        {biometricCap.enabled
                          ? 'Quick Unlock Enabled'
                          : 'Enable Biometric Quick Unlock'}
                      </span>
                    </Button>
                  </div>
                  {passkeyStatusMsg ? (
                    <p className="text-[11px] font-semibold text-[#047857]">
                      {passkeyStatusMsg}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div id="finlay-recaptcha-container" />

            {!firebaseConfigured ? (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href={portal.destinationPath}>
                  <Button variant="green" size="md">
                    Open {portal.badgeLabel} (Demo Preview)
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setSetupHelpOpen(true)}
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>Setup Info (Admin)</span>
                </Button>
              </div>
            ) : null}
          </div>
        )}
      </Card>
    </div>
  );
}
