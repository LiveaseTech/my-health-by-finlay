'use client';

import { useEffect, useState } from 'react';
import { Ambulance, Pill, Stethoscope } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { fetchApiJson } from '@/lib/api-client';

interface PharmacyItem {
  id: string;
  name: string;
  category: string;
  packSize: string;
  requiresRx: boolean;
}

interface CareNetworkOverviewResponse {
  familyDoctorSupport: {
    assignmentSupported: boolean;
    emergencyAlertHookReady: boolean;
    simultaneousRefillDoctorAlert: boolean;
  };
  pharmacyAndRefillLoop: {
    supportsRxValidation: boolean;
    supportsSupplements: boolean;
    carerApprovalSupported: boolean;
    onlineOrderPaymentsEnabled: boolean;
  };
  mobilityAndHelpfulHands: {
    supportedTypes: string[];
    onlineRidePaymentsEnabled: boolean;
  };
}

type PartnerView = 'CLINICIAN' | 'PHARMACY_VENDOR' | 'MOBILITY_VENDOR';

export default function PartnerConsolesPage() {
  const [selectedPortal, setSelectedPortal] = useState<PartnerView>('CLINICIAN');
  const [overview, setOverview] = useState<CareNetworkOverviewResponse | null>(null);
  const [pharmacyItems, setPharmacyItems] = useState<PharmacyItem[]>([]);

  useEffect(() => {
    let active = true;
    async function loadPartnerData() {
      const [overviewRes, pharmacyRes] = await Promise.all([
        fetchApiJson<CareNetworkOverviewResponse>('/care-network/overview'),
        fetchApiJson<{ items: PharmacyItem[] }>('/care-network/pharmacy/items'),
      ]);
      if (!active) {
        return;
      }
      if (overviewRes) {
        setOverview(overviewRes);
      }
      if (pharmacyRes?.items) {
        setPharmacyItems(pharmacyRes.items);
      }
    }
    void loadPartnerData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell pageTitle="Partner Operations Consoles">
      <div className="space-y-6">
        <Card surface="white" padding="lg">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="cyan">Phase 4 Partner Portal</Badge>
            <Badge tone={overview ? 'green' : 'amber'}>
              {overview ? 'Connected to Care Network API' : 'Foundation Preview'}
            </Badge>
          </div>
          <h1 className="mt-3 text-2xl font-bold text-brand-deep-blue">
            Doctor, Pharmacy &amp; Mobility Partner Workspaces
          </h1>
          <p className="mt-1 text-sm text-brand-body">
            Dedicated role-based partner views for Family Doctors, Licensed
            Pharmacies, and Ambulance / Helpful-Hands Fleet Operators.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                { id: 'CLINICIAN', label: 'Family Doctor & Clinic' },
                { id: 'PHARMACY_VENDOR', label: 'Pharmacy & Refill Partner' },
                { id: 'MOBILITY_VENDOR', label: 'Mobility & Helpful Hands' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedPortal(tab.id)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  selectedPortal === tab.id
                    ? 'border-brand-deep-blue bg-brand-deep-blue text-white'
                    : 'border-brand-border bg-brand-card-tint text-brand-deep-blue hover:bg-brand-light-blue'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </Card>

        {selectedPortal === 'CLINICIAN' ? (
          <Card surface="white" padding="md">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Stethoscope className="h-5 w-5 text-brand-cyan" />
              <h2 className="text-base font-bold">
                Family Doctor &amp; Clinic Notifications Console
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-brand-body">
              Clinicians view consented patient appointments, receive simultaneous
              alerts whenever a patient or carer approves a medication refill, and
              respond to Family Doctor Emergency SOS alerts.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-brand bg-brand-light-blue p-3.5">
                <p className="text-xs font-bold text-brand-deep-blue">
                  Family Doctor Link
                </p>
                <p className="mt-1 text-xs text-brand-body">
                  {overview?.familyDoctorSupport.assignmentSupported
                    ? 'Active in API'
                    : 'Ready in schema'}
                </p>
              </div>
              <div className="rounded-brand bg-brand-light-blue p-3.5">
                <p className="text-xs font-bold text-brand-deep-blue">
                  Refill Doctor Alerts
                </p>
                <p className="mt-1 text-xs text-brand-body">
                  Simultaneous alert on patient/carer refill approval
                </p>
              </div>
              <div className="rounded-brand bg-brand-light-blue p-3.5">
                <p className="text-xs font-bold text-brand-deep-blue">
                  Emergency SOS Hook
                </p>
                <p className="mt-1 text-xs text-brand-body">
                  Links urgent alerts with mobility dispatch
                </p>
              </div>
            </div>
          </Card>
        ) : null}

        {selectedPortal === 'PHARMACY_VENDOR' ? (
          <Card surface="white" padding="md">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Pill className="h-5 w-5 text-brand-green" />
              <h2 className="text-base font-bold">
                Pharmacy &amp; Supplement Fulfillment Console
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-brand-body">
              Licensed pharmacies validate digital prescriptions, process patient or
              carer-approved refills, and fulfill online supplement deliveries.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              {(pharmacyItems.length > 0
                ? pharmacyItems
                : [
                    {
                      id: 'rx-1',
                      name: 'Prescription Refill Fulfillment',
                      category: 'Prescription Refill Item',
                      packSize: '30-Day Supply',
                      requiresRx: true,
                    },
                    {
                      id: 'otc-1',
                      name: 'OTC Wellness Supplements',
                      category: 'OTC Supplement',
                      packSize: 'Catalog Ready',
                      requiresRx: false,
                    },
                  ]
              ).map((item) => (
                <div
                  key={item.id}
                  className="rounded-brand border border-brand-border bg-brand-card-tint p-3.5"
                >
                  <Badge tone={item.requiresRx ? 'amber' : 'green'}>
                    {item.requiresRx ? 'Rx Required' : 'OTC Supplement'}
                  </Badge>
                  <p className="mt-2 text-xs font-bold text-brand-deep-blue">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-brand-muted">
                    {item.packSize}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        ) : null}

        {selectedPortal === 'MOBILITY_VENDOR' ? (
          <Card surface="white" padding="md">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Ambulance className="h-5 w-5 text-brand-amber" />
              <h2 className="text-base font-bold">
                Mobility, Ambulance &amp; Helpful-Hands Dispatch Console
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-brand-body">
              Fleet partners manage Ambulances (`AMBULANCE`), Wheelchair/Medical Cars
              (`WHEELCHAIR_CAR`), and Care Escorts (`HELPFUL_HANDS`) with Family
              Doctor notification hooks.
            </p>
          </Card>
        ) : null}
      </div>
    </AppShell>
  );
}
