import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { type SupportedLocale } from '../i18n/translations';
import { type SelectedUploadAsset } from '../services/documentCapture';

export type MobileWorkspaceRole =
  | 'PATIENT'
  | 'FAMILY_CARER'
  | 'CLINICIAN'
  | 'CLINICAL_ASSISTANT'
  | 'PHARMACY_VENDOR'
  | 'MOBILITY_VENDOR'
  | 'WELLNESS_PROVIDER';

export interface MobilePrescriptionItem {
  id: string;
  patientName: string;
  patientId: string;
  doctorName: string;
  medicineName: string;
  courseDays: number;
  status: 'PRESCRIBED' | 'ALLERGY_VERIFIED' | 'PACKING' | 'OUT_FOR_DELIVERY' | 'DELIVERED';
  allergyConflict?: string;
}

export interface MobileMobilityJob {
  id: string;
  patientName: string;
  serviceType: 'AMBULANCE' | 'WHEELCHAIR_CAR' | 'HELPFUL_HANDS';
  priority: 'EMERGENCY_SOS' | 'SCHEDULED';
  pickupSummary: string;
  destinationSummary: string;
  status: 'SOS_ALERT' | 'REQUESTED' | 'EN_ROUTE' | 'ARRIVED' | 'COMPLETED';
}

export interface MobileWellnessReferralItem {
  id: string;
  patientName: string;
  category: 'Psychologist' | 'Yoga & Gym' | 'Alternative Care';
  reasonSummary: string;
  status: 'REFERRED' | 'SCHEDULED' | 'COMPLETED' | 'ESCALATED_TO_DOCTOR';
}

/**
 * Tracks in-memory session-only SOS demonstration triggers separately from
 * scheduled mobility transport jobs. Never represents persisted or externally
 * delivered alerts.
 */
export interface ManualSosDemoState {
  initiatedAt: string;
  patientName: string | null;
  persistenceMode: 'IN_MEMORY_SESSION_DEMO';
  persistedLocally: false;
  externalNotificationSent: false;
  deliveryVerified: false;
}

const ACTIVE_ROLE_KEY = 'finlay_mobile_active_role_v1';

export interface FamilyMemberDraft {
  id: string;
  displayName: string;
  relationship: string;
  carerCanApproveRefills: boolean;
}

export interface StagedHealthUpload {
  id: string;
  category: string;
  asset: SelectedUploadAsset;
  stagedAt: string;
}

interface CareStateContextValue {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  countryCode: string;
  setCountryCode: (code: string) => void;
  assignedFamilyDoctor: string | null;
  assignFamilyDoctor: (name: string) => void;
  familyMembers: FamilyMemberDraft[];
  addFamilyMember: (member: Omit<FamilyMemberDraft, 'id'>) => void;
  stagedUploads: StagedHealthUpload[];
  addStagedUpload: (category: string, asset: SelectedUploadAsset) => void;
  refillApproved: boolean;
  approveRefill: () => void;
  resetRefillPreview: () => void;
  sosSentAt: string | null;
  manualSosDemoState: ManualSosDemoState | null;
  triggerEmergencySos: () => void;
  schemeAlertsEnabled: boolean;
  setSchemeAlertsEnabled: (enabled: boolean) => void;
  biometricLockEnabled: boolean;
  setBiometricLockEnabled: (enabled: boolean) => void;
  signedInProviderLabel: string | null;
  setSignedInProviderLabel: (label: string | null) => void;
  activeRole: MobileWorkspaceRole;
  setActiveRole: (role: MobileWorkspaceRole) => void;
  mobilePrescriptions: MobilePrescriptionItem[];
  issueMobilePrescription: (input: {
    patientName: string;
    medicineName: string;
    courseDays: number;
    allergyConflict?: string;
  }) => void;
  advanceMobilePrescription: (
    id: string,
    nextStatus: MobilePrescriptionItem['status'],
  ) => void;
  mobileMobilityJobs: MobileMobilityJob[];
  triggerMobileSosDispatch: (patientName: string) => void;
  advanceMobileMobilityJob: (
    id: string,
    nextStatus: MobileMobilityJob['status'],
  ) => void;
  mobileWellnessReferrals: MobileWellnessReferralItem[];
  advanceMobileWellnessReferral: (
    id: string,
    nextStatus: MobileWellnessReferralItem['status'],
  ) => void;
}

const CareStateContext = createContext<CareStateContextValue | null>(null);

export function CareStateProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<SupportedLocale>('en');
  const [countryCode, setCountryCode] = useState<string>('GB');
  const [assignedFamilyDoctor, setAssignedFamilyDoctor] = useState<string | null>(
    null,
  );
  const [familyMembers, setFamilyMembers] = useState<FamilyMemberDraft[]>([]);
  const [stagedUploads, setStagedUploads] = useState<StagedHealthUpload[]>([]);
  const [refillApproved, setRefillApproved] = useState<boolean>(false);
  const [sosSentAt, setSosSentAt] = useState<string | null>(null);
  const [manualSosDemoState, setManualSosDemoState] = useState<ManualSosDemoState | null>(null);
  const [schemeAlertsEnabled, setSchemeAlertsEnabled] = useState<boolean>(true);
  const [biometricLockEnabled, setBiometricLockEnabled] = useState<boolean>(false);
  const [signedInProviderLabel, setSignedInProviderLabel] = useState<string | null>(null);
  const [activeRole, setActiveRoleState] = useState<MobileWorkspaceRole>('PATIENT');
  const [mobilePrescriptions, setMobilePrescriptions] = useState<MobilePrescriptionItem[]>([
    {
      id: 'mrx-1',
      patientName: 'Sabarish Nair',
      patientId: 'FIN-PT-1042',
      doctorName: 'Dr. Amina Al-Mansoor',
      medicineName: 'Pantoprazole 40mg (7d)',
      courseDays: 7,
      status: 'ALLERGY_VERIFIED',
    },
  ]);
  const [mobileMobilityJobs, setMobileMobilityJobs] = useState<MobileMobilityJob[]>([
    {
      id: 'mmob-1',
      patientName: 'Sabarish Nair',
      serviceType: 'WHEELCHAIR_CAR',
      priority: 'SCHEDULED',
      pickupSummary: 'Home Gate 2',
      destinationSummary: 'City Heart Clinic',
      status: 'REQUESTED',
    },
  ]);
  const [mobileWellnessReferrals, setMobileWellnessReferrals] = useState<
    MobileWellnessReferralItem[]
  >([
    {
      id: 'mwel-1',
      patientName: 'Sabarish Nair',
      category: 'Psychologist',
      reasonSummary: 'Sleep & stress recovery check alongside digestion care',
      status: 'REFERRED',
    },
  ]);

  useEffect(() => {
    void (async () => {
      try {
        const storedRole = await SecureStore.getItemAsync(ACTIVE_ROLE_KEY);
        if (storedRole) {
          setActiveRoleState(storedRole as MobileWorkspaceRole);
        }
      } catch {
        // Fallback silently on unsupported runtimes
      }
    })();
  }, []);

  function setActiveRole(role: MobileWorkspaceRole) {
    setActiveRoleState(role);
    void SecureStore.setItemAsync(ACTIVE_ROLE_KEY, role).catch(() => undefined);
  }

  function issueMobilePrescription(input: {
    patientName: string;
    medicineName: string;
    courseDays: number;
    allergyConflict?: string;
  }) {
    const next: MobilePrescriptionItem = {
      id: `mrx-${Date.now()}`,
      patientName: input.patientName,
      patientId: 'FIN-PT-1042',
      doctorName: 'Dr. Amina Al-Mansoor',
      medicineName: input.medicineName,
      courseDays: input.courseDays,
      status: input.allergyConflict ? 'PRESCRIBED' : 'ALLERGY_VERIFIED',
      allergyConflict: input.allergyConflict,
    };
    setMobilePrescriptions((prev) => [next, ...prev]);
  }

  function advanceMobilePrescription(
    id: string,
    nextStatus: MobilePrescriptionItem['status'],
  ) {
    setMobilePrescriptions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
    );
  }

  function recordManualSosDemo(patientName: string | null) {
    const initiatedAt = new Date().toLocaleTimeString();
    setSosSentAt(initiatedAt);
    setManualSosDemoState({
      initiatedAt,
      patientName,
      persistenceMode: 'IN_MEMORY_SESSION_DEMO',
      persistedLocally: false,
      externalNotificationSent: false,
      deliveryVerified: false,
    });
  }

  function triggerMobileSosDispatch(patientName: string) {
    recordManualSosDemo(patientName);
  }

  function advanceMobileMobilityJob(
    id: string,
    nextStatus: MobileMobilityJob['status'],
  ) {
    setMobileMobilityJobs((prev) =>
      prev.map((job) => (job.id === id ? { ...job, status: nextStatus } : job)),
    );
  }

  function advanceMobileWellnessReferral(
    id: string,
    nextStatus: MobileWellnessReferralItem['status'],
  ) {
    setMobileWellnessReferrals((prev) =>
      prev.map((ref) => (ref.id === id ? { ...ref, status: nextStatus } : ref)),
    );
  }

  function addFamilyMember(member: Omit<FamilyMemberDraft, 'id'>) {
    setFamilyMembers((prev) => [
      ...prev,
      {
        ...member,
        id: `fm-${Date.now()}`,
      },
    ]);
  }

  function addStagedUpload(category: string, asset: SelectedUploadAsset) {
    setStagedUploads((prev) => [
      {
        id: `up-${Date.now()}`,
        category,
        asset,
        stagedAt: new Date().toLocaleTimeString(),
      },
      ...prev,
    ]);
  }

  return (
    <CareStateContext.Provider
      value={{
        locale,
        setLocale,
        countryCode,
        setCountryCode,
        assignedFamilyDoctor,
        assignFamilyDoctor: setAssignedFamilyDoctor,
        familyMembers,
        addFamilyMember,
        stagedUploads,
        addStagedUpload,
        refillApproved,
        approveRefill: () => setRefillApproved(true),
        resetRefillPreview: () => setRefillApproved(false),
        sosSentAt,
        manualSosDemoState,
        triggerEmergencySos: () => recordManualSosDemo(null),
        schemeAlertsEnabled,
        setSchemeAlertsEnabled,
        biometricLockEnabled,
        setBiometricLockEnabled,
        signedInProviderLabel,
        setSignedInProviderLabel,
        activeRole,
        setActiveRole,
        mobilePrescriptions,
        issueMobilePrescription,
        advanceMobilePrescription,
        mobileMobilityJobs,
        triggerMobileSosDispatch,
        advanceMobileMobilityJob,
        mobileWellnessReferrals,
        advanceMobileWellnessReferral,
      }}
    >
      {children}
    </CareStateContext.Provider>
  );
}

export function useCareState(): CareStateContextValue {
  const ctx = useContext(CareStateContext);
  if (!ctx) {
    throw new Error('useCareState must be used inside CareStateProvider');
  }
  return ctx;
}
