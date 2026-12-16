'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  CheckCircle2,
  Fingerprint,
  HeartHandshake,
  HeartPulse,
  KeyRound,
  Pill,
  ScanFace,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  advancePrescriptionStatus,
  appendAuditEvent,
  dispatchFromEmergencySos,
  loadPrescriptions,
  type PrescriptionOrder,
} from '@/lib/cross-role-workflows';
import { loadDailyCheckIns, type DailyCheckInEntry } from '@/lib/daily-checkin';
import { fetchLocalSyncState, hydrateLocalStorageKey } from '@/lib/local-care-sync';
import {
  buildSilentEmergencyBroadcast,
  evaluateWellbeingCheckInStatus,
  generateSixDigitOtp,
  loadActivePatientId,
  loadEmergencyBroadcasts,
  loadRegisteredPatients,
  saveActivePatientId,
  saveEmergencyBroadcasts,
  type CaregiverConsentRecord,
  type EmergencyBroadcastEvent,
  type RegisteredPatientProfile,
} from '@/lib/patient-safety';

export function CaregiverHub() {
  const [patients, setPatients] = useState<RegisteredPatientProfile[]>([]);
  const [activeId, setActiveId] = useState<string>('pat-1');
  const [checkIns, setCheckIns] = useState<DailyCheckInEntry[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionOrder[]>([]);
  const [broadcasts, setBroadcasts] = useState<EmergencyBroadcastEvent[]>([]);
  const [consentByPatient, setConsentByPatient] = useState<
    Record<string, CaregiverConsentRecord>
  >({});
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    const loadedPatients = loadRegisteredPatients();
    setPatients(loadedPatients);
    setActiveId(loadActivePatientId(loadedPatients));
    setCheckIns(loadDailyCheckIns());
    setPrescriptions(loadPrescriptions());
    setBroadcasts(loadEmergencyBroadcasts());

    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.registeredPatients) && synced.registeredPatients.length > 0) {
        hydrateLocalStorageKey('finlay_registered_patients_v1', synced.registeredPatients);
        setPatients(synced.registeredPatients);
      }
      if (Array.isArray(synced.dailyCheckIns)) {
        setCheckIns(synced.dailyCheckIns);
      }
      if (Array.isArray(synced.prescriptions)) {
        hydrateLocalStorageKey('finlay_rx_orders_v1', synced.prescriptions);
        setPrescriptions(synced.prescriptions);
      }
      if (Array.isArray(synced.emergencyBroadcasts)) {
        setBroadcasts(synced.emergencyBroadcasts);
      }
    });
  }, []);

  const activePatient =
    patients.find((p) => p.id === activeId) ?? patients[0] ?? null;

  function handleSelectPatient(patient: RegisteredPatientProfile) {
    setActiveId(patient.id);
    saveActivePatientId(patient.id);
    setStatusBanner(`Active care locked to ${patient.fullName} (${patient.healthId}).`);
  }

  function handleConfirmConsent(
    patient: RegisteredPatientProfile,
    method: 'otp' | 'fingerprint' | 'face_id',
  ) {
    const record: CaregiverConsentRecord = {
      patientId: patient.id,
      method,
      verifiedAt: new Date().toLocaleTimeString(),
      otpCode: method === 'otp' ? generateSixDigitOtp() : undefined,
    };
    setConsentByPatient((prev) => ({ ...prev, [patient.id]: record }));
    setStatusBanner(
      `${patient.fullName} confirmed via ${
        method === 'face_id'
          ? 'Face ID'
          : method === 'fingerprint'
            ? 'Fingerprint'
            : `OTP (${record.otpCode})`
      }.`,
    );
    appendAuditEvent({
      actorRole: 'FAMILY_CARER',
      actorLabel: 'Family Caregiver',
      action: `CARER_CONSENT_${method.toUpperCase()}`,
      resourceType: 'users',
      detail: `Confirmed consent for ${patient.healthId}`,
    });
  }

  function handleSilentSos(patient: RegisteredPatientProfile) {
    const event = buildSilentEmergencyBroadcast(patient, 'unresponsive_unconscious');
    const nextBroadcasts = [event, ...broadcasts];
    setBroadcasts(nextBroadcasts);
    saveEmergencyBroadcasts(nextBroadcasts);
    dispatchFromEmergencySos(event);
    appendAuditEvent({
      actorRole: 'FAMILY_CARER',
      actorLabel: 'Family Caregiver',
      action: 'CAREGIVER_SILENT_SOS',
      resourceType: 'emergencyAlerts',
      detail: `Triggered Silent SOS for ${patient.fullName} (${patient.healthId})`,
    });
    setStatusBanner(
      `Silent SOS alert sent for ${patient.fullName} to Relatives, Doctor, and Mobility Dispatch.`,
    );
  }

  function handleApproveRefill(rx: PrescriptionOrder) {
    const next = advancePrescriptionStatus(
      prescriptions,
      rx.id,
      'ALLERGY_VERIFIED',
      'Family Caregiver Approved',
    );
    setPrescriptions(next);
    setStatusBanner(`Approved refill for ${rx.medicineName} — Pharmacy & Doctor notified.`);
  }

  const activeConsent = activePatient ? consentByPatient[activePatient.id] : undefined;

  return (
    <div className="space-y-5">
      <Card surface="white" padding="lg" className="border-t-4 border-t-[#6366F1]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#6366F1]">
              <HeartHandshake className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-brand-deep-blue">
                Multi-Patient Caregiver Hub
              </h1>
              <p className="text-xs text-brand-muted">
                Zero mix-ups: lock onto one family member, confirm consent, track 7-day logs, or send Silent SOS.
              </p>
            </div>
          </div>
          <Badge tone="indigo">{patients.length} Linked Patients</Badge>
        </div>

        {statusBanner ? (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#E6FAEE] px-3.5 py-2.5 text-xs font-bold text-[#047857]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusBanner}</span>
          </div>
        ) : null}
      </Card>

      {/* Multi-Patient Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {patients.map((patient) => {
          const isSelected = activePatient?.id === patient.id;
          const wellbeing = evaluateWellbeingCheckInStatus(checkIns, patient);
          const consent = consentByPatient[patient.id];
          return (
            <Card
              key={patient.id}
              surface={isSelected ? 'light-blue' : 'white'}
              padding="md"
              className={`space-y-3 border-2 transition ${
                isSelected ? 'border-[#0D47A1]' : 'border-brand-border'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D47A1] text-white font-bold text-sm">
                    {patient.fullName.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-brand-deep-blue">
                      {patient.fullName}
                    </p>
                    <p className="text-[11px] font-semibold text-brand-muted">
                      {patient.healthId} • {patient.age}y • {patient.bloodGroup}
                    </p>
                  </div>
                </div>
                <Badge
                  tone={
                    wellbeing.notifyRelativesFor7DayGap
                      ? 'coral'
                      : wellbeing.daysSinceLastRecord === 0
                        ? 'green'
                        : 'amber'
                  }
                >
                  {wellbeing.notifyRelativesFor7DayGap
                    ? `${wellbeing.daysSinceLastRecord}d Inactive Alert`
                    : wellbeing.daysSinceLastRecord === 0
                      ? 'Active Today'
                      : wellbeing.voluntaryPaused
                        ? 'Voluntary Pause'
                        : `${wellbeing.daysSinceLastRecord}d Gap`}
                </Badge>
              </div>

              <div className="rounded-xl bg-white/90 px-3 py-2 text-[11px] text-brand-body">
                Contacts: {patient.emergencyContacts.map((c) => `${c.name} (${c.relation})`).join(' • ')}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant={isSelected ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => handleSelectPatient(patient)}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>{isSelected ? 'Selected Patient' : 'Switch to Patient'}</span>
                </Button>
                <Button
                  variant="coral"
                  size="sm"
                  onClick={() => handleSilentSos(patient)}
                >
                  <Ambulance className="h-3.5 w-3.5" />
                  <span>Silent SOS</span>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-brand-border pt-2">
                <span className="text-[11px] font-bold text-brand-deep-blue">
                  Consent:
                </span>
                <button
                  type="button"
                  onClick={() => handleConfirmConsent(patient, 'face_id')}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#E6FAEE] px-2.5 py-1 text-[11px] font-bold text-[#047857]"
                >
                  <ScanFace className="h-3.5 w-3.5" />
                  <span>Face ID</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmConsent(patient, 'fingerprint')}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#E8F3FF] px-2.5 py-1 text-[11px] font-bold text-[#0D47A1]"
                >
                  <Fingerprint className="h-3.5 w-3.5" />
                  <span>Fingerprint</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmConsent(patient, 'otp')}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#FFF5D6] px-2.5 py-1 text-[11px] font-bold text-[#B45309]"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>OTP</span>
                </button>
                {consent ? (
                  <Badge tone="green">Confirmed ({consent.verifiedAt})</Badge>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Locked Active Patient Actions */}
      {activePatient ? (
        <Card surface="white" padding="md" className="space-y-4 border-l-4 border-l-[#10B981]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-brand-deep-blue">
                Care Actions for {activePatient.fullName} ({activePatient.healthId})
              </h2>
              <p className="text-xs text-brand-muted">
                {activeConsent
                  ? `Patient consent verified (${activeConsent.method}) — safe to log symptoms or approve medicine.`
                  : 'Tap Face ID, Fingerprint, or OTP above to verify patient consent, or trigger Silent SOS if unresponsive.'}
              </p>
            </div>
            <Link
              href="/daily-care"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#10B981] px-4 py-2 text-xs font-bold text-white"
            >
              <HeartPulse className="h-4 w-4" />
              <span>Log Today&apos;s Symptoms &amp; Foods</span>
            </Link>
          </div>

          {/* Pending Medicines / Refills */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-brand-deep-blue">
              Medicines &amp; Refill Approvals
            </p>
            {prescriptions.map((rx) => (
              <div
                key={rx.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-border bg-[#FAFCFF] p-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF5D6] text-[#D97706]">
                    <Pill className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-brand-deep-blue">
                      {rx.medicineName} ({rx.courseDays}d)
                    </p>
                    <p className="text-[11px] text-brand-muted">
                      {rx.doctorName} • Status: {rx.status}
                    </p>
                  </div>
                </div>
                {rx.allergyConflictWarning ? (
                  <Badge tone="coral">Allergy Alert</Badge>
                ) : rx.status === 'PRESCRIBED' ? (
                  <Button
                    variant="green"
                    size="sm"
                    onClick={() => handleApproveRefill(rx)}
                  >
                    Approve Refill Now
                  </Button>
                ) : (
                  <Badge tone="green">{rx.status}</Badge>
                )}
              </div>
            ))}
          </div>

          {broadcasts.length > 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#FFB8AC] bg-[#FFEBE8] p-3 text-xs font-bold text-[#B8321B]">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>
                Latest Silent SOS Alert: {broadcasts[0].patientName} ({broadcasts[0].triggeredAt}) — Relatives, Doctor &amp; Mobility notified.
              </span>
            </div>
          ) : null}
        </Card>
      ) : null}

      <div className="rounded-xl bg-[#EEF2FF] px-4 py-3 text-xs font-medium text-[#3730A3] flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>
          7-Day Safety Check: if a patient skips daily logs for 7 days without setting Voluntary Pause, all listed relatives automatically get a compassionate check-in notice.
        </span>
      </div>
    </div>
  );
}
