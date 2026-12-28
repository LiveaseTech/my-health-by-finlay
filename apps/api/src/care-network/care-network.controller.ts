import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { MobilityServiceType } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { TempDisabledPendingPersistence } from '../auth/auth.decorators';
import {
  ApproveRefillDto,
  AssignFamilyDoctorDto,
  CareNetworkService,
  CreateMobilityRequestDto,
} from './care-network.service';

@Controller('care-network')
export class CareNetworkController {
  constructor(
    private readonly careNetworkService: CareNetworkService,
    private readonly auditService: AuditService,
  ) {}

  @Get('overview')
  @TempDisabledPendingPersistence()
  getCareNetworkOverview() {
    this.auditService.recordEvent({
      action: 'CARE_NETWORK_OVERVIEW_READ',
      resourceType: 'CareNetworkCatalog',
    });

    return {
      familyDoctorSupport: {
        assignmentSupported: true,
        emergencyAlertHookReady: true,
        simultaneousRefillDoctorAlert: true,
      },
      pharmacyAndRefillLoop: {
        supportsRxValidation: true,
        supportsSupplements: true,
        carerApprovalSupported: true,
        onlineOrderPaymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
      },
      mobilityAndHelpfulHands: {
        supportedTypes: [
          MobilityServiceType.AMBULANCE,
          MobilityServiceType.WHEELCHAIR_CAR,
          MobilityServiceType.HELPFUL_HANDS,
        ],
        onlineRidePaymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
      },
      recentActivity: this.careNetworkService.listPartnerActivitySummary(),
    };
  }

  @Get('pharmacy/items')
  @TempDisabledPendingPersistence()
  listPharmacyItems(@Query('q') query?: string) {
    const items = this.careNetworkService.listPharmacyItems(query);
    return {
      count: items.length,
      paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
      items,
    };
  }

  @Post('pharmacy/refills/approve')
  @TempDisabledPendingPersistence()
  approveRefill(@Body() body: ApproveRefillDto) {
    const dispatch = this.careNetworkService.approveRefill(body);
    this.auditService.recordEvent({
      action: 'PHARMACY_REFILL_APPROVED_AND_DOCTOR_NOTIFIED',
      resourceType: 'MedicationRefillCycle',
      resourceId: dispatch.id,
      metadata: {
        doctorNotified: dispatch.doctorNotifiedSimultaneously,
        pharmacyQueued: dispatch.pharmacyDispatchQueued,
      },
    });
    return dispatch;
  }

  @Post('family-doctor')
  @TempDisabledPendingPersistence()
  assignFamilyDoctor(@Body() body: AssignFamilyDoctorDto) {
    this.auditService.recordEvent({
      action: 'FAMILY_DOCTOR_ASSIGNED',
      resourceType: 'FamilyDoctorAssignment',
      resourceId: body.clinicianName,
      metadata: {
        countryCode: body.countryCode.toUpperCase(),
      },
    });
    return {
      assigned: true,
      clinicianName: body.clinicianName,
      specialty: body.specialty,
      countryCode: body.countryCode.toUpperCase(),
      emergencyAlertsOn: true,
      refillAlertsOn: true,
    };
  }

  @Post('mobility/requests')
  @TempDisabledPendingPersistence()
  requestMobilityDispatch(@Body() body: CreateMobilityRequestDto) {
    const requestRecord = this.careNetworkService.createMobilityDispatch(body);
    this.auditService.recordEvent({
      action: 'MOBILITY_DISPATCH_REQUESTED',
      resourceType: 'MobilityDispatchRequest',
      resourceId: requestRecord.id,
      metadata: {
        serviceType: requestRecord.serviceType,
        notifyFamilyDoctor: requestRecord.notifyFamilyDoctor,
      },
    });
    return {
      dispatch: requestRecord,
      paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
    };
  }
}
