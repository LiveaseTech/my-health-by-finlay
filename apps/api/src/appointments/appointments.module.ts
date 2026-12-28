import { Body, Controller, Get, Module, Post } from '@nestjs/common';
import { AppointmentStatus } from '@prisma/client';
import {
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { AuditService } from '../audit/audit.service';
import { TempDisabledPendingPersistence } from '../auth/auth.decorators';

export class CreateAppointmentDto {
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  facilityName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  clinician?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode!: string;

  @IsIn(['IN_CLINIC', 'VIDEO_TELEHEALTH'])
  consultationMode!: 'IN_CLINIC' | 'VIDEO_TELEHEALTH';

  @IsString()
  @MinLength(4)
  @MaxLength(80)
  slotLabel!: string;
}

export interface AppointmentSummary {
  id: string;
  facilityName: string;
  clinician: string | null;
  countryCode: string;
  consultationMode: string;
  slotLabel: string;
  status: AppointmentStatus;
  createdAt: string;
}

@Controller('appointments')
export class AppointmentsController {
  private readonly appointmentsStore: AppointmentSummary[] = [];

  constructor(private readonly auditService: AuditService) {}

  @Get()
  @TempDisabledPendingPersistence()
  listAppointments() {
    this.auditService.recordEvent({
      action: 'APPOINTMENTS_LISTED',
      resourceType: 'Appointment',
    });
    return {
      count: this.appointmentsStore.length,
      appointments: this.appointmentsStore,
    };
  }

  @Post()
  @TempDisabledPendingPersistence()
  requestAppointment(@Body() body: CreateAppointmentDto) {
    const record: AppointmentSummary = {
      id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      facilityName: body.facilityName.trim(),
      clinician: body.clinician?.trim() || null,
      countryCode: body.countryCode.trim().toUpperCase(),
      consultationMode: body.consultationMode,
      slotLabel: body.slotLabel.trim(),
      status: AppointmentStatus.REQUESTED,
      createdAt: new Date().toISOString(),
    };
    this.appointmentsStore.unshift(record);

    this.auditService.recordEvent({
      action: 'APPOINTMENT_REQUESTED',
      resourceType: 'Appointment',
      resourceId: record.id,
      metadata: {
        countryCode: record.countryCode,
        mode: record.consultationMode,
      },
    });

    return {
      confirmationTitle: 'All Set!',
      confirmationSubtitle: 'Your health journey continues.',
      appointment: record,
    };
  }
}

@Module({
  controllers: [AppointmentsController],
})
export class AppointmentsModule {}
