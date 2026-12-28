import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AllergyKind,
  AppointmentStatus,
  MembershipStatus,
  MobilityDispatchStatus,
  MobilityServiceType,
  PharmacyFulfilmentStatus,
  PlatformRole,
  type Prisma,
} from '@prisma/client';
import type { AuthenticatedSessionUser } from '../auth/auth.controller';
import { PrismaService } from '../prisma/prisma.service';

export const NON_CLINICAL_MOBILITY_NOTICE =
  'Non-clinical transport and assistance only. Does not dispatch ambulances or provide emergency medical response.';

export const APPOINTMENT_TRANSITIONS: Record<
  AppointmentStatus,
  readonly AppointmentStatus[]
> = {
  [AppointmentStatus.REQUESTED]: [
    AppointmentStatus.CONFIRMED,
    AppointmentStatus.CANCELLED,
  ],
  [AppointmentStatus.CONFIRMED]: [
    AppointmentStatus.COMPLETED,
    AppointmentStatus.CANCELLED,
  ],
  [AppointmentStatus.COMPLETED]: [],
  [AppointmentStatus.CANCELLED]: [],
};

export const PHARMACY_FULFILMENT_TRANSITIONS: Record<
  PharmacyFulfilmentStatus,
  readonly PharmacyFulfilmentStatus[]
> = {
  [PharmacyFulfilmentStatus.QUEUED]: [
    PharmacyFulfilmentStatus.ALLERGY_CHECK_HOLD,
    PharmacyFulfilmentStatus.PREPARING,
    PharmacyFulfilmentStatus.REJECTED,
  ],
  [PharmacyFulfilmentStatus.ALLERGY_CHECK_HOLD]: [
    PharmacyFulfilmentStatus.PREPARING,
    PharmacyFulfilmentStatus.REJECTED,
  ],
  [PharmacyFulfilmentStatus.PREPARING]: [
    PharmacyFulfilmentStatus.READY_FOR_PICKUP,
    PharmacyFulfilmentStatus.OUT_FOR_DELIVERY,
    PharmacyFulfilmentStatus.REJECTED,
  ],
  [PharmacyFulfilmentStatus.READY_FOR_PICKUP]: [
    PharmacyFulfilmentStatus.DELIVERED,
  ],
  [PharmacyFulfilmentStatus.OUT_FOR_DELIVERY]: [
    PharmacyFulfilmentStatus.DELIVERED,
  ],
  [PharmacyFulfilmentStatus.REFILL_DUE]: [PharmacyFulfilmentStatus.QUEUED],
  [PharmacyFulfilmentStatus.DELIVERED]: [],
  [PharmacyFulfilmentStatus.REJECTED]: [],
};

export const MOBILITY_ORDER_TRANSITIONS: Record<
  MobilityDispatchStatus,
  readonly MobilityDispatchStatus[]
> = {
  [MobilityDispatchStatus.REQUESTED]: [
    MobilityDispatchStatus.ACCEPTED,
    MobilityDispatchStatus.PARTNER_UNAVAILABLE,
    MobilityDispatchStatus.CANCELLED,
  ],
  [MobilityDispatchStatus.ACCEPTED]: [
    MobilityDispatchStatus.EN_ROUTE,
    MobilityDispatchStatus.CANCELLED,
  ],
  [MobilityDispatchStatus.EN_ROUTE]: [
    MobilityDispatchStatus.ARRIVED,
    MobilityDispatchStatus.CANCELLED,
  ],
  [MobilityDispatchStatus.ARRIVED]: [MobilityDispatchStatus.COMPLETED],
  [MobilityDispatchStatus.PARTNER_UNAVAILABLE]: [
    MobilityDispatchStatus.REQUESTED,
    MobilityDispatchStatus.CANCELLED,
  ],
  [MobilityDispatchStatus.COMPLETED]: [],
  [MobilityDispatchStatus.CANCELLED]: [],
};

const CLINIC_APPOINTMENT_ROLES = new Set<PlatformRole>([
  PlatformRole.CLINICIAN,
  PlatformRole.CLINICAL_ASSISTANT,
  PlatformRole.HOSPITAL_ADMIN,
  PlatformRole.INDEPENDENT_PRACTITIONER,
  PlatformRole.OPS_ADMIN,
  PlatformRole.SUPER_ADMIN,
]);

const ADMIN_OVERSIGHT_ROLES = new Set<PlatformRole>([
  PlatformRole.OPS_ADMIN,
  PlatformRole.SUPER_ADMIN,
]);

export interface CreateAppointmentInput {
  facilityName: string;
  clinician?: string;
  countryCode: string;
  scheduledFor: string;
}

export interface TransitionAppointmentInput {
  status: AppointmentStatus;
}

export interface TransitionFulfilmentInput {
  status: PharmacyFulfilmentStatus;
  batchNumber?: string;
  externalCourierRef?: string;
  allergyConflictFlag?: string;
}

export interface CreateMobilityOrderInput {
  serviceType: MobilityServiceType | string;
  countryCode: string;
  pickupSummary: string;
  destinationSummary: string;
}

export interface TransitionMobilityOrderInput {
  status: MobilityDispatchStatus;
  externalPartnerRef?: string;
}

export interface PharmacyMedicineAllergyDto {
  allergenName: string;
  severity: string;
}

export interface PharmacyFulfilmentDto {
  id: string;
  prescriptionId: string;
  pharmacyOrganisationId: string | null;
  status: PharmacyFulfilmentStatus;
  batchNumber: string | null;
  refillDueAt: string | null;
  externalCourierRef: string | null;
  allergyConflictFlag: string | null;
  dispatchedAt: string | null;
  updatedAt: string;
  prescription: {
    id: string;
    medicineName: string;
    dosageSchedule: string;
    courseDays: number;
    countryCode: string;
    status: string;
  };
  medicineAllergies: PharmacyMedicineAllergyDto[];
}

export interface MobilityOrderLogisticsDto {
  id: string;
  serviceType: MobilityServiceType;
  countryCode: string;
  pickupSummary: string;
  destinationSummary: string;
  status: MobilityDispatchStatus;
  externalPartnerRef: string | null;
  nonClinicalNotice: string;
  createdAt: string;
  updatedAt: string;
}

function assertValidTransition<T extends string>(
  entity: string,
  from: T,
  to: T,
  map: Record<T, readonly T[]>,
): void {
  const allowed = map[from] ?? [];
  if (!allowed.includes(to)) {
    throw new BadRequestException(
      `Invalid ${entity} status transition from ${from} to ${to}.`,
    );
  }
}

function normalizeCountryCode(raw: string | undefined): string {
  const code = (raw ?? '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) {
    throw new BadRequestException(
      'countryCode must be a valid 2-letter ISO code.',
    );
  }
  return code;
}

@Injectable()
export class LiveWorkflowsService {
  constructor(private readonly prisma: PrismaService) {}

  private async getActiveOrganisationIds(userId: string): Promise<string[]> {
    const memberships = await this.prisma.organisationMembership.findMany({
      where: {
        userId,
        status: MembershipStatus.ACTIVE,
      },
      select: { organisationId: true },
    });
    return memberships.map((m) => m.organisationId);
  }

  private async writeAuditAndOutbox(
    tx: Prisma.TransactionClient,
    params: {
      actorUserId: string;
      organisationId?: string | null;
      action: string;
      resourceType: string;
      resourceId: string;
      outboxEventType: string;
      outboxChannel: string;
      recipientUserId?: string | null;
      deduplicationKey: string;
      metadata: Record<string, unknown>;
      outboxPayload: Record<string, unknown>;
    },
  ): Promise<void> {
    await tx.auditRecord.create({
      data: {
        actorUserId: params.actorUserId,
        organisationId: params.organisationId ?? null,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        metadataJson: params.metadata as Prisma.InputJsonValue,
      },
    });

    await tx.notificationOutbox.create({
      data: {
        deduplicationKey: params.deduplicationKey,
        channel: params.outboxChannel,
        eventType: params.outboxEventType,
        recipientUserId: params.recipientUserId ?? null,
        payloadJson: params.outboxPayload as Prisma.InputJsonValue,
      },
    });
  }

  // -------------------------------------------------------------------------
  // 1. Appointments (REQUESTED -> CONFIRMED -> COMPLETED / CANCELLED)
  // -------------------------------------------------------------------------

  async listAppointments(actor: AuthenticatedSessionUser) {
    if (actor.role === PlatformRole.PATIENT) {
      return this.prisma.appointment.findMany({
        where: { userId: actor.id },
        orderBy: { scheduledFor: 'asc' },
        select: {
          id: true,
          userId: true,
          facilityName: true,
          clinician: true,
          countryCode: true,
          scheduledFor: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    }

    if (!CLINIC_APPOINTMENT_ROLES.has(actor.role)) {
      throw new ForbiddenException(
        'Role is not authorised to list appointments.',
      );
    }

    return this.prisma.appointment.findMany({
      orderBy: { scheduledFor: 'asc' },
      select: {
        id: true,
        userId: true,
        facilityName: true,
        clinician: true,
        countryCode: true,
        scheduledFor: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async createAppointment(
    actor: AuthenticatedSessionUser,
    input: CreateAppointmentInput,
  ) {
    if (actor.role !== PlatformRole.PATIENT) {
      throw new ForbiddenException(
        'Only authenticated patients may create self-appointments via this endpoint.',
      );
    }

    const facilityName = (input.facilityName ?? '').trim();
    if (!facilityName) {
      throw new BadRequestException('facilityName is required.');
    }

    const countryCode = normalizeCountryCode(input.countryCode);
    const scheduledFor = new Date(input.scheduledFor);
    if (Number.isNaN(scheduledFor.getTime())) {
      throw new BadRequestException('scheduledFor must be a valid ISO date.');
    }

    const clinician = input.clinician?.trim() || null;

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.appointment.create({
        data: {
          userId: actor.id,
          facilityName,
          clinician,
          countryCode,
          scheduledFor,
          status: AppointmentStatus.REQUESTED,
        },
        select: {
          id: true,
          userId: true,
          facilityName: true,
          clinician: true,
          countryCode: true,
          scheduledFor: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      await this.writeAuditAndOutbox(tx, {
        actorUserId: actor.id,
        action: 'APPOINTMENT_REQUESTED',
        resourceType: 'Appointment',
        resourceId: created.id,
        outboxEventType: 'APPOINTMENT_REQUESTED',
        outboxChannel: 'IN_APP',
        recipientUserId: actor.id,
        deduplicationKey: `appt:${created.id}:REQUESTED:${randomUUID()}`,
        metadata: {
          status: created.status,
          countryCode: created.countryCode,
        },
        outboxPayload: {
          appointmentId: created.id,
          status: created.status,
          countryCode: created.countryCode,
        },
      });

      return created;
    });
  }

  async transitionAppointmentStatus(
    actor: AuthenticatedSessionUser,
    appointmentId: string,
    input: TransitionAppointmentInput,
  ) {
    const existing = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
      select: {
        id: true,
        userId: true,
        status: true,
        countryCode: true,
      },
    });
    if (!existing) {
      throw new NotFoundException('Appointment not found.');
    }

    const nextStatus = input.status;
    if (!Object.values(AppointmentStatus).includes(nextStatus)) {
      throw new BadRequestException('Invalid appointment status.');
    }

    if (actor.role === PlatformRole.PATIENT) {
      if (existing.userId !== actor.id) {
        throw new ForbiddenException(
          'Patients may only manage their own appointments.',
        );
      }
      if (nextStatus !== AppointmentStatus.CANCELLED) {
        throw new ForbiddenException(
          'Patients may only cancel their appointment; clinics confirm or complete it.',
        );
      }
    } else if (!CLINIC_APPOINTMENT_ROLES.has(actor.role)) {
      throw new ForbiddenException(
        'Role is not authorised to update appointment status.',
      );
    }

    assertValidTransition(
      'appointment',
      existing.status,
      nextStatus,
      APPOINTMENT_TRANSITIONS,
    );

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.appointment.update({
        where: { id: existing.id },
        data: { status: nextStatus },
        select: {
          id: true,
          userId: true,
          facilityName: true,
          clinician: true,
          countryCode: true,
          scheduledFor: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      await this.writeAuditAndOutbox(tx, {
        actorUserId: actor.id,
        action: `APPOINTMENT_${nextStatus}`,
        resourceType: 'Appointment',
        resourceId: updated.id,
        outboxEventType: `APPOINTMENT_${nextStatus}`,
        outboxChannel: 'IN_APP',
        recipientUserId: updated.userId,
        deduplicationKey: `appt:${updated.id}:${nextStatus}:${randomUUID()}`,
        metadata: {
          previousStatus: existing.status,
          nextStatus,
          countryCode: updated.countryCode,
        },
        outboxPayload: {
          appointmentId: updated.id,
          previousStatus: existing.status,
          nextStatus,
        },
      });

      return updated;
    });
  }

  // -------------------------------------------------------------------------
  // 2. Pharmacy Fulfilment (strict DTO allowlist: MEDICINE allergies ONLY)
  // -------------------------------------------------------------------------

  async listFulfilments(
    actor: AuthenticatedSessionUser,
  ): Promise<PharmacyFulfilmentDto[]> {
    let where: Prisma.PharmacyFulfilmentWhereInput = {};

    if (actor.role === PlatformRole.PHARMACY_VENDOR) {
      const orgIds = await this.getActiveOrganisationIds(actor.id);
      if (orgIds.length === 0) {
        return [];
      }
      where = { pharmacyOrganisationId: { in: orgIds } };
    } else if (!ADMIN_OVERSIGHT_ROLES.has(actor.role)) {
      throw new ForbiddenException(
        'Role is not authorised to access pharmacy fulfilments.',
      );
    }

    const rows = await this.prisma.pharmacyFulfilment.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        prescriptionId: true,
        pharmacyOrganisationId: true,
        status: true,
        batchNumber: true,
        refillDueAt: true,
        externalCourierRef: true,
        allergyConflictFlag: true,
        dispatchedAt: true,
        updatedAt: true,
        prescription: {
          select: {
            id: true,
            medicineName: true,
            dosageSchedule: true,
            courseDays: true,
            countryCode: true,
            status: true,
            patientProfile: {
              select: {
                allergies: {
                  where: { kind: AllergyKind.MEDICINE },
                  select: {
                    allergenName: true,
                    severity: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      prescriptionId: row.prescriptionId,
      pharmacyOrganisationId: row.pharmacyOrganisationId,
      status: row.status,
      batchNumber: row.batchNumber,
      refillDueAt: row.refillDueAt ? row.refillDueAt.toISOString() : null,
      externalCourierRef: row.externalCourierRef,
      allergyConflictFlag: row.allergyConflictFlag,
      dispatchedAt: row.dispatchedAt ? row.dispatchedAt.toISOString() : null,
      updatedAt: row.updatedAt.toISOString(),
      prescription: {
        id: row.prescription.id,
        medicineName: row.prescription.medicineName,
        dosageSchedule: row.prescription.dosageSchedule,
        courseDays: row.prescription.courseDays,
        countryCode: row.prescription.countryCode,
        status: row.prescription.status,
      },
      medicineAllergies: row.prescription.patientProfile.allergies.map((a) => ({
        allergenName: a.allergenName,
        severity: a.severity,
      })),
    }));
  }

  async transitionFulfilmentStatus(
    actor: AuthenticatedSessionUser,
    fulfilmentId: string,
    input: TransitionFulfilmentInput,
  ): Promise<PharmacyFulfilmentDto> {
    if (
      actor.role !== PlatformRole.PHARMACY_VENDOR &&
      !ADMIN_OVERSIGHT_ROLES.has(actor.role)
    ) {
      throw new ForbiddenException(
        'Role is not authorised to update pharmacy fulfilment status.',
      );
    }

    const existing = await this.prisma.pharmacyFulfilment.findUnique({
      where: { id: fulfilmentId },
      select: {
        id: true,
        pharmacyOrganisationId: true,
        status: true,
        prescription: {
          select: {
            patientProfile: { select: { userId: true } },
          },
        },
      },
    });
    if (!existing) {
      throw new NotFoundException('Pharmacy fulfilment not found.');
    }

    if (actor.role === PlatformRole.PHARMACY_VENDOR) {
      const orgIds = await this.getActiveOrganisationIds(actor.id);
      if (
        !existing.pharmacyOrganisationId ||
        !orgIds.includes(existing.pharmacyOrganisationId)
      ) {
        throw new ForbiddenException(
          'Pharmacy vendor may only update fulfilments assigned to their organisation.',
        );
      }
    }

    const nextStatus = input.status;
    if (!Object.values(PharmacyFulfilmentStatus).includes(nextStatus)) {
      throw new BadRequestException('Invalid pharmacy fulfilment status.');
    }

    assertValidTransition(
      'pharmacy fulfilment',
      existing.status,
      nextStatus,
      PHARMACY_FULFILMENT_TRANSITIONS,
    );

    const dispatchedAtUpdate =
      nextStatus === PharmacyFulfilmentStatus.OUT_FOR_DELIVERY ||
      nextStatus === PharmacyFulfilmentStatus.DELIVERED
        ? new Date()
        : undefined;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.pharmacyFulfilment.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          ...(input.batchNumber !== undefined
            ? { batchNumber: input.batchNumber.trim() || null }
            : {}),
          ...(input.externalCourierRef !== undefined
            ? { externalCourierRef: input.externalCourierRef.trim() || null }
            : {}),
          ...(input.allergyConflictFlag !== undefined
            ? { allergyConflictFlag: input.allergyConflictFlag.trim() || null }
            : {}),
          ...(dispatchedAtUpdate ? { dispatchedAt: dispatchedAtUpdate } : {}),
        },
        select: {
          id: true,
          prescriptionId: true,
          pharmacyOrganisationId: true,
          status: true,
          batchNumber: true,
          refillDueAt: true,
          externalCourierRef: true,
          allergyConflictFlag: true,
          dispatchedAt: true,
          updatedAt: true,
          prescription: {
            select: {
              id: true,
              medicineName: true,
              dosageSchedule: true,
              courseDays: true,
              countryCode: true,
              status: true,
              patientProfile: {
                select: {
                  allergies: {
                    where: { kind: AllergyKind.MEDICINE },
                    select: {
                      allergenName: true,
                      severity: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      await this.writeAuditAndOutbox(tx, {
        actorUserId: actor.id,
        organisationId: existing.pharmacyOrganisationId,
        action: `PHARMACY_FULFILMENT_${nextStatus}`,
        resourceType: 'PharmacyFulfilment',
        resourceId: updated.id,
        outboxEventType: `PHARMACY_FULFILMENT_${nextStatus}`,
        outboxChannel: 'IN_APP',
        recipientUserId: existing.prescription.patientProfile.userId,
        deduplicationKey: `pharm:${updated.id}:${nextStatus}:${randomUUID()}`,
        metadata: {
          previousStatus: existing.status,
          nextStatus,
        },
        outboxPayload: {
          fulfilmentId: updated.id,
          previousStatus: existing.status,
          nextStatus,
        },
      });

      return {
        id: updated.id,
        prescriptionId: updated.prescriptionId,
        pharmacyOrganisationId: updated.pharmacyOrganisationId,
        status: updated.status,
        batchNumber: updated.batchNumber,
        refillDueAt: updated.refillDueAt
          ? updated.refillDueAt.toISOString()
          : null,
        externalCourierRef: updated.externalCourierRef,
        allergyConflictFlag: updated.allergyConflictFlag,
        dispatchedAt: updated.dispatchedAt
          ? updated.dispatchedAt.toISOString()
          : null,
        updatedAt: updated.updatedAt.toISOString(),
        prescription: {
          id: updated.prescription.id,
          medicineName: updated.prescription.medicineName,
          dosageSchedule: updated.prescription.dosageSchedule,
          courseDays: updated.prescription.courseDays,
          countryCode: updated.prescription.countryCode,
          status: updated.prescription.status,
        },
        medicineAllergies: updated.prescription.patientProfile.allergies.map(
          (a) => ({
            allergenName: a.allergenName,
            severity: a.severity,
          }),
        ),
      };
    });
  }

  // -------------------------------------------------------------------------
  // 3. Mobility & Helpful Hands (OD-P4-03: non-clinical only, zero PHI)
  // -------------------------------------------------------------------------

  private toMobilityDto(row: {
    id: string;
    serviceType: MobilityServiceType;
    countryCode: string;
    pickupSummary: string;
    destinationSummary: string;
    status: MobilityDispatchStatus;
    externalPartnerRef: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): MobilityOrderLogisticsDto {
    return {
      id: row.id,
      serviceType: row.serviceType,
      countryCode: row.countryCode,
      pickupSummary: row.pickupSummary,
      destinationSummary: row.destinationSummary,
      status: row.status,
      externalPartnerRef: row.externalPartnerRef,
      nonClinicalNotice: NON_CLINICAL_MOBILITY_NOTICE,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async createMobilityOrder(
    actor: AuthenticatedSessionUser,
    input: CreateMobilityOrderInput,
  ): Promise<MobilityOrderLogisticsDto> {
    if (actor.role !== PlatformRole.PATIENT) {
      throw new ForbiddenException(
        'Only authenticated patients may create mobility requests via this endpoint.',
      );
    }

    // OD-P4-03: Strictly reject AMBULANCE — non-clinical transport & helpful hands only.
    if (
      input.serviceType !== MobilityServiceType.WHEELCHAIR_CAR &&
      input.serviceType !== MobilityServiceType.HELPFUL_HANDS
    ) {
      throw new BadRequestException(
        'Only WHEELCHAIR_CAR and HELPFUL_HANDS are permitted. AMBULANCE dispatch is strictly prohibited under OD-P4-03.',
      );
    }

    const countryCode = normalizeCountryCode(input.countryCode);
    const pickupSummary = (input.pickupSummary ?? '').trim();
    const destinationSummary = (input.destinationSummary ?? '').trim();
    if (!pickupSummary || !destinationSummary) {
      throw new BadRequestException(
        'pickupSummary and destinationSummary are required.',
      );
    }

    const profile = await this.prisma.patientProfile.findUnique({
      where: { userId: actor.id },
      select: { id: true },
    });
    if (!profile) {
      throw new NotFoundException('Patient profile not found.');
    }

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.mobilityDispatchOrder.create({
        data: {
          patientProfileId: profile.id,
          serviceType: input.serviceType as MobilityServiceType,
          countryCode,
          pickupSummary,
          destinationSummary,
          status: MobilityDispatchStatus.REQUESTED,
        },
        select: {
          id: true,
          serviceType: true,
          countryCode: true,
          pickupSummary: true,
          destinationSummary: true,
          status: true,
          externalPartnerRef: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      await this.writeAuditAndOutbox(tx, {
        actorUserId: actor.id,
        action: 'MOBILITY_ORDER_REQUESTED',
        resourceType: 'MobilityDispatchOrder',
        resourceId: created.id,
        outboxEventType: 'MOBILITY_ORDER_REQUESTED',
        outboxChannel: 'IN_APP',
        recipientUserId: actor.id,
        deduplicationKey: `mob:${created.id}:REQUESTED:${randomUUID()}`,
        metadata: {
          serviceType: created.serviceType,
          status: created.status,
          countryCode: created.countryCode,
        },
        outboxPayload: {
          orderId: created.id,
          serviceType: created.serviceType,
          status: created.status,
          nonClinicalNotice: NON_CLINICAL_MOBILITY_NOTICE,
        },
      });

      return this.toMobilityDto(created);
    });
  }

  async listMobilityOrders(
    actor: AuthenticatedSessionUser,
  ): Promise<MobilityOrderLogisticsDto[]> {
    let where: Prisma.MobilityDispatchOrderWhereInput = {};

    if (actor.role === PlatformRole.PATIENT) {
      const profile = await this.prisma.patientProfile.findUnique({
        where: { userId: actor.id },
        select: { id: true },
      });
      if (!profile) {
        return [];
      }
      where = { patientProfileId: profile.id };
    } else if (actor.role === PlatformRole.MOBILITY_VENDOR) {
      const orgIds = await this.getActiveOrganisationIds(actor.id);
      if (orgIds.length === 0) {
        return [];
      }
      where = { mobilityOrganisationId: { in: orgIds } };
    } else if (!ADMIN_OVERSIGHT_ROLES.has(actor.role)) {
      throw new ForbiddenException(
        'Role is not authorised to access mobility orders.',
      );
    }

    const rows = await this.prisma.mobilityDispatchOrder.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        serviceType: true,
        countryCode: true,
        pickupSummary: true,
        destinationSummary: true,
        status: true,
        externalPartnerRef: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return rows.map((row) => this.toMobilityDto(row));
  }

  async transitionMobilityOrderStatus(
    actor: AuthenticatedSessionUser,
    orderId: string,
    input: TransitionMobilityOrderInput,
  ): Promise<MobilityOrderLogisticsDto> {
    const existing = await this.prisma.mobilityDispatchOrder.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        patientProfileId: true,
        mobilityOrganisationId: true,
        status: true,
        serviceType: true,
        countryCode: true,
      },
    });
    if (!existing) {
      throw new NotFoundException('Mobility order not found.');
    }

    const nextStatus = input.status;
    if (!Object.values(MobilityDispatchStatus).includes(nextStatus)) {
      throw new BadRequestException('Invalid mobility order status.');
    }

    const profile = await this.prisma.patientProfile.findUnique({
      where: { id: existing.patientProfileId },
      select: { userId: true },
    });

    if (actor.role === PlatformRole.PATIENT) {
      if (!profile || profile.userId !== actor.id) {
        throw new ForbiddenException(
          'Patients may only manage their own mobility requests.',
        );
      }
      if (nextStatus !== MobilityDispatchStatus.CANCELLED) {
        throw new ForbiddenException(
          'Patients may only cancel their mobility request.',
        );
      }
    } else if (actor.role === PlatformRole.MOBILITY_VENDOR) {
      const orgIds = await this.getActiveOrganisationIds(actor.id);
      if (
        !existing.mobilityOrganisationId ||
        !orgIds.includes(existing.mobilityOrganisationId)
      ) {
        throw new ForbiddenException(
          'Mobility vendor may only update orders assigned to their organisation.',
        );
      }
    } else if (!ADMIN_OVERSIGHT_ROLES.has(actor.role)) {
      throw new ForbiddenException(
        'Role is not authorised to update mobility order status.',
      );
    }

    assertValidTransition(
      'mobility order',
      existing.status,
      nextStatus,
      MOBILITY_ORDER_TRANSITIONS,
    );

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.mobilityDispatchOrder.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          ...(input.externalPartnerRef !== undefined
            ? { externalPartnerRef: input.externalPartnerRef.trim() || null }
            : {}),
        },
        select: {
          id: true,
          serviceType: true,
          countryCode: true,
          pickupSummary: true,
          destinationSummary: true,
          status: true,
          externalPartnerRef: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      await this.writeAuditAndOutbox(tx, {
        actorUserId: actor.id,
        organisationId: existing.mobilityOrganisationId,
        action: `MOBILITY_ORDER_${nextStatus}`,
        resourceType: 'MobilityDispatchOrder',
        resourceId: updated.id,
        outboxEventType: `MOBILITY_ORDER_${nextStatus}`,
        outboxChannel: 'IN_APP',
        recipientUserId: profile?.userId ?? null,
        deduplicationKey: `mob:${updated.id}:${nextStatus}:${randomUUID()}`,
        metadata: {
          previousStatus: existing.status,
          nextStatus,
          serviceType: existing.serviceType,
        },
        outboxPayload: {
          orderId: updated.id,
          previousStatus: existing.status,
          nextStatus,
          nonClinicalNotice: NON_CLINICAL_MOBILITY_NOTICE,
        },
      });

      return this.toMobilityDto(updated);
    });
  }
}
