'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Ambulance,
  CheckCircle2,
  Fingerprint,
  Heart,
  KeyRound,
  PauseCircle,
  PhoneCall,
  PlayCircle,
  Plus,
  ScanFace,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { DailyCheckInEntry, ResponderRole } from '@/lib/daily-checkin';
import {
  fetchLocalSyncState,
  hydrateLocalStorageKey,
} from '@/lib/local-care-sync';
import {
  appendAuditEvent,
  dispatchFromEmergencySos,
} from '@/lib/cross-role-workflows';
import {
  addEmergencyContactToPatient,
  buildSilentEmergencyBroadcast,
  evaluateWellbeingCheckInStatus,
  generateSixDigitOtp,
  loadActivePatientId,
  loadEmergencyBroadcasts,
  loadRegisteredPatients,
  registerNewPatient,
  removeEmergencyContactFromPatient,
  saveActivePatientId,
  saveEmergencyBroadcasts,
  saveRegisteredPatients,
  type CaregiverConsentRecord,
  type ContactRelation,
  type EmergencyBroadcastEvent,
  type RegisteredPatientProfile,
} from '@/lib/patient-safety';

interface PatientIdentitySafetyBarProps {
  responder?: ResponderRole;
  entries?: DailyCheckInEntry[];
  activePatient?: RegisteredPatientProfile;
  onSelectPatient?: (patient: RegisteredPatientProfile) => void;
  caregiverConsent?: CaregiverConsentRecord | null;
  onVerifyCaregiverConsent?: (consent: CaregiverConsentRecord) => void;
  onQuickWellbeingPing?: (status: 'okay' | 'need_help') => void;
  compactMode?: boolean;
}

const RELATION_OPTIONS: ContactRelation[] = [
  'Spouse',
  'Parent',
  'Sibling',
  'Child',
  'Relative',
  'Doctor',
  'Mobility',
];

export function PatientIdentitySafetyBar({
  responder = 'patient',
  entries = [],
  activePatient: controlledPatient,
  onSelectPatient,
  caregiverConsent,
  onVerifyCaregiverConsent,
  onQuickWellbeingPing,
  compactMode = false,
}: PatientIdentitySafetyBarProps) {
  const [patients, setPatients] = useState<RegisteredPatientProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string>('pat-1');
  const [showSwitcher, setShowSwitcher] = useState<boolean>(false);
  const [showRegisterModal, setShowRegisterModal] = useState<boolean>(false);
  const [showContactsEditor, setShowContactsEditor] = useState<boolean>(false);
  const [addEcName, setAddEcName] = useState<string>('');
  const [addEcRelation, setAddEcRelation] = useState<ContactRelation>('Spouse');
  const [addEcPhone, setAddEcPhone] = useState<string>('');
  const [ecEditError, setEcEditError] = useState<string>('');

  // Registration form (empty defaults so no sample number confuses users)
  const [newName, setNewName] = useState<string>('');
  const [newAge, setNewAge] = useState<string>('');
  const [newGender, setNewGender] = useState<'male' | 'female'>('male');
  const [newBloodGroup, setNewBloodGroup] = useState<string>('');
  const [contactRows, setContactRows] = useState<
    Array<{ name: string; relation: ContactRelation; phone: string }>
  >([{ name: '', relation: 'Parent', phone: '' }]);
  const [regError, setRegError] = useState<string>('');
  const [regSavedMsg, setRegSavedMsg] = useState<string>('');

  // Caregiver OTP verification state
  const [issuedOtp, setIssuedOtp] = useState<string>('');
  const [otpInput, setOtpInput] = useState<string>('');
  const [otpError, setOtpError] = useState<string>('');

  // Silent Emergency broadcasts
  const [broadcasts, setBroadcasts] = useState<EmergencyBroadcastEvent[]>([]);
  const [wellbeingAckStatus, setWellbeingAckStatus] = useState<
    'okay' | 'need_help' | null
  >(null);

  useEffect(() => {
    const loaded = loadRegisteredPatients();
    setPatients(loaded);
    const activeId = loadActivePatientId(loaded);
    setSelectedId(activeId);
    setBroadcasts(loadEmergencyBroadcasts());
    if (onSelectPatient) {
      const found = loaded.find((p) => p.id === activeId) ?? loaded[0];
      if (found) {
        onSelectPatient(found);
      }
    }
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.registeredPatients) && synced.registeredPatients.length > 0) {
        hydrateLocalStorageKey('finlay_registered_patients_v1', synced.registeredPatients);
        setPatients(synced.registeredPatients);
      }
      if (Array.isArray(synced.emergencyBroadcasts)) {
        hydrateLocalStorageKey('finlay_emergency_broadcasts_v1', synced.emergencyBroadcasts);
        setBroadcasts(synced.emergencyBroadcasts);
      }
    });
  }, [onSelectPatient]);

  const activePatient =
    controlledPatient ??
    patients.find((p) => p.id === selectedId) ??
    patients[0] ??
    null;

  const wellbeing = useMemo(() => {
    if (!activePatient) {
      return null;
    }
    return evaluateWellbeingCheckInStatus(entries, activePatient);
  }, [entries, activePatient]);

  function switchToPatient(patient: RegisteredPatientProfile) {
    setSelectedId(patient.id);
    saveActivePatientId(patient.id);
    setShowSwitcher(false);
    setIssuedOtp('');
    setOtpInput('');
    setOtpError('');
    onSelectPatient?.(patient);
  }

  function handleRegisterSubmit() {
    setRegError('');
    setRegSavedMsg('');
    try {
      const { profile, list } = registerNewPatient(patients, {
        fullName: newName,
        age: Number(newAge),
        gender: newGender,
        bloodGroup: newBloodGroup,
        emergencyContacts: contactRows,
      });
      setPatients(list);
      saveRegisteredPatients(list);
      switchToPatient(profile);
      setRegSavedMsg(
        `Registered ${profile.fullName} (${profile.healthId}) with ${profile.emergencyContacts.length} emergency contact(s).`,
      );
      setNewName('');
      setContactRows([{ name: '', relation: 'Parent', phone: '' }]);
      setShowRegisterModal(false);
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Check patient fields.');
    }
  }

  function handleSendOtp() {
    const code = generateSixDigitOtp();
    setIssuedOtp(code);
    setOtpInput(code);
    setOtpError('');
  }

  function handleConfirmOtp() {
    if (!activePatient) {
      return;
    }
    if (!otpInput.trim() || otpInput.trim() !== issuedOtp) {
      setOtpError('Enter the 6-digit OTP confirmed with the patient.');
      return;
    }
    setOtpError('');
    onVerifyCaregiverConsent?.({
      patientId: activePatient.id,
      method: 'otp',
      verifiedAt: new Date().toLocaleTimeString(),
      otpCode: otpInput.trim(),
    });
  }

  function handleBiometricVerify(method: 'fingerprint' | 'face_id') {
    if (!activePatient) {
      return;
    }
    setOtpError('');
    onVerifyCaregiverConsent?.({
      patientId: activePatient.id,
      method,
      verifiedAt: new Date().toLocaleTimeString(),
    });
  }

  function handleTriggerSilentEmergency() {
    if (!activePatient) {
      return;
    }
    const event = buildSilentEmergencyBroadcast(
      activePatient,
      'unresponsive_unconscious',
    );
    const next = [event, ...broadcasts];
    setBroadcasts(next);
    saveEmergencyBroadcasts(next);
    dispatchFromEmergencySos(event);
    appendAuditEvent({
      actorRole: 'PATIENT_OR_CARER',
      actorLabel: activePatient.fullName,
      action: 'SILENT_SOS_TRIGGERED',
      resourceType: 'emergencyAlerts',
      detail: `Broadcast sent to Relatives, Doctor & Mobility (${activePatient.healthId})`,
    });
  }

  function handleToggleVoluntaryPause() {
    if (!activePatient) {
      return;
    }
    const updatedList = patients.map((p) =>
      p.id === activePatient.id
        ? { ...p, voluntaryPauseLogs: !p.voluntaryPauseLogs }
        : p,
    );
    setPatients(updatedList);
    saveRegisteredPatients(updatedList);
    const updatedActive = updatedList.find((p) => p.id === activePatient.id);
    if (updatedActive) {
      onSelectPatient?.(updatedActive);
    }
  }

  if (!activePatient) {
    return null;
  }

  const isConsentValid =
    caregiverConsent && caregiverConsent.patientId === activePatient.id;
  const latestBroadcast = broadcasts.find(
    (b) => b.patientId === activePatient.id,
  );

  return (
    <div className="space-y-3">
      {/* Registered Patient Identity + Multi-Patient Switcher + Emergency Trigger */}
      <Card
        surface="white"
        padding="md"
        className="border-2 border-[#C9DDF7] bg-gradient-to-r from-[#F4F9FF] via-white to-[#FFF7F5]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              style={{ backgroundColor: activePatient.avatarColor }}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-sm"
            >
              {activePatient.fullName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-sm font-bold text-brand-deep-blue">
                  {activePatient.fullName}
                </p>
                <Badge tone="blue">{activePatient.healthId}</Badge>
                <Badge tone="cyan">
                  {activePatient.age}y • {activePatient.bloodGroup}
                </Badge>
                <Badge tone="green">
                  {activePatient.emergencyContacts.length} Emergency Contacts
                </Badge>
              </div>
              <p className="mt-0.5 text-[11px] text-brand-muted">
                Doctor: {activePatient.assignedDoctorName}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSwitcher((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0D47A1] bg-white px-3 py-1.5 text-xs font-bold text-[#0D47A1] transition hover:bg-[#E8F3FF]"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Switch Patient ({patients.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRegisterModal((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#10B981] bg-[#E6FAEE] px-3 py-1.5 text-xs font-bold text-[#0F7A4D] transition hover:bg-white"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Add Family Profile</span>
            </button>
            <button
              type="button"
              onClick={() => setShowContactsEditor((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#6366F1] bg-[#EEF2FF] px-3 py-1.5 text-xs font-bold text-[#4338CA] transition hover:bg-white"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span>Trusted Contacts ({activePatient.emergencyContacts.length})</span>
            </button>
            <button
              type="button"
              onClick={handleTriggerSilentEmergency}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#DC2626] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#B91C1C]"
            >
              <Ambulance className="h-3.5 w-3.5" />
              <span>Request Urgent Help</span>
            </button>
          </div>
        </div>

        {regSavedMsg ? (
          <p className="mt-2 rounded-lg bg-[#E6FAEE] px-3 py-1.5 text-xs font-bold text-[#0F7A4D]">
            {regSavedMsg}
          </p>
        ) : null}

        {/* Manage Trusted Contacts (One-Time Setup — Edit Anytime) */}
        {showContactsEditor ? (
          <div className="mt-3 space-y-3 rounded-2xl border-2 border-[#C7D2FE] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-brand-deep-blue">
                Trusted Contacts for {activePatient.fullName}
              </p>
              <Badge tone="green">Saved Once — Edit Anytime</Badge>
            </div>
            <p className="text-[11px] text-brand-muted">
              Used only if you manually request help or opt in to missed check-in follow-ups. Does not detect unconsciousness or dispatch ambulances.
            </p>
            <div className="space-y-1.5">
              {activePatient.emergencyContacts.map((ec) => (
                <div
                  key={ec.id}
                  className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-card-tint px-3 py-2 text-xs"
                >
                  <span>
                    <strong>{ec.name}</strong> ({ec.relation}) • {ec.phone}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEcEditError('');
                      try {
                        const updated = removeEmergencyContactFromPatient(
                          patients,
                          activePatient.id,
                          ec.id,
                        );
                        setPatients(updated);
                        saveRegisteredPatients(updated);
                        const match = updated.find((p) => p.id === activePatient.id);
                        if (match) onSelectPatient?.(match);
                      } catch (err) {
                        setEcEditError(
                          err instanceof Error ? err.message : 'Cannot remove contact.',
                        );
                      }
                    }}
                    className="rounded-lg p-1 text-[#B8321B] hover:bg-[#FFEBE8]"
                    aria-label={`Remove contact ${ec.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 items-end">
              <label className="block space-y-1 text-[11px] font-bold text-brand-deep-blue">
                <span>Contact Full Name</span>
                <input
                  type="text"
                  value={addEcName}
                  onChange={(e) => setAddEcName(e.target.value)}
                  placeholder="e.g. Priya Menon"
                  className="w-full rounded-xl border border-brand-border px-3 py-1.5 text-xs font-normal"
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold text-brand-deep-blue">
                <span>Who They Are (Role)</span>
                <select
                  value={addEcRelation}
                  onChange={(e) => setAddEcRelation(e.target.value as ContactRelation)}
                  className="w-full rounded-xl border border-brand-border px-3 py-1.5 text-xs font-normal"
                >
                  {RELATION_OPTIONS.map((rel) => (
                    <option key={rel} value={rel}>
                      {rel}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1 text-[11px] font-bold text-brand-deep-blue">
                <span>Mobile (+ Country Code)</span>
                <input
                  type="tel"
                  value={addEcPhone}
                  onChange={(e) => setAddEcPhone(e.target.value)}
                  placeholder="e.g. +971 50 123 4567"
                  className="w-full rounded-xl border border-brand-border px-3 py-1.5 text-xs font-normal"
                />
              </label>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setEcEditError('');
                  try {
                    const updated = addEmergencyContactToPatient(
                      patients,
                      activePatient.id,
                      {
                        name: addEcName,
                        relation: addEcRelation,
                        phone: addEcPhone,
                      },
                    );
                    setPatients(updated);
                    saveRegisteredPatients(updated);
                    const match = updated.find((p) => p.id === activePatient.id);
                    if (match) onSelectPatient?.(match);
                    setAddEcName('');
                    setAddEcPhone('');
                  } catch (err) {
                    setEcEditError(
                      err instanceof Error ? err.message : 'Enter name and phone.',
                    );
                  }
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Contact</span>
              </Button>
            </div>
            {ecEditError ? (
              <p className="text-xs font-bold text-[#B8321B]">{ecEditError}</p>
            ) : null}
          </div>
        ) : null}

        {showSwitcher ? (
          <div className="mt-3 grid grid-cols-1 gap-2 border-t border-brand-border pt-3 sm:grid-cols-2 lg:grid-cols-3">
            {patients.map((pat) => {
              const isCurrent = pat.id === activePatient.id;
              return (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => switchToPatient(pat)}
                  className={`flex items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition ${
                    isCurrent
                      ? 'border-[#0D47A1] bg-[#E8F3FF]'
                      : 'border-brand-border bg-white hover:bg-brand-card-tint'
                  }`}
                >
                  <span
                    style={{ backgroundColor: pat.avatarColor }}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                  >
                    {pat.fullName[0]}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-brand-deep-blue">
                      {pat.fullName}
                    </p>
                    <p className="truncate text-[10px] text-brand-muted">
                      {pat.healthId} • {pat.emergencyContacts.length} Contacts
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* One-Time Patient Registration + Trusted Contacts Form (Clearly Labelled) */}
        {showRegisterModal ? (
          <div className="mt-3 space-y-4 rounded-2xl border-2 border-[#9FEAB8] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-brand-deep-blue">
                  Register Patient Profile &amp; Trusted Contacts (One-Time Setup)
                </p>
                <p className="text-[11px] text-brand-muted">
                  Fill this once during account creation (or when adding a family member). You won&apos;t be asked again on daily screens.
                </p>
              </div>
              <Badge tone="green">Saved Once</Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block space-y-1">
                <span className="text-[11px] font-bold text-brand-deep-blue">
                  Full Name <span className="text-[#B8321B]">*</span>
                </span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Aarav Menon"
                  className="w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep-blue"
                />
                <span className="block text-[10px] text-brand-muted">
                  Shown on your Health ID and shared only with your consent.
                </span>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-bold text-brand-deep-blue">
                  Age (in years) <span className="text-[#B8321B]">*</span>
                </span>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={newAge}
                  onChange={(e) => setNewAge(e.target.value)}
                  placeholder="e.g. 34"
                  className="w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep-blue"
                />
                <span className="block text-[10px] text-brand-muted">
                  Used for age-appropriate wellness check-ins and reminders.
                </span>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-bold text-brand-deep-blue">
                  Body Map Preference
                </span>
                <select
                  value={newGender}
                  onChange={(e) =>
                    setNewGender(e.target.value === 'female' ? 'female' : 'male')
                  }
                  className="w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep-blue"
                >
                  <option value="male">Male body view</option>
                  <option value="female">Female body view</option>
                </select>
                <span className="block text-[10px] text-brand-muted">
                  Sets your default symptom body map. Change anytime.
                </span>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-bold text-brand-deep-blue">
                  Blood Group (Optional)
                </span>
                <input
                  type="text"
                  value={newBloodGroup}
                  onChange={(e) => setNewBloodGroup(e.target.value)}
                  placeholder="e.g. O+, A-, or leave blank"
                  className="w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep-blue"
                />
                <span className="block text-[10px] text-brand-muted">
                  Helpful reference for doctors. Skip if unknown.
                </span>
              </label>
            </div>

            <div className="space-y-2 border-t border-brand-border pt-3">
              <div>
                <p className="text-[11px] font-bold uppercase text-brand-deep-blue">
                  Trusted / Emergency Contacts (Optional — Opt-In)
                </p>
                <p className="text-[11px] text-brand-muted">
                  Add a relative, doctor, or mobility helper who can be notified when you request help or opt in to missed check-in alerts. This does not detect unconsciousness or dispatch ambulances.
                </p>
              </div>
              {contactRows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-brand-deep-blue">
                      Contact Full Name
                    </span>
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) =>
                        setContactRows((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, name: e.target.value } : r,
                          ),
                        )
                      }
                      placeholder="e.g. Meera Menon"
                      className="w-full rounded-xl border border-brand-border bg-white px-3 py-1.5 text-xs"
                    />
                    <span className="block text-[10px] text-brand-muted">
                      Who should receive alerts you authorise.
                    </span>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-brand-deep-blue">
                      Relationship / Role
                    </span>
                    <select
                      value={row.relation}
                      onChange={(e) =>
                        setContactRows((prev) =>
                          prev.map((r, i) =>
                            i === idx
                              ? { ...r, relation: e.target.value as ContactRelation }
                              : r,
                          ),
                        )
                      }
                      className="w-full rounded-xl border border-brand-border bg-white px-3 py-1.5 text-xs"
                    >
                      {RELATION_OPTIONS.map((rel) => (
                        <option key={rel} value={rel}>
                          {rel}
                        </option>
                      ))}
                    </select>
                    <span className="block text-[10px] text-brand-muted">
                      Choose relative, doctor, or mobility helper.
                    </span>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-brand-deep-blue">
                      Mobile Number (+ Country Code)
                    </span>
                    <input
                      type="tel"
                      value={row.phone}
                      onChange={(e) =>
                        setContactRows((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, phone: e.target.value } : r,
                          ),
                        )
                      }
                      placeholder="e.g. +971 50 123 4567"
                      className="w-full rounded-xl border border-brand-border bg-white px-3 py-1.5 text-xs"
                    />
                    <span className="block text-[10px] text-brand-muted">
                      Include country code so alerts reach them anywhere.
                    </span>
                  </label>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setContactRows((prev) => [
                    ...prev,
                    { name: '', relation: 'Relative', phone: '' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0D47A1] underline"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Another Emergency Contact</span>
              </button>
            </div>

            {regError ? (
              <p className="text-xs font-bold text-[#DC2626]">{regError}</p>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Button variant="green" size="sm" onClick={handleRegisterSubmit}>
                Save Patient Account &amp; Contacts
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowRegisterModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        ) : null}

        {/* Caregiver Consent Verification Gate (OTP / Fingerprint / Face ID) */}
        {responder === 'caregiver' ? (
          <div className="mt-3 rounded-2xl border-2 border-[#FFE082] bg-[#FFFBEB] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#9A5B00]" />
                <p className="text-xs font-bold text-[#9A5B00]">
                  Caregiver Mode for {activePatient.fullName}: Patient Confirmation Required (unless Unresponsive Emergency)
                </p>
              </div>
              {isConsentValid ? (
                <Badge tone="green">
                  Confirmed via {caregiverConsent.method.toUpperCase()} ({caregiverConsent.verifiedAt})
                </Badge>
              ) : (
                <Badge tone="amber">Awaiting Patient Confirmation</Badge>
              )}
            </div>

            {!isConsentValid ? (
              <div className="mt-2.5 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0D47A1] bg-white px-3 py-1.5 text-xs font-bold text-[#0D47A1]"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>Send Patient OTP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBiometricVerify('fingerprint')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981] bg-[#E6FAEE] px-3 py-1.5 text-xs font-bold text-[#0F7A4D]"
                  >
                    <Fingerprint className="h-3.5 w-3.5" />
                    <span>Patient Fingerprint</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBiometricVerify('face_id')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#6366F1] bg-[#EEF2FF] px-3 py-1.5 text-xs font-bold text-[#4338CA]"
                  >
                    <ScanFace className="h-3.5 w-3.5" />
                    <span>Patient Face Recognition</span>
                  </button>
                </div>

                {issuedOtp ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="6-digit OTP"
                      className="w-36 rounded-lg border border-brand-border bg-white px-2.5 py-1 text-xs font-bold"
                    />
                    <Button variant="primary" size="sm" onClick={handleConfirmOtp}>
                      Verify Patient OTP
                    </Button>
                    <span className="text-[11px] text-brand-muted">
                      Patient OTP ready: {issuedOtp}
                    </span>
                  </div>
                ) : null}
                {otpError ? (
                  <p className="text-xs font-bold text-[#DC2626]">{otpError}</p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Silent Unresponsive Emergency Broadcast Confirmation */}
        {latestBroadcast ? (
          <div className="mt-3 space-y-1.5 rounded-2xl border-2 border-[#DC2626] bg-[#FFEBE8] p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-bold text-[#B8321B]">
                <ShieldAlert className="h-4 w-4" />
                Silent Emergency Broadcast Sent ({latestBroadcast.triggeredAt}) — Zero Call Needed
              </span>
              <Badge tone="coral">Active SOS</Badge>
            </div>
            <p className="text-[#7F1D1D]">
              <strong>Relatives Notified:</strong>{' '}
              {latestBroadcast.notifiedRelatives.join(' • ')}
            </p>
            <p className="text-[#7F1D1D]">
              <strong>Doctor &amp; Mobility:</strong>{' '}
              {latestBroadcast.notifiedDoctor} • {latestBroadcast.notifiedMobility}
            </p>
          </div>
        ) : null}
      </Card>

      {/* 7-Day Missed Check-In Alert + Compassionate Family-Style Wellbeing Strip */}
      {!compactMode && wellbeing ? (
        <Card
          surface="white"
          padding="sm"
          className={`border px-4 py-3 ${
            wellbeing.notifyRelativesFor7DayGap
              ? 'border-[#F5654A] bg-[#FFEBE8]/55'
              : 'border-[#A7F3D0] bg-[#ECFDF5]/65'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${
                  wellbeing.notifyRelativesFor7DayGap
                    ? 'bg-[#F5654A]'
                    : 'bg-[#10B981]'
                }`}
              >
                <Heart className="h-4 w-4" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    tone={wellbeing.notifyRelativesFor7DayGap ? 'coral' : 'green'}
                  >
                    Caring Check-In ({wellbeing.companionRole})
                  </Badge>
                  {wellbeing.notifyRelativesFor7DayGap ? (
                    <Badge tone="amber">
                      <PhoneCall className="mr-1 inline h-3 w-3" />
                      Relatives Notified (7+ Days Inactive)
                    </Badge>
                  ) : null}
                </div>
                <p className="mt-1 text-xs font-medium text-brand-deep-blue">
                  {wellbeing.companionMessage}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setWellbeingAckStatus('okay');
                  onQuickWellbeingPing?.('okay');
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#10B981] px-3 py-1 text-xs font-bold text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>I&apos;m Okay Today</span>
              </button>
              <button
                type="button"
                onClick={handleToggleVoluntaryPause}
                className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-white px-3 py-1 text-xs font-bold text-brand-deep-blue"
              >
                {activePatient.voluntaryPauseLogs ? (
                  <>
                    <PlayCircle className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>Resume Daily Logs</span>
                  </>
                ) : (
                  <>
                    <PauseCircle className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>Pause Daily Logs</span>
                  </>
                )}
              </button>
            </div>
          </div>
          {wellbeingAckStatus === 'okay' ? (
            <p className="mt-1.5 text-[11px] font-bold text-[#0F7A4D]">
              <ShieldCheck className="mr-1 inline h-3.5 w-3.5" />
              Thank you — we let your care circle know you checked in well today.
            </p>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
