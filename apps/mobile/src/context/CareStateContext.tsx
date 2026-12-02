import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { type SelectedUploadAsset } from '../services/documentCapture';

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
  triggerEmergencySos: () => void;
  schemeAlertsEnabled: boolean;
  setSchemeAlertsEnabled: (enabled: boolean) => void;
}

const CareStateContext = createContext<CareStateContextValue | null>(null);

export function CareStateProvider({ children }: { children: ReactNode }) {
  const [countryCode, setCountryCode] = useState<string>('GB');
  const [assignedFamilyDoctor, setAssignedFamilyDoctor] = useState<string | null>(
    null,
  );
  const [familyMembers, setFamilyMembers] = useState<FamilyMemberDraft[]>([]);
  const [stagedUploads, setStagedUploads] = useState<StagedHealthUpload[]>([]);
  const [refillApproved, setRefillApproved] = useState<boolean>(false);
  const [sosSentAt, setSosSentAt] = useState<string | null>(null);
  const [schemeAlertsEnabled, setSchemeAlertsEnabled] = useState<boolean>(true);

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
        triggerEmergencySos: () => setSosSentAt(new Date().toLocaleTimeString()),
        schemeAlertsEnabled,
        setSchemeAlertsEnabled,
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
