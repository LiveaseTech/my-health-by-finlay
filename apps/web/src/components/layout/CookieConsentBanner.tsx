'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'finlay_cookie_consent_v1';

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  function saveChoice(choice: 'essential' | 'accepted') {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-2xl rounded-2xl border border-brand-border bg-white p-4 shadow-brand-card"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-brand-body">
          We use essential storage to keep sign-in and preferences working. Optional analytics are
          off unless you choose to accept them.{' '}
          <Link href="/cookies" className="font-semibold text-brand-deep-blue underline">
            Cookie Policy
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => saveChoice('essential')}
            className="rounded-xl border border-brand-border bg-brand-canvas px-3 py-2 text-xs font-semibold text-brand-deep-blue hover:bg-brand-light-blue"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice('accepted')}
            className="rounded-xl bg-brand-deep-blue px-3 py-2 text-xs font-semibold text-white hover:bg-brand-deep-blue-dark"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
