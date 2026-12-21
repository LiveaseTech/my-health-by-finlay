'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorGuidanceModal } from '@/components/ui/ErrorGuidanceModal';

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [modalOpen, setModalOpen] = useState<boolean>(true);

  return (
    <AppShell pageTitle="Something Went Wrong">
      <Card surface="white" padding="lg" className="space-y-4">
        <h1 className="text-xl font-bold text-brand-deep-blue">
          This page ran into a problem
        </h1>
        <p className="text-sm text-brand-body">
          Do not worry — your account and data are safe. Click &quot;See
          Step-by-Step Fix&quot; or &quot;Try Again&quot; below.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" size="md" onClick={reset}>
            Try Again
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => setModalOpen(true)}
          >
            See Step-by-Step Fix
          </Button>
        </div>
      </Card>

      <ErrorGuidanceModal
        open={modalOpen}
        guide={{
          title: 'We ran into an unexpected page error',
          whatHappened:
            error.message || 'This page stopped loading cleanly.',
          whyItHappened:
            'A temporary network hiccup, expired session, or missing setup setting can pause a page.',
          steps: [
            'Click "Try Again" below to reload this screen cleanly.',
            'If it repeats, check your internet connection or go back to Home.',
            'If you are setting up the app, check docs/firebase-setup.md.',
          ],
          secondaryLink: { label: 'Back to Home', href: '/' },
        }}
        onClose={() => setModalOpen(false)}
        onRetry={reset}
      />
    </AppShell>
  );
}
