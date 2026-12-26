import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/layout/LegalPageShell';

export const metadata: Metadata = {
  title: 'Refund Policy | My Health by Finlay',
  description: 'Free launch pricing and future refund policy terms for My Health by Finlay.',
};

export default function RefundPolicyPage() {
  return (
    <LegalPageShell
      title="Refund Policy"
      updatedAt="26 December 2026"
      summary="Payments are currently disabled. All core launch features are free ($0), with no hidden fees or automatic charges."
    >
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">1. Free Launch Status</h2>
        <p>
          No payment method is requested and no subscriptions are billed during the free launch
          period. Enabling paid plans in the future requires explicit owner approval and clear user
          consent — never retroactive charges.
        </p>
      </section>
      <section>
        <h2 className="mb-1 text-base font-bold text-brand-deep-blue">2. Future Paid Services</h2>
        <p>
          Before any paid service is activated, clear regional pricing, cancellation instructions,
          and refund timelines will be published here and shown transparently before checkout.
        </p>
      </section>
    </LegalPageShell>
  );
}
