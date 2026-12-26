import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/layout/LegalPageShell';

export const metadata: Metadata = {
  title: 'Terms of Service | My Health by Finlay',
  description: 'Terms governing use of the My Health by Finlay platform.',
};

export default function TermsPage() {
  return (
    <LegalPageShell
      title="Terms of Service"
      updatedAt="26 December 2026"
      summary="My Health by Finlay helps you organise and coordinate your health journey. It is not an emergency service and does not replace professional medical advice or diagnosis."
    >
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">1. Emergency Disclaimer</h2>
        <p>
          My Health by Finlay does not automatically detect unresponsiveness, guarantee message
          delivery, or dispatch ambulances. In an emergency, contact your local emergency services
          directly.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">2. No Autonomous Diagnosis</h2>
        <p>
          Symptom guides, suggested specialities, and AI-assisted document extraction are
          informational aids only and must not be treated as medical diagnoses or prescriptions.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">3. Account Responsibilities</h2>
        <p>
          Keep your credentials secure and use the platform only for lawful personal, caregiver, or
          authorised professional purposes in accordance with your assigned role.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">4. Business Details</h2>
        <p>
          Operator: My Health by Finlay (details finalised prior to commercial launch) · Support:{' '}
          <a className="font-semibold text-brand-deep-blue underline" href="mailto:support@myhealthbyfinlay.com">
            support@myhealthbyfinlay.com
          </a>
        </p>
      </section>
    </LegalPageShell>
  );
}
