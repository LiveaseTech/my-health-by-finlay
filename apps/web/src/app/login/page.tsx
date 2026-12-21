import { RoleLoginLayout } from '@/features/auth';
import { PatientIdentitySafetyBar } from '@/components/care/PatientIdentitySafetyBar';

export default function PatientLoginPage() {
  return (
    <div className="space-y-6">
      <RoleLoginLayout portalId="patient" />
      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6 lg:px-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-deep-blue">
          Patient Account Registration &amp; Emergency Contacts Setup
        </p>
        <PatientIdentitySafetyBar compactMode />
      </div>
    </div>
  );
}
