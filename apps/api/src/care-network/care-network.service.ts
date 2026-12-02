import { Injectable } from '@nestjs/common';
import { MobilityServiceType, RefillStatus } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class AssignFamilyDoctorDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  clinicianName!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  specialty!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode!: string;
}

export class ApproveRefillDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  medicationLabel!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  approvedByRole!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  assignedFamilyDoctor?: string;
}

export class CreateMobilityRequestDto {
  @IsEnum(MobilityServiceType)
  serviceType!: MobilityServiceType;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  pickupSummary!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  destinationSummary!: string;

  @IsBoolean()
  notifyFamilyDoctor!: boolean;
}

export interface PharmacyCatalogItem {
  id: string;
  name: string;
  category: 'OTC Supplement' | 'Prescription Refill Item';
  packSize: string;
  requiresRx: boolean;
}

export interface RefillDispatchRecord {
  id: string;
  medicationLabel: string;
  approvedByRole: string;
  status: RefillStatus;
  pharmacyDispatchQueued: boolean;
  doctorNotifiedSimultaneously: boolean;
  notifiedDoctorName: string | null;
  approvedAt: string;
}

export interface MobilityDispatchRecord {
  id: string;
  serviceType: MobilityServiceType;
  countryCode: string;
  pickupSummary: string;
  destinationSummary: string;
  notifyFamilyDoctor: boolean;
  status: 'REQUESTED';
  createdAt: string;
}

const PHARMACY_CATALOG: PharmacyCatalogItem[] = [
  {
    id: 'rx-maintenance',
    name: 'Daily Maintenance Prescription (Doctor-Verified Refill)',
    category: 'Prescription Refill Item',
    packSize: '30-Day Supply',
    requiresRx: true,
  },
  {
    id: 'otc-vitd3',
    name: 'Vitamin D3 + Daily Wellness Supplement',
    category: 'OTC Supplement',
    packSize: '60 Capsules',
    requiresRx: false,
  },
  {
    id: 'otc-ors',
    name: 'Electrolyte Hydration & Recovery Pack',
    category: 'OTC Supplement',
    packSize: '20 Sachets',
    requiresRx: false,
  },
];

@Injectable()
export class CareNetworkService {
  private readonly refillEvents: RefillDispatchRecord[] = [];
  private readonly mobilityRequests: MobilityDispatchRecord[] = [];

  listPharmacyItems(query?: string): PharmacyCatalogItem[] {
    const q = query?.trim().toLowerCase();
    if (!q) {
      return PHARMACY_CATALOG;
    }
    return PHARMACY_CATALOG.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }

  approveRefill(input: ApproveRefillDto): RefillDispatchRecord {
    const doctorName = input.assignedFamilyDoctor?.trim() || null;
    const record: RefillDispatchRecord = {
      id: `refill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      medicationLabel: input.medicationLabel.trim(),
      approvedByRole: input.approvedByRole.trim(),
      status: RefillStatus.APPROVED_DISPATCHED,
      pharmacyDispatchQueued: true,
      doctorNotifiedSimultaneously: Boolean(doctorName),
      notifiedDoctorName: doctorName,
      approvedAt: new Date().toISOString(),
    };
    this.refillEvents.unshift(record);
    return record;
  }

  createMobilityDispatch(input: CreateMobilityRequestDto): MobilityDispatchRecord {
    const record: MobilityDispatchRecord = {
      id: `mob-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      serviceType: input.serviceType,
      countryCode: input.countryCode.trim().toUpperCase(),
      pickupSummary: input.pickupSummary.trim(),
      destinationSummary: input.destinationSummary.trim(),
      notifyFamilyDoctor: input.notifyFamilyDoctor,
      status: 'REQUESTED',
      createdAt: new Date().toISOString(),
    };
    this.mobilityRequests.unshift(record);
    return record;
  }

  listPartnerActivitySummary() {
    return {
      refillDispatches: this.refillEvents.slice(0, 20),
      mobilityDispatches: this.mobilityRequests.slice(0, 20),
    };
  }
}
