'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#F6FAFA] p-6 font-sans text-[#1F2E32]">
        <div
          role="dialog"
          aria-modal="true"
          className="w-full max-w-lg space-y-4 rounded-2xl border border-[#C7E7E7] bg-white p-6 shadow-lg"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-[#8F6500]">
            Easy Fix Guide
          </p>
          <h1 className="text-xl font-bold text-[#049493]">
            Something interrupted My Health by Finlay
          </h1>
          <p className="text-sm">
            {error.message || 'An unexpected app error stopped this screen.'}
          </p>
          <div className="rounded-xl border border-[#C7E7E7] bg-[#E7F6F6] p-4 text-xs">
            <p className="font-bold text-[#049493]">What to do next:</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>Click &quot;Try Again&quot; below to reload safely.</li>
              <li>If that does not work, click &quot;Go to Home Page&quot;.</li>
              <li>If you are an administrator, check apps/web/.env.local.</li>
            </ol>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-full bg-[#049493] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.assign('/');
              }}
              className="rounded-full border border-[#C7E7E7] px-5 py-2.5 text-sm font-semibold text-[#049493]"
            >
              Go to Home Page
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
