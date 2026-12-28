import { Injectable } from '@nestjs/common';

export type MedicationActivityAction =
  | 'TAKEN'
  | 'REMIND_LATER'
  | 'NOT_TAKEN'
  | 'NEED_ASSISTANCE';

export type WellnessCheckInResponse =
  | 'IM_OKAY'
  | 'NOT_FEELING_WELL'
  | 'NEED_HELP'
  | 'SNOOZE';

export type EscalationStage =
  | 'NONE'
  | 'PAUSED_BY_USER'
  | 'MEDICATION_ACTIVITY_SUFFICIENT'
  | 'PROMPT_PATIENT_CHECKIN'
  | 'RETRY_PATIENT_REMINDER'
  | 'ESCALATE_CONSENTED_RELATIVES'
  | 'ESCALATE_OPTED_IN_DOCTOR'
  | 'ESCALATE_CONTRACTED_WELFARE_PARTNER';

export interface CheckInScheduleState {
  patientDisplayName: string;
  hasActiveConfirmedMedications: boolean;
  lastActivityAtIso: string;
  nowIso: string;
  pausedUntilIso?: string | null;
  quietHoursActive?: boolean;
  consentedRelativeIds: string[];
  doctorOptInPatient: boolean;
  doctorClinicAccepted: boolean;
  welfarePartnerContracted: boolean;
  welfareOptInPatient: boolean;
  retryCount: number;
  graceMinutesElapsed: number;
}

export interface EscalationDecision {
  stage: EscalationStage;
  checkInIntervalHours: number;
  nextPromptMessage: string;
  notifyRelativeIds: string[];
  notifyFavouriteDoctor: boolean;
  notifyWelfarePartner: boolean;
  disclaimer: string;
}

const HONEST_DISCLAIMER =
  'No recent check-in activity recorded — this does NOT confirm an emergency or detect unconsciousness. This app does not dispatch ambulances; contact local emergency services directly if urgent.';

const TWO_DAYS_HOURS = 48;
const MED_ACTIVITY_WINDOW_HOURS = 24;

/**
 * Safe, opt-in wellness check-in and tiered missed-response escalation evaluator.
 *
 * - Confirmed medication reminder responses automatically count as recent check-in activity.
 * - Patients without active medications receive an automatic wellness check-in every 2 days (48h).
 * - Escalations strictly respect user pauses, quiet hours, explicit consent, clinic acceptance,
 *   and real contracted welfare-partner availability.
 */
@Injectable()
export class CheckInEscalationService {
  recordMedicationActivitySignal(action: MedicationActivityAction, atIso: string): {
    countsAsCheckInActivity: true;
    action: MedicationActivityAction;
    recordedAt: string;
    immediateHelpRequested: boolean;
  } {
    return {
      countsAsCheckInActivity: true,
      action,
      recordedAt: atIso,
      immediateHelpRequested: action === 'NEED_ASSISTANCE',
    };
  }

  evaluateEscalation(state: CheckInScheduleState): EscalationDecision {
    const nowMs = Date.parse(state.nowIso);
    const lastMs = Date.parse(state.lastActivityAtIso);
    const hoursSinceActivity = Math.max(0, (nowMs - lastMs) / 3_600_000);
    const intervalHours = state.hasActiveConfirmedMedications
      ? MED_ACTIVITY_WINDOW_HOURS
      : TWO_DAYS_HOURS;

    if (state.pausedUntilIso && Date.parse(state.pausedUntilIso) > nowMs) {
      return {
        stage: 'PAUSED_BY_USER',
        checkInIntervalHours: intervalHours,
        nextPromptMessage: 'Check-ins are paused by the patient (e.g., travelling or resting).',
        notifyRelativeIds: [],
        notifyFavouriteDoctor: false,
        notifyWelfarePartner: false,
        disclaimer: HONEST_DISCLAIMER,
      };
    }

    if (hoursSinceActivity < intervalHours) {
      return {
        stage: 'MEDICATION_ACTIVITY_SUFFICIENT',
        checkInIntervalHours: intervalHours,
        nextPromptMessage: state.hasActiveConfirmedMedications
          ? 'Recent medication reminder response recorded — no extra check-in alarm needed.'
          : 'Recent wellness check-in recorded.',
        notifyRelativeIds: [],
        notifyFavouriteDoctor: false,
        notifyWelfarePartner: false,
        disclaimer: HONEST_DISCLAIMER,
      };
    }

    if (state.quietHoursActive) {
      return {
        stage: 'PROMPT_PATIENT_CHECKIN',
        checkInIntervalHours: intervalHours,
        nextPromptMessage: 'Check-in due — quiet hours active; defer non-urgent alerts until morning.',
        notifyRelativeIds: [],
        notifyFavouriteDoctor: false,
        notifyWelfarePartner: false,
        disclaimer: HONEST_DISCLAIMER,
      };
    }

    if (state.retryCount < 2) {
      return {
        stage: 'RETRY_PATIENT_REMINDER',
        checkInIntervalHours: intervalHours,
        nextPromptMessage: `Hi ${state.patientDisplayName}, how are you feeling today? Tap I'm Okay, Not Feeling Well, or Need Help.`,
        notifyRelativeIds: [],
        notifyFavouriteDoctor: false,
        notifyWelfarePartner: false,
        disclaimer: HONEST_DISCLAIMER,
      };
    }

    if (state.graceMinutesElapsed < 120) {
      return {
        stage: 'PROMPT_PATIENT_CHECKIN',
        checkInIntervalHours: intervalHours,
        nextPromptMessage: 'Waiting for patient grace window before any opted-in courtesy alert.',
        notifyRelativeIds: [],
        notifyFavouriteDoctor: false,
        notifyWelfarePartner: false,
        disclaimer: HONEST_DISCLAIMER,
      };
    }

    const notifyRelativeIds = [...state.consentedRelativeIds];
    const notifyFavouriteDoctor =
      state.doctorOptInPatient && state.doctorClinicAccepted && state.graceMinutesElapsed >= 240;
    const notifyWelfarePartner =
      state.welfarePartnerContracted &&
      state.welfareOptInPatient &&
      state.graceMinutesElapsed >= 360;

    if (notifyWelfarePartner) {
      return {
        stage: 'ESCALATE_CONTRACTED_WELFARE_PARTNER',
        checkInIntervalHours: intervalHours,
        nextPromptMessage: `No check-in recorded yet from ${state.patientDisplayName}. Sending courtesy check request to opted-in contacts, accepted doctor, and contracted welfare partner.`,
        notifyRelativeIds,
        notifyFavouriteDoctor,
        notifyWelfarePartner: true,
        disclaimer: HONEST_DISCLAIMER,
      };
    }

    if (notifyFavouriteDoctor) {
      return {
        stage: 'ESCALATE_OPTED_IN_DOCTOR',
        checkInIntervalHours: intervalHours,
        nextPromptMessage: `No check-in recorded yet from ${state.patientDisplayName}. Sending courtesy check-in notice to opted-in relatives and accepted clinic follow-up desk.`,
        notifyRelativeIds,
        notifyFavouriteDoctor: true,
        notifyWelfarePartner: false,
        disclaimer: HONEST_DISCLAIMER,
      };
    }

    return {
      stage: 'ESCALATE_CONSENTED_RELATIVES',
      checkInIntervalHours: intervalHours,
      nextPromptMessage:
        notifyRelativeIds.length > 0
          ? `No check-in recorded yet from ${state.patientDisplayName}. Sending courtesy alert to opted-in relatives only.`
          : `No check-in recorded yet from ${state.patientDisplayName}. No opted-in escalation contacts configured.`,
      notifyRelativeIds,
      notifyFavouriteDoctor: false,
      notifyWelfarePartner: false,
      disclaimer: HONEST_DISCLAIMER,
    };
  }
}
