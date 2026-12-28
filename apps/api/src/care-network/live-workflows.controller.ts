import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { PlatformRole } from '@prisma/client';
import type { Request } from 'express';
import type { AuthenticatedSessionUser } from '../auth/auth.controller';
import { RequireRoles } from '../rbac/roles';
import {
  type CreateAppointmentInput,
  type CreateMobilityOrderInput,
  LiveWorkflowsService,
  type TransitionAppointmentInput,
  type TransitionFulfilmentInput,
  type TransitionMobilityOrderInput,
} from './live-workflows.service';

type AuthedRequest = Request & { user: AuthenticatedSessionUser };

@Controller('workflows')
export class LiveWorkflowsController {
  constructor(private readonly liveWorkflows: LiveWorkflowsService) {}

  // -------------------------------------------------------------------------
  // Appointments
  // -------------------------------------------------------------------------

  @Get('appointments')
  @RequireRoles(
    PlatformRole.PATIENT,
    PlatformRole.CLINICIAN,
    PlatformRole.CLINICAL_ASSISTANT,
    PlatformRole.HOSPITAL_ADMIN,
    PlatformRole.INDEPENDENT_PRACTITIONER,
    PlatformRole.OPS_ADMIN,
    PlatformRole.SUPER_ADMIN,
  )
  listAppointments(@Req() req: AuthedRequest) {
    return this.liveWorkflows.listAppointments(req.user);
  }

  @Post('appointments')
  @RequireRoles(PlatformRole.PATIENT)
  createAppointment(
    @Req() req: AuthedRequest,
    @Body() body: CreateAppointmentInput,
  ) {
    return this.liveWorkflows.createAppointment(req.user, body);
  }

  @Patch('appointments/:id/status')
  @RequireRoles(
    PlatformRole.PATIENT,
    PlatformRole.CLINICIAN,
    PlatformRole.CLINICAL_ASSISTANT,
    PlatformRole.HOSPITAL_ADMIN,
    PlatformRole.INDEPENDENT_PRACTITIONER,
    PlatformRole.OPS_ADMIN,
    PlatformRole.SUPER_ADMIN,
  )
  transitionAppointmentStatus(
    @Req() req: AuthedRequest,
    @Param('id') id: string,
    @Body() body: TransitionAppointmentInput,
  ) {
    return this.liveWorkflows.transitionAppointmentStatus(req.user, id, body);
  }

  // -------------------------------------------------------------------------
  // Pharmacy Fulfilment (strict DTO allowlist: MEDICINE allergies ONLY)
  // -------------------------------------------------------------------------

  @Get('pharmacy/fulfilments')
  @RequireRoles(
    PlatformRole.PHARMACY_VENDOR,
    PlatformRole.OPS_ADMIN,
    PlatformRole.SUPER_ADMIN,
  )
  listFulfilments(@Req() req: AuthedRequest) {
    return this.liveWorkflows.listFulfilments(req.user);
  }

  @Patch('pharmacy/fulfilments/:id/status')
  @RequireRoles(
    PlatformRole.PHARMACY_VENDOR,
    PlatformRole.OPS_ADMIN,
    PlatformRole.SUPER_ADMIN,
  )
  transitionFulfilmentStatus(
    @Req() req: AuthedRequest,
    @Param('id') id: string,
    @Body() body: TransitionFulfilmentInput,
  ) {
    return this.liveWorkflows.transitionFulfilmentStatus(req.user, id, body);
  }

  // -------------------------------------------------------------------------
  // Mobility & Helpful Hands (OD-P4-03: non-clinical only, zero PHI)
  // -------------------------------------------------------------------------

  @Get('mobility/orders')
  @RequireRoles(
    PlatformRole.PATIENT,
    PlatformRole.MOBILITY_VENDOR,
    PlatformRole.OPS_ADMIN,
    PlatformRole.SUPER_ADMIN,
  )
  listMobilityOrders(@Req() req: AuthedRequest) {
    return this.liveWorkflows.listMobilityOrders(req.user);
  }

  @Post('mobility/orders')
  @RequireRoles(PlatformRole.PATIENT)
  createMobilityOrder(
    @Req() req: AuthedRequest,
    @Body() body: CreateMobilityOrderInput,
  ) {
    return this.liveWorkflows.createMobilityOrder(req.user, body);
  }

  @Patch('mobility/orders/:id/status')
  @RequireRoles(
    PlatformRole.PATIENT,
    PlatformRole.MOBILITY_VENDOR,
    PlatformRole.OPS_ADMIN,
    PlatformRole.SUPER_ADMIN,
  )
  transitionMobilityOrderStatus(
    @Req() req: AuthedRequest,
    @Param('id') id: string,
    @Body() body: TransitionMobilityOrderInput,
  ) {
    return this.liveWorkflows.transitionMobilityOrderStatus(req.user, id, body);
  }
}
