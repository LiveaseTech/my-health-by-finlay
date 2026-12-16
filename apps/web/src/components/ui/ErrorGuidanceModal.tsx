'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, X } from 'lucide-react';
import type { ErrorSolutionGuide } from '@/lib/error-solutions';
import { Button } from './Button';

interface ErrorGuidanceModalProps {
  open: boolean;
  guide: ErrorSolutionGuide | null;
  onClose: () => void;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorGuidanceModal({
  open,
  guide,
  onClose,
  onRetry,
  retryLabel = 'Try Again',
}: ErrorGuidanceModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || !guide) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep-blue/50 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="error-guidance-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-brand-lg border border-brand-border bg-white p-6 shadow-brand-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF6DB] text-[#8F6500]">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#8F6500]">
                Easy Fix Guide
              </p>
              <h2
                id="error-guidance-modal-title"
                className="text-lg font-bold text-brand-deep-blue"
              >
                {guide.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close help popup"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-border bg-white text-brand-deep-blue transition hover:bg-brand-light-blue"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-xs leading-relaxed text-brand-body">
          <div className="rounded-brand border border-brand-border bg-brand-card-tint p-3">
            <p className="font-bold text-brand-deep-blue">What happened</p>
            <p className="mt-0.5">{guide.whatHappened}</p>
          </div>

          <div className="rounded-brand border border-brand-border bg-white p-3">
            <p className="font-bold text-brand-deep-blue">Why this happened</p>
            <p className="mt-0.5">{guide.whyItHappened}</p>
          </div>

          <div className="rounded-brand border border-brand-border bg-brand-light-blue p-4">
            <p className="flex items-center gap-1.5 font-bold text-brand-deep-blue">
              <CheckCircle2 className="h-4 w-4 text-brand-green" />
              <span>What to do next (follow these steps)</span>
            </p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-brand-deep-blue">
              {guide.steps.map((step) => (
                <li key={step} className="font-medium">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {onRetry ? (
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                onClose();
                onRetry();
              }}
            >
              <RefreshCw className="h-4 w-4" />
              <span>{retryLabel}</span>
            </Button>
          ) : null}

          {guide.secondaryLink ? (
            <Link href={guide.secondaryLink.href} onClick={onClose}>
              <Button variant="cyan" size="md">
                {guide.secondaryLink.label}
              </Button>
            </Link>
          ) : null}

          <Button variant="outline" size="md" onClick={onClose}>
            Got it, Close
          </Button>
        </div>
      </div>
    </div>
  );
}
