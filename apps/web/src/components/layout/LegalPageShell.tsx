import Link from 'next/link';
import type { ReactNode } from 'react';

interface LegalPageShellProps {
  title: string;
  updatedAt: string;
  summary: string;
  children: ReactNode;
}

export function LegalPageShell({
  title,
  updatedAt,
  summary,
  children,
}: LegalPageShellProps) {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <nav aria-label="Legal navigation" className="mb-6 flex flex-wrap gap-2 text-xs font-semibold">
        <Link href="/" className="rounded-full border border-brand-border bg-white px-3 py-1.5 text-brand-deep-blue hover:bg-brand-light-blue">
          ← Home
        </Link>
        <Link href="/privacy" className="rounded-full border border-brand-border bg-white px-3 py-1.5 text-brand-deep-blue hover:bg-brand-light-blue">
          Privacy
        </Link>
        <Link href="/terms" className="rounded-full border border-brand-border bg-white px-3 py-1.5 text-brand-deep-blue hover:bg-brand-light-blue">
          Terms
        </Link>
        <Link href="/cookies" className="rounded-full border border-brand-border bg-white px-3 py-1.5 text-brand-deep-blue hover:bg-brand-light-blue">
          Cookies
        </Link>
        <Link href="/refund-policy" className="rounded-full border border-brand-border bg-white px-3 py-1.5 text-brand-deep-blue hover:bg-brand-light-blue">
          Refunds
        </Link>
        <Link href="/data-deletion" className="rounded-full border border-brand-border bg-white px-3 py-1.5 text-brand-deep-blue hover:bg-brand-light-blue">
          Data Deletion
        </Link>
      </nav>

      <article className="rounded-2xl border border-brand-border bg-white p-6 shadow-brand-card md:p-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-muted">
          My Health by Finlay · Last updated: {updatedAt}
        </p>
        <h1 className="mb-3 text-2xl font-bold text-brand-deep-blue md:text-3xl">{title}</h1>
        <p className="mb-6 rounded-xl border border-brand-border bg-brand-canvas p-4 text-sm text-brand-body">
          {summary}
        </p>
        <div className="space-y-5 text-sm leading-relaxed text-brand-body">{children}</div>
      </article>
    </main>
  );
}
