import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/layout/LegalPageShell';

export const metadata: Metadata = {
  title: 'Privacy Policy | My Health by Finlay',
  description: 'How My Health by Finlay collects, protects, and lets you control your health data.',
};

export default function PrivacyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      updatedAt="26 December 2026"
      summary="Your health information belongs to you. We collect only what is needed to deliver the features you choose to use, and we never sell identifiable health data."
    >
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">1. Data Minimisation</h2>
        <p>
          We collect only the account, profile, and health-journey data required to provide the
          services you select. Optional details can be skipped or updated at any time.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">2. Provenance &amp; Consent</h2>
        <p>
          Patient-reported entries and AI-extracted upload details are clearly separated from
          clinician-verified records. We do not automatically send medical records or test reports
          to clinics, LiviChat, or WhatsApp without your explicit permission.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">3. Children &amp; Guardian Consent</h2>
        <p>
          Profiles for minors require verifiable parental or legal guardian consent before health
          data is stored or shared.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">4. Your Rights &amp; Contact</h2>
        <p>
          You may export, correct, restrict, or request deletion of your data at any time. Submit a
          request via our Data Deletion page or contact our privacy team at{' '}
          <a className="font-semibold text-brand-deep-blue underline" href="mailto:privacy@myhealthbyfinlay.com">
            privacy@myhealthbyfinlay.com
          </a>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}
