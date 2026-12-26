import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/layout/LegalPageShell';

export const metadata: Metadata = {
  title: 'Data Deletion Request | My Health by Finlay',
  description: 'How to request deletion or export of your personal health data.',
};

export default function DataDeletionPage() {
  return (
    <LegalPageShell
      title="Data Deletion & Export"
      updatedAt="26 December 2026"
      summary="You may request export, correction, or deletion of your account and personal records at any time without penalty or fees."
    >
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">1. How to Request Deletion</h2>
        <p>
          Email{' '}
          <a className="font-semibold text-brand-deep-blue underline" href="mailto:privacy@myhealthbyfinlay.com?subject=Data%20Deletion%20Request">
            privacy@myhealthbyfinlay.com
          </a>{' '}
          from your registered account email with the subject <strong>Data Deletion Request</strong>.
          We will verify ownership before processing.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">2. Medical Retention &amp; Legal Holds</h2>
        <p>
          Where applicable healthcare laws or legal holds require keeping certain records (such as
          clinical encounter logs or immutable audit entries), those records will be restricted and
          anonymised where lawful rather than improperly destroyed.
        </p>
      </section>
    </LegalPageShell>
  );
}
