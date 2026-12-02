import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import {
  MobilityServiceType,
  PlatformRole,
  RefillStatus,
  SchemeReviewStatus,
} from '@prisma/client';
import { CareNetworkService } from '../dist/care-network/care-network.service.js';
import { PLATFORM_ROLES_REGISTRY, RolesGuard } from '../dist/rbac/roles.js';
import { SchemesService } from '../dist/schemes/schemes.service.js';

test('PLATFORM_ROLES_REGISTRY defines all 15 distinct RBAC roles', () => {
  assert.equal(PLATFORM_ROLES_REGISTRY.length, 15);
  const unique = new Set(PLATFORM_ROLES_REGISTRY.map((entry) => entry.role));
  assert.equal(unique.size, 15);
});

test('RolesGuard fails closed when session role is missing or unauthorized', () => {
  const reflector = {
    getAllAndOverride: () => [PlatformRole.SUPER_ADMIN, PlatformRole.COMPLIANCE_ADMIN],
  };
  const guard = new RolesGuard(reflector);

  assert.throws(
    () =>
      guard.canActivate({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({ getRequest: () => ({}) }),
      }),
    ForbiddenException,
  );

  assert.throws(
    () =>
      guard.canActivate({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({ user: { role: PlatformRole.PATIENT } }),
        }),
      }),
    ForbiddenException,
  );

  assert.equal(
    guard.canActivate({
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: PlatformRole.COMPLIANCE_ADMIN } }),
      }),
    }),
    true,
  );
});

test('SchemesService rejects spoofed/insecure URLs and manages PENDING_REVIEW -> VERIFIED_OFFICIAL workflow', async () => {
  const service = new SchemesService();

  assert.equal(service.extractAccreditedGovernmentDomain('http://www.nhs.uk/'), null);
  assert.equal(
    service.extractAccreditedGovernmentDomain('https://evil.gov.example.com/scheme'),
    null,
  );
  assert.equal(
    service.extractAccreditedGovernmentDomain('https://www.nhs.uk/healthy-start'),
    'www.nhs.uk',
  );

  assert.throws(
    () =>
      service.queueDiscoveredScheme({
        countryCode: 'GB',
        schemeName: 'Spoof Scheme',
        regionLabel: 'UK',
        eligibilitySummary: 'All',
        benefitsSummary: 'Test',
        enrollmentWindow: 'Open',
        officialSourceUrl: 'https://nhs.uk.attacker.com/',
      }),
    BadRequestException,
  );

  const queued = service.queueDiscoveredScheme({
    countryCode: 'gb',
    schemeName: 'NHS Health Check',
    regionLabel: 'England',
    eligibilitySummary: 'Adults aged 40-74',
    benefitsSummary: 'Free cardiovascular check',
    enrollmentWindow: 'Open year-round',
    officialSourceUrl: 'https://www.nhs.uk/conditions/nhs-health-check/',
  });

  assert.equal(queued.countryCode, 'GB');
  assert.equal(queued.officialDomain, 'www.nhs.uk');
  assert.equal(queued.reviewStatus, SchemeReviewStatus.PENDING_REVIEW);

  // Must not appear in end-user verified list before review approval
  const beforeApprove = await service.listVerifiedSchemes('GB');
  assert.equal(beforeApprove.some((s) => s.id === queued.id), false);

  const verified = service.reviewScheme(queued.id, 'VERIFIED_OFFICIAL');
  assert.equal(verified.reviewStatus, SchemeReviewStatus.VERIFIED_OFFICIAL);

  const afterApprove = await service.listVerifiedSchemes('GB');
  assert.equal(afterApprove.some((s) => s.id === queued.id), true);

  assert.throws(
    () => service.reviewScheme('missing-id', 'REJECTED'),
    NotFoundException,
  );
});

test('CareNetworkService handles pharmacy refills with simultaneous doctor notification and mobility dispatch', () => {
  const service = new CareNetworkService();

  const items = service.listPharmacyItems('supplement');
  assert.equal(items.length, 2);

  const refill = service.approveRefill({
    medicationLabel: 'Maintenance Rx (30d)',
    approvedByRole: 'FAMILY_CARER',
    assignedFamilyDoctor: 'Dr. Finlay Partner GP',
  });
  assert.equal(refill.status, RefillStatus.APPROVED_DISPATCHED);
  assert.equal(refill.pharmacyDispatchQueued, true);
  assert.equal(refill.doctorNotifiedSimultaneously, true);
  assert.equal(refill.notifiedDoctorName, 'Dr. Finlay Partner GP');

  const dispatch = service.createMobilityDispatch({
    serviceType: MobilityServiceType.AMBULANCE,
    countryCode: 'ae',
    pickupSummary: 'Downtown Dubai',
    destinationSummary: 'Partner Hospital',
    notifyFamilyDoctor: true,
  });
  assert.equal(dispatch.countryCode, 'AE');
  assert.equal(dispatch.serviceType, MobilityServiceType.AMBULANCE);
  assert.equal(dispatch.status, 'REQUESTED');
});
