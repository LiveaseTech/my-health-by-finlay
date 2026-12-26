import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/layout/LegalPageShell';

export const metadata: Metadata = {
  title: 'Cookie Policy | My Health by Finlay',
  description: 'How essential cookies and browser storage are used on My Health by Finlay.',
};

export default function CookiesPage() {
  return (
    <LegalPageShell
      title="Cookie Policy"
      updatedAt="26 December 2026"
      summary="We use only essential cookies/storage by default to keep your session, language, and consent preference working."
    >
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">1. Essential Storage</h2>
        <p>
          Used for authentication session integrity, language/locale preference, and remembering
          your cookie consent selection (<code>finlay_cookie_consent_v1</code>).
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">2. Optional Analytics</h2>
        <p>
          Non-essential analytics and marketing cookies are disabled by default and will only run
          with your explicit opt-in consent.
        </p>
      </section>
    </LegalPageShell>
  );
}
