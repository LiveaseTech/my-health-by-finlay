'use client';

import { useMemo, useState } from 'react';
import { Globe, Lock, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SelectField } from '@/components/ui/FormControls';
import { GLOBAL_COUNTRIES } from '@/lib/global-config';

export default function MorePage() {
  const [countryCode, setCountryCode] = useState<string>('GB');

  const selectedCountry = useMemo(
    () => GLOBAL_COUNTRIES.find((c) => c.code === countryCode) ?? GLOBAL_COUNTRIES[0],
    [countryCode],
  );

  return (
    <AppShell pageTitle="More & Global Settings">
      <div className="space-y-6">
        <Card surface="white" padding="lg">
          <Badge tone="blue">More</Badge>
          <h1 className="mt-3 text-2xl font-bold text-brand-deep-blue">
            Global Region &amp; Account Architecture
          </h1>
          <p className="mt-1.5 text-sm text-brand-body">
            Configure regional preferences and review how country-specific identity
            verification and free launch access are structured.
          </p>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card surface="white" padding="md">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Globe className="h-5 w-5 text-brand-cyan" />
              <h2 className="text-base font-bold">
                Country &amp; Identity Verification
              </h2>
            </div>

            <div className="mt-4 space-y-4">
              <SelectField
                id="more-country"
                label="Select Country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                options={GLOBAL_COUNTRIES.map((c) => ({
                  value: c.code,
                  label: `${c.name} (${c.code})`,
                }))}
              />

              <div className="rounded-brand bg-brand-light-blue p-4">
                <p className="text-xs font-bold text-brand-deep-blue">
                  Available Verification Methods for {selectedCountry.name}
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-brand-body">
                  {selectedCountry.verificationMethods.map((method) => (
                    <li key={method} className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-brand-green" />
                      <span>{method}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          <Card surface="white" padding="md">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Lock className="h-5 w-5 text-brand-green" />
              <h2 className="text-base font-bold">
                Launch Access &amp; Security Safeguards
              </h2>
            </div>

            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-brand-body">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" />
                <span>
                  <strong>Free Global Launch:</strong> All launch features are free.
                  Payment collection and subscription enforcement are disabled.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan" />
                <span>
                  <strong>No Fake Verification:</strong> Identity verification state
                  remains unverified until integrated with an accredited provider.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep-blue" />
                <span>
                  <strong>Auditable Access:</strong> Patient data access is separated
                  into the NestJS + Prisma backend with audit logging.
                </span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
