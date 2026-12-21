'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, HelpCircle, RefreshCw, WifiOff } from 'lucide-react';
import { buildFirestoreErrorSolution } from '@/lib/error-solutions';
import { Button } from './Button';
import { Card } from './Card';
import { ErrorGuidanceModal } from './ErrorGuidanceModal';

interface QueryStateBannerProps {
  loading: boolean;
  error: { isOffline: boolean; isPermissionDenied: boolean; message: string } | null;
  isEmpty: boolean;
  emptyTitle: string;
  emptyDescription: string;
  onRetry: () => void;
}

export function QueryStateBanner({
  loading,
  error,
  isEmpty,
  emptyTitle,
  emptyDescription,
  onRetry,
}: QueryStateBannerProps) {
  const [modalDismissed, setModalDismissed] = useState<boolean>(false);

  useEffect(() => {
    setModalDismissed(false);
  }, [error?.message, error?.isOffline, error?.isPermissionDenied]);

  const errorGuide = useMemo(
    () => (error ? buildFirestoreErrorSolution(error) : null),
    [error],
  );

  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading records">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="h-20 animate-pulse rounded-brand-lg border border-brand-border bg-brand-light-blue/60"
          />
        ))}
      </div>
    );
  }

  if (error) {
    const title = error.isOffline
      ? 'No internet or database connection right now'
      : error.isPermissionDenied
        ? 'This account does not have permission to view these records'
        : 'We could not load your list right now';
    const nextStep = error.isOffline
      ? "Check your internet connection and click 'Try Again' on the right."
      : error.isPermissionDenied
        ? "Make sure you signed in with the right role account, then click 'Try Again'."
        : "Click 'Try Again'. If this keeps happening, check your Firebase settings.";

    return (
      <>
        <Card surface="light-blue" padding="md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs text-brand-body">
              {error.isOffline ? (
                <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-brand-amber" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brand-amber" />
              )}
              <div className="space-y-1">
                <p className="font-bold text-brand-deep-blue">{title}</p>
                <p>{error.message}</p>
                <p className="font-semibold text-brand-deep-blue">
                  Next step: {nextStep}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setModalDismissed(false)}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>How to Fix</span>
              </Button>
              <Button variant="primary" size="sm" onClick={onRetry}>
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Try Again</span>
              </Button>
            </div>
          </div>
        </Card>

        <ErrorGuidanceModal
          open={Boolean(errorGuide) && !modalDismissed}
          guide={errorGuide}
          onClose={() => setModalDismissed(true)}
          onRetry={onRetry}
        />
      </>
    );
  }

  if (isEmpty) {
    return (
      <Card surface="tint" padding="md">
        <p className="text-sm font-bold text-brand-deep-blue">{emptyTitle}</p>
        <p className="mt-1 text-xs text-brand-muted">{emptyDescription}</p>
      </Card>
    );
  }

  return null;
}
