'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Globe,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { fetchApiJson } from '@/lib/api-client';

interface GovernanceRoleRow {
  role: string;
  group: string;
  title: string;
  responsibilities: string;
  dataAccessPolicy: string;
}

interface VerifiedSchemeRow {
  id: string;
  countryCode: string;
  schemeName: string;
  officialDomain: string;
  officialSourceUrl: string;
  reviewStatus: string;
}

interface GovernanceResponse {
  totalRoles: number;
  roles: GovernanceRoleRow[];
  retentionAndPrivacyPolicy: {
    automaticPrimarySave: boolean;
    companyOwnedEncryptedBackups: boolean;
    covertDataCopyingAllowed: boolean;
    note: string;
  };
}

interface SchemesResponse {
  count: number;
  schemes: VerifiedSchemeRow[];
}

interface BillingPlansResponse {
  activeAtLaunch: string;
  paymentsEnabled: boolean;
  tiersByUserType: {
    patientsAndFamilies: Array<{ code: string; price: string; includes: string }>;
    doctorsAndClinics: Array<{ code: string; price: string }>;
    pharmacyAndMobilityVendors: Array<{ code: string; price: string }>;
  };
}

const FALLBACK_ROLE_GROUPS = [
  {
    group: 'ADMIN_CONTROL',
    label: 'Platform Admin & Business Control (5 Roles)',
    roles:
      'SUPER_ADMIN (Full System Owner), OPS_ADMIN, COMPLIANCE_ADMIN, FINANCE_ADMIN, SUPPORT_ADMIN',
  },
  {
    group: 'DEVELOPER_INFRA',
    label: 'Developer & Infrastructure (4 Roles)',
    roles:
      'LEAD_ARCHITECT, BACKEND_ENGINEER, APP_ENGINEER, DEVOPS_SRE (Company-owned encrypted backups; zero hidden PHI copies)',
  },
  {
    group: 'HEALTHCARE_PARTNER',
    label: 'Healthcare & Service Partners (4 Roles)',
    roles: 'CLINICIAN, HOSPITAL_ADMIN, PHARMACY_VENDOR, MOBILITY_VENDOR',
  },
  {
    group: 'END_USER',
    label: 'End-Users / Citizens (2 Roles)',
    roles: 'PATIENT, FAMILY_CARER',
  },
];

export default function AdminControlPage() {
  const [governance, setGovernance] = useState<GovernanceResponse | null>(null);
  const [schemes, setSchemes] = useState<VerifiedSchemeRow[]>([]);
  const [billing, setBilling] = useState<BillingPlansResponse | null>(null);
  const [apiConnected, setApiConnected] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    async function loadAdminData() {
      const [govRes, schemeRes, billingRes] = await Promise.all([
        fetchApiJson<GovernanceResponse>('/governance/roles'),
        fetchApiJson<SchemesResponse>('/schemes'),
        fetchApiJson<BillingPlansResponse>('/billing/plans'),
      ]);
      if (!active) {
        return;
      }
      if (govRes) {
        setGovernance(govRes);
        setApiConnected(true);
      }
      if (schemeRes?.schemes) {
        setSchemes(schemeRes.schemes);
      }
      if (billingRes) {
        setBilling(billingRes);
      }
    }
    void loadAdminData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell pageTitle="Admin & Compliance Console">
      <div className="space-y-6">
        <Card surface="white" padding="lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">Super Admin Control</Badge>
                <Badge tone={apiConnected ? 'green' : 'amber'}>
                  {apiConnected ? 'Live API Connected' : 'API Offline Preview'}
                </Badge>
              </div>
              <h1 className="mt-3 text-2xl font-bold text-brand-deep-blue">
                Governance, 15-Role RBAC &amp; Scheme Compliance
              </h1>
              <p className="mt-1 text-sm text-brand-body">
                Central oversight of platform roles, automatic company-owned data
                retention, official Government Welfare Schemes, and monetization
                guardrails.
              </p>
            </div>
          </div>
        </Card>

        {/* Retention & Compliance Safeguards */}
        <Card surface="light-blue" padding="md">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep-blue" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-brand-deep-blue">
                Compliant Data Auto-Save, Encrypted Backups &amp; AuditLog Policy
              </h2>
              <p className="text-xs leading-relaxed text-brand-body">
                {governance?.retentionAndPrivacyPolicy.note ??
                  'All platform activity is automatically persisted in Finlay primary PostgreSQL storage and company-owned encrypted backups with transparent user privacy consent. Covert or undocumented copying is strictly disabled.'}
              </p>
            </div>
          </div>
        </Card>

        {/* 15-Role Matrix */}
        <Card surface="white" padding="md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Users className="h-5 w-5 text-brand-cyan" />
              <h2 className="text-base font-bold">
                Platform Role Matrix ({governance?.totalRoles ?? 15} Roles)
              </h2>
            </div>
            <Badge tone="cyan">Fail-Closed RolesGuard</Badge>
          </div>

          {governance?.roles ? (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {governance.roles.map((row) => (
                <div
                  key={row.role}
                  className="rounded-brand border border-brand-border bg-brand-card-tint p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-brand-deep-blue">
                      {row.title}
                    </span>
                    <Badge tone="blue">{row.role}</Badge>
                  </div>
                  <p className="mt-1.5 text-xs text-brand-body">
                    {row.responsibilities}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-brand-muted">
                    Access: {row.dataAccessPolicy}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {FALLBACK_ROLE_GROUPS.map((group) => (
                <div
                  key={group.group}
                  className="rounded-brand border border-brand-border bg-brand-card-tint p-4"
                >
                  <p className="text-xs font-bold text-brand-deep-blue">
                    {group.label}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-brand-body">
                    {group.roles}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Verified Government Welfare Schemes & Guardrail */}
        <Card surface="white" padding="md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Globe className="h-5 w-5 text-brand-green" />
              <h2 className="text-base font-bold">
                Government Health &amp; Welfare Schemes Guardrail
              </h2>
            </div>
            <Badge tone="green">
              {schemes.length > 0 ? `${schemes.length} Verified Live` : 'HTTPS .gov Required'}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-brand-body">
            Automated online discovery submits candidates to{' '}
            <code className="rounded bg-brand-light-blue px-1.5 py-0.5 font-semibold text-brand-deep-blue">
              PENDING_REVIEW
            </code>{' '}
            only after passing HTTPS accredited domain validation. Compliance Officer
            sign-off publishes verified schemes to citizens.
          </p>

          {schemes.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {schemes.map((scheme) => (
                <div
                  key={scheme.id}
                  className="flex items-start justify-between gap-3 rounded-brand border border-brand-border bg-white p-3.5"
                >
                  <div>
                    <p className="text-xs font-bold text-brand-deep-blue">
                      {scheme.schemeName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-brand-muted">
                      {scheme.countryCode} • {scheme.officialDomain}
                    </p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-green" />
                </div>
              ))}
            </div>
          ) : null}
        </Card>

        {/* Monetization & Billing Guardrail */}
        <Card surface="white" padding="md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <ShieldCheck className="h-5 w-5 text-brand-deep-blue" />
              <h2 className="text-base font-bold">
                Monetization Tiers &amp; Launch Flag Status
              </h2>
            </div>
            <Badge tone="amber">
              PAYMENTS_ENABLED={String(billing?.paymentsEnabled ?? false)}
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-brand border border-brand-border bg-brand-card-tint p-4">
              <p className="text-xs font-bold text-brand-deep-blue">
                Patients &amp; Families
              </p>
              <p className="mt-1.5 text-xs text-brand-body">
                Free Global Launch ($0/mo) active now. Future optional My Health
                Plus ($4.99-$7.99/mo) &amp; Family Care ($9.99-$14.99/mo).
              </p>
            </div>
            <div className="rounded-brand border border-brand-border bg-brand-card-tint p-4">
              <p className="text-xs font-bold text-brand-deep-blue">
                Doctors &amp; Clinics
              </p>
              <p className="mt-1.5 text-xs text-brand-body">
                Clinician Starter ($0 or $19/mo), Clinician Pro ($39-$59/mo),
                Clinic Growth ($99-$149/mo), Hospital Enterprise ($399-$999+/mo).
              </p>
            </div>
            <div className="rounded-brand border border-brand-border bg-brand-card-tint p-4">
              <p className="text-xs font-bold text-brand-deep-blue">
                Pharmacy &amp; Mobility Vendors
              </p>
              <p className="mt-1.5 text-xs text-brand-body">
                Vendor Basic ($0/mo + 8%-12% fulfillment fee) or Vendor Pro
                ($49-$99/mo + 3%-5% fee) on physical orders &amp; rides.
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-brand-muted">
            <ShieldAlert className="h-4 w-4 text-brand-amber" />
            <span>
              Protected admin actions (`audit/logs`, `schemes/:id/review`) fail
              closed until authenticated OIDC/JWT Admin sessions are enabled in
              PostgreSQL deployment.
            </span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
