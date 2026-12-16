'use client';

import { useMemo, useState } from 'react';
import { Globe, Lock, ShieldCheck } from 'lucide-react';
import { PatientIdentitySafetyBar } from '@/components/care/PatientIdentitySafetyBar';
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
    <AppShell pageTitle="Identity, Region & Settings">
      <div className="space-y-5">
        <Card surface="white" padding="md" className="border-t-4 border-t-[#0D47A1]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <Badge tone="blue">Region &amp; Safety</Badge>
              <h1 className="mt-1.5 text-xl font-bold text-brand-deep-blue">
                Patient Identity, Emergency Contacts &amp; Global Region
              </h1>
            </div>
            <Badge tone="green">$0 Free Global Launch</Badge>
          </div>
        </Card>

        {/* Registered Patient Identity + Emergency Contacts + Silent SOS Setup */}
        <PatientIdentitySafetyBar compactMode />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card surface="white" padding="md">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Globe className="h-5 w-5 text-brand-cyan" />
              <h2 className="text-base font-bold">
                Country &amp; ID Preview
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
                  Verification Methods ({selectedCountry.name})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedCountry.verificationMethods.map((method) => (
                    <Badge key={method} tone="green">
                      {method}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card surface="white" padding="md">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Lock className="h-5 w-5 text-brand-green" />
              <h2 className="text-base font-bold">
                Free Access &amp; Safety Guarantees
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5">
              {[
                {
                  title: 'Free Global Launch',
                  hint: 'Payments & subscriptions off at launch.',
                  color: 'text-[#10B981] bg-[#ECFDF5] border-[#A7F3D0]',
                },
                {
                  title: 'No Fake Verification',
                  hint: 'Official ID integration stays explicitly marked.',
                  color: 'text-[#00A8E8] bg-[#E8F8FE] border-[#A7E6FB]',
                },
                {
                  title: 'Immutable Audit Trail',
                  hint: 'Old medical & >7-day symptom records lock safely.',
                  color: 'text-[#0D47A1] bg-[#E8F3FF] border-[#C9DDF7]',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className={`flex items-center gap-3 rounded-xl border p-3 ${item.color}`}
                >
                  <ShieldCheck className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">{item.title}</p>
                    <p className="text-[11px] opacity-90">{item.hint}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
