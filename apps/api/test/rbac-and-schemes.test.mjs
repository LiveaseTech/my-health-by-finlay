import assert from 'node:assert/strict';
import test from 'node:test';
import { ForbiddenException, BadRequestException } from '@nestjs/common';
import { PlatformRole, SchemeReviewStatus } from '@prisma/client';
import { Reflector } from '@nestjs/core';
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

  const missingRoleContext = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({}),
    }),
  };
  assert.throws(() => guard.canActivate(missingRoleContext), ForbiddenException);

  const patientContext = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user: { role: PlatformRole.PATIENT } }),
    }),
  };
  assert.throws(() => guard.canActivate(patientContext), ForbiddenException);

  const complianceContext = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user: { role: PlatformRole.COMPLIANCE_ADMIN } }),
    }),
  };
  assert.equal(guard.canActivate(complianceContext), true);
});

test('SchemesService rejects spoofed or insecure URLs and queues valid official URLs as PENDING_REVIEW', () => {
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
});
