import { Controller, Get } from '@nestjs/common';
import { MobilityServiceType } from '@prisma/client';
import { AuditService } from '../audit/audit.service';

@Controller('care-network')
export class CareNetworkController {
  constructor(private readonly auditService: AuditService) {}

  @Get('overview')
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
    };
  }
}
