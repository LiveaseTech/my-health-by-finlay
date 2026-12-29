'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import {
  Activity,
  Building2,
  CheckCircle2,
  CreditCard,
  Database,
  FileSearch,
  Globe,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SaasRevenueAdminPanel } from '@/components/admin/SaasRevenueAdminPanel';
import { LiveWorkflowTracker } from '@/components/care/LiveWorkflowTracker';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SelectField, TextInput } from '@/components/ui/FormControls';
import { QueryStateBanner } from '@/components/ui/QueryStateBanner';
import { StepGuide } from '@/components/ui/StepGuide';
import { AuthGuard, useAuth } from '@/features/auth';
import {
  approveOrSuspendPartner,
  loadAuditEvents,
  loadMobilityDispatches,
  loadPartnerRegistry,
  type AuditTrailEvent,
  type MobilityDispatchOrder,
  type PartnerOnboardingApplication,
} from '@/lib/cross-role-workflows';
import { GLOBAL_COUNTRIES } from '@/lib/global-config';
import { fetchLocalSyncState, hydrateLocalStorageKey } from '@/lib/local-care-sync';
import {
  fetchGovernmentSchemesPage,
  reviewGovernmentScheme,
  submitGovernmentSchemeCandidate,
  type GovernmentSchemeDoc,
  type SchemeReviewStatus,
} from '@/lib/firebase/firestore-repositories';
import {
  mapFirestoreOperationError,
  type MappedFirestoreError,
} from '@/lib/firebase/query-guards';

const ROLE_GROUPS = [
  {
    group: 'ADMIN_CONTROL',
    label: 'Platform Admin & Business Control (5 Roles)',
    roles: 'SUPER_ADMIN, OPS_ADMIN, COMPLIANCE_ADMIN, FINANCE_ADMIN, SUPPORT_ADMIN',
  },
  {
    group: 'DEVELOPER_INFRA',
    label: 'Developer & Infrastructure (4 Roles)',
    roles: 'LEAD_ARCHITECT, BACKEND_ENGINEER, APP_ENGINEER, DEVOPS_SRE',
  },
  {
    group: 'HEALTHCARE_PARTNER',
    label: 'Healthcare & Service Partners (7 Roles)',
    roles: 'CLINICIAN, CLINICAL_ASSISTANT, HOSPITAL_ADMIN, PHARMACY_VENDOR, MOBILITY_VENDOR, WELLNESS_PROVIDER, INDEPENDENT_PRACTITIONER',
  },
  {
    group: 'END_USER',
    label: 'End-Users / Citizens (2 Roles)',
    roles: 'PATIENT, FAMILY_CARER',
  },
];

function AdminConsoleContent() {
  const { user } = useAuth();
  const [ownerTab, setOwnerTab] = useState<'revenue' | 'partners' | 'schemes' | 'sos' | 'audit'>('revenue');
  const [partners, setPartners] = useState<PartnerOnboardingApplication[]>([]);
  const [dispatches, setDispatches] = useState<MobilityDispatchOrder[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditTrailEvent[]>([]);
  const [countryCode, setCountryCode] = useState<string>('GB');
  const [statusFilter, setStatusFilter] =
    useState<SchemeReviewStatus>('PENDING_REVIEW');
  const [schemes, setSchemes] = useState<GovernmentSchemeDoc[]>([]);
  const [cursor, setCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<MappedFirestoreError | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const [schemeName, setSchemeName] = useState<string>('');
  const [officialSourceUrl, setOfficialSourceUrl] = useState<string>('https://www.nhs.uk/');
  const [benefitsSummary, setBenefitsSummary] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const loadPage = useCallback(
    async (append: boolean) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const result = await fetchGovernmentSchemesPage({
          countryCode,
          reviewStatus: statusFilter,
          cursor: append ? cursor : null,
          pageSize: 20,
        });
        setSchemes((prev) => (append ? [...prev, ...result.items] : result.items));
        setCursor(result.nextCursor);
        setHasMore(result.hasMore);
      } catch (err: unknown) {
        setError(mapFirestoreOperationError(err));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [countryCode, cursor, statusFilter],
  );

  useEffect(() => {
    void loadPage(false);
    setPartners(loadPartnerRegistry());
    setDispatches(loadMobilityDispatches());
    setAuditEvents(loadAuditEvents());
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.partnerRegistry)) {
        hydrateLocalStorageKey('finlay_partner_registry_v1', synced.partnerRegistry);
        setPartners(synced.partnerRegistry);
      }
      if (Array.isArray(synced.mobilityDispatches)) {
        setDispatches(synced.mobilityDispatches);
      }
      if (Array.isArray(synced.auditEvents)) {
        setAuditEvents(synced.auditEvents);
      }
    });
    // Reset pagination cleanly when country or status filter changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryCode, statusFilter]);

  async function handleSubmitCandidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !schemeName.trim() || !benefitsSummary.trim()) {
      return;
    }
    setSubmitting(true);
    setActionMessage(null);
    setError(null);
    try {
      await submitGovernmentSchemeCandidate({
        actorUid: user.uid,
        countryCode,
        schemeName,
        regionLabel: `${countryCode} Official Review Queue`,
        eligibilitySummary: 'Verified against official government portal requirements.',
        benefitsSummary,
        enrollmentWindow: 'Active government enrollment',
        officialSourceUrl,
      });
      setSchemeName('');
      setBenefitsSummary('');
      setStatusFilter('PENDING_REVIEW');
      setActionMessage('Submitted to Cloud Firestore PENDING_REVIEW queue with AuditLog.');
      await loadPage(false);
    } catch (err: unknown) {
      setError(mapFirestoreOperationError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReviewDecision(
    schemeId: string,
    decision: 'VERIFIED_OFFICIAL' | 'REJECTED',
  ) {
    if (!user) {
      return;
    }
    setError(null);
    setActionMessage(null);
    try {
      await reviewGovernmentScheme({
        actorUid: user.uid,
        schemeId,
        decision,
      });
      setActionMessage(`Updated scheme ${schemeId} to ${decision} and recorded AuditLog.`);
      await loadPage(false);
    } catch (err: unknown) {
      setError(mapFirestoreOperationError(err));
    }
  }

  return (
    <div className="space-y-6">
      <Card surface="white" padding="lg">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="blue">Platform Admin Control</Badge>
          <Badge tone="green">18-Role RBAC · Complete System Control</Badge>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-brand-deep-blue">
          Platform Admin — SaaS Revenue, Plans, Governance &amp; Audit Logs
        </h1>
        <p className="mt-1 text-sm text-brand-body">
          Isolated Platform Admin command center (dedicated login: <code>/platform-admin/login</code>) to manage SaaS subscription plans, payments, vouchers, discounts, partner verification, welfare schemes, and immutable audit logs.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: 'revenue', label: 'Revenue, Plans & Vouchers', icon: CreditCard },
            { id: 'partners', label: `Partners & Roles (${partners.length})`, icon: Building2 },
            { id: 'schemes', label: 'Gov Schemes Queue', icon: Globe },
            { id: 'sos', label: `Escalations & SLA (${dispatches.filter((d) => d.priority === 'EMERGENCY_SOS').length})`, icon: Activity },
            { id: 'audit', label: `Audit Logs (${auditEvents.length})`, icon: FileSearch },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = ownerTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOwnerTab(tab.id as typeof ownerTab)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-[#0D47A1] bg-[#0D47A1] text-white'
                    : 'border-brand-border bg-brand-card-tint text-brand-deep-blue hover:bg-brand-light-blue'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <StepGuide
        heading="Platform Admin Guide (3 easy steps)"
        currentStep={actionMessage ? 3 : schemes.length > 0 ? 2 : 1}
        steps={[
          {
            title: 'Pick Country & Queue',
            helperText:
              'Choose a country and select Pending Review, Verified, or Rejected.',
          },
          {
            title: 'Check Official Link',
            helperText:
              'Confirm the domain is an official HTTPS government site.',
          },
          {
            title: 'Verify or Add Scheme',
            helperText:
              'Click Verify/Reject on an item or add a new candidate below.',
          },
        ]}
        nextActionTip={
          actionMessage
            ? 'Your last update was saved. Pick another item above or submit a new official candidate below.'
            : schemes.length > 0
              ? 'Check the HTTPS domain badge on a scheme card and click Verify or Reject.'
              : 'Pick a country and queue filter below, or add a new official scheme candidate.'
        }
      />

      <Card surface="light-blue" padding="md">
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep-blue" />
          <div>
            <h2 className="text-sm font-bold text-brand-deep-blue">
              Compliant Retention &amp; Firestore Security Rules
            </h2>
            <p className="mt-0.5 text-xs text-brand-body">
              All records save to Cloud Firestore with tenant-isolated rules, append-only{' '}
              <code>auditLogs</code>, and transparent user privacy consent.
            </p>
          </div>
        </div>
      </Card>

      {ownerTab === 'revenue' ? <SaasRevenueAdminPanel /> : null}

      {ownerTab === 'partners' ? (
        <Card surface="white" padding="md" className="space-y-4 border-t-4 border-t-[#6366F1]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-brand-deep-blue">
              <Building2 className="h-5 w-5 text-[#6366F1]" />
              <h2 className="text-base font-bold">Partner Workspace &amp; Role Approval Queue</h2>
            </div>
            <Badge tone="indigo">Strict Tenant Isolation</Badge>
          </div>

          <div className="space-y-3">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-border bg-[#F8FBFF] p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-brand-deep-blue">
                      {partner.organizationName}
                    </span>
                    <Badge
                      tone={
                        partner.status === 'APPROVED'
                          ? 'green'
                          : partner.status === 'SUSPENDED'
                            ? 'coral'
                            : 'amber'
                      }
                    >
                      {partner.status}
                    </Badge>
                    <Badge tone="cyan">{partner.requestedRole}</Badge>
                  </div>
                  <p className="text-xs text-brand-body">
                    Workspace: <code>{partner.workspaceId}</code> • License: {partner.licenseNumber} • Region: {partner.countryCode} • {partner.contactEmail}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {partner.status !== 'APPROVED' ? (
                    <Button
                      variant="green"
                      size="sm"
                      onClick={() => {
                        const updated = approveOrSuspendPartner(partners, partner.id, 'APPROVED');
                        setPartners(updated);
                        setAuditEvents(loadAuditEvents());
                        setActionMessage(`Approved ${partner.organizationName} (${partner.workspaceId}).`);
                      }}
                    >
                      Approve Workspace
                    </Button>
                  ) : null}
                  {partner.status !== 'SUSPENDED' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const updated = approveOrSuspendPartner(partners, partner.id, 'SUSPENDED');
                        setPartners(updated);
                        setAuditEvents(loadAuditEvents());
                        setActionMessage(`Suspended ${partner.organizationName}.`);
                      }}
                    >
                      Suspend
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {ownerTab === 'sos' ? (
        <div className="space-y-5">
          <LiveWorkflowTracker
            heading="Platform-Wide Connected Requests & Auto-Escalation Monitor"
            viewerRole="OPS_ADMIN"
            viewerLabel="Platform Admin / Ops"
            adminOversightMode
          />
          <Card surface="white" padding="md" className="space-y-4 border-t-4 border-t-[#DC2626]">
            <div className="flex items-center gap-2 text-[#B8321B]">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="text-base font-bold">Escalations &amp; Wellbeing SLA Monitor</h2>
            </div>
          {dispatches.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-[#FFFDFC] p-3.5"
            >
              <div>
                <p className="text-sm font-bold text-brand-deep-blue">
                  {d.patientName} ({d.patientId}) — {d.serviceType}
                </p>
                <p className="text-xs text-brand-muted">
                  {d.pickupSummary} → {d.destinationSummary} • Contacts: {d.emergencyContacts}
                </p>
              </div>
              <Badge tone={d.priority === 'EMERGENCY_SOS' ? 'coral' : 'blue'}>{d.status}</Badge>
            </div>
          ))}
        </Card>
        </div>
      ) : null}

      {ownerTab === 'audit' ? (
        <Card surface="white" padding="md" className="space-y-3 border-t-4 border-t-[#0D47A1]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-brand-deep-blue">
              Immutable Cross-Role Audit Trail
            </h2>
            <Badge tone="blue">Append-Only</Badge>
          </div>
          {auditEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-border bg-[#F8FBFF] px-3.5 py-2.5 text-xs"
            >
              <div>
                <span className="font-bold text-brand-deep-blue">{ev.action}</span>{' '}
                <span className="text-brand-muted">
                  by {ev.actorLabel} ({ev.actorRole}) — {ev.detail}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-brand-muted">
                {ev.resourceType}
              </span>
            </div>
          ))}
        </Card>
      ) : null}

      {ownerTab === 'schemes' ? (
      <Card surface="white" padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-brand-deep-blue">
            <Globe className="h-5 w-5 text-brand-green" />
            <h2 className="text-base font-bold">
              Government Schemes Compliance Queue
            </h2>
          </div>
          <Badge tone="cyan">HTTPS .gov Guardrail</Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField
            id="admin-scheme-country"
            label="Country Filter"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            options={GLOBAL_COUNTRIES.map((c) => ({
              value: c.code,
              label: `${c.name} (${c.code})`,
            }))}
          />
          <SelectField
            id="admin-scheme-status"
            label="Review Queue Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as SchemeReviewStatus)}
            options={[
              { value: 'PENDING_REVIEW', label: 'Pending Review' },
              { value: 'VERIFIED_OFFICIAL', label: 'Verified Official' },
              { value: 'REJECTED', label: 'Rejected' },
            ]}
          />
        </div>

        {actionMessage ? (
          <p className="rounded-brand bg-brand-light-blue px-3 py-2 text-xs font-semibold text-brand-deep-blue">
            {actionMessage}
          </p>
        ) : null}

        <QueryStateBanner
          loading={loading}
          error={error}
          isEmpty={schemes.length === 0}
          emptyTitle="No schemes found in this filter"
          emptyDescription="Submit an accredited official HTTPS government scheme candidate below."
          onRetry={() => void loadPage(false)}
        />

        {schemes.length > 0 ? (
          <div className="space-y-3">
            {schemes.map((scheme) => (
              <div
                key={scheme.id}
                className="flex flex-col justify-between gap-3 rounded-brand border border-brand-border bg-white p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="green">{scheme.reviewStatus}</Badge>
                    <Badge tone="blue">{scheme.officialDomain}</Badge>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-brand-deep-blue">
                    {scheme.schemeName}
                  </p>
                  <p className="mt-0.5 text-xs text-brand-body">
                    {scheme.benefitsSummary}
                  </p>
                </div>
                {scheme.reviewStatus === 'PENDING_REVIEW' ? (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="green"
                      size="sm"
                      onClick={() =>
                        void handleReviewDecision(scheme.id, 'VERIFIED_OFFICIAL')
                      }
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Verify</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleReviewDecision(scheme.id, 'REJECTED')}
                    >
                      <span>Reject</span>
                    </Button>
                  </div>
                ) : null}
              </div>
            ))}

            {hasMore ? (
              <Button
                variant="outline"
                size="sm"
                disabled={loadingMore}
                onClick={() => void loadPage(true)}
              >
                {loadingMore ? 'Loading more...' : 'Load More Schemes'}
              </Button>
            ) : null}
          </div>
        ) : null}

        <form
          onSubmit={(e) => void handleSubmitCandidate(e)}
          className="space-y-3 border-t border-brand-border pt-4"
        >
          <p className="text-xs font-bold text-brand-deep-blue">
            Queue Official Government Scheme Candidate ({countryCode})
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextInput
              id="scheme-name-input"
              label="Scheme Name"
              value={schemeName}
              onChange={(e) => setSchemeName(e.target.value)}
              placeholder="e.g., NHS Healthy Start"
              required
            />
            <TextInput
              id="scheme-url-input"
              label="Official HTTPS Government URL"
              value={officialSourceUrl}
              onChange={(e) => setOfficialSourceUrl(e.target.value)}
              placeholder="https://www.nhs.uk/"
              required
            />
          </div>
          <TextInput
            id="scheme-benefits-input"
            label="Benefits Summary"
            value={benefitsSummary}
            onChange={(e) => setBenefitsSummary(e.target.value)}
            placeholder="Maternity nutrition vouchers and preventive care subsidies"
            required
          />
          <Button variant="primary" size="sm" type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Official Candidate'}
          </Button>
        </form>
      </Card>
      ) : null}

      <Card surface="white" padding="md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-brand-deep-blue">
            <Users className="h-5 w-5 text-brand-cyan" />
            <h2 className="text-base font-bold">17-Role RBAC Governance Matrix</h2>
          </div>
          <ShieldCheck className="h-5 w-5 text-brand-green" />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {ROLE_GROUPS.map((group) => (
            <div
              key={group.group}
              className="rounded-brand border border-brand-border bg-brand-card-tint p-3.5"
            >
              <p className="text-xs font-bold text-brand-deep-blue">{group.label}</p>
              <p className="mt-1 text-xs text-brand-body">{group.roles}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function AdminControlPage() {
  return (
    <AppShell pageTitle="Admin & Compliance Console">
      <AuthGuard
        allowedRoles={[
          'SUPER_ADMIN',
          'OPS_ADMIN',
          'COMPLIANCE_ADMIN',
          'FINANCE_ADMIN',
          'SUPPORT_ADMIN',
        ]}
        sectionLabel="Platform Admin Console"
        loginHref="/platform-admin/login"
      >
        <AdminConsoleContent />
      </AuthGuard>
    </AppShell>
  );
}
