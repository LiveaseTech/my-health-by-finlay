import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ForbiddenException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlatformRole } from '@prisma/client';
import { AppointmentsController } from '../dist/appointments/appointments.module.js';
import { AuditController } from '../dist/audit/audit.controller.js';
import { AuthController } from '../dist/auth/auth.controller.js';
import {
  IS_AUTHENTICATED_SELF_KEY,
  IS_PUBLIC_KEY,
  IS_TEMP_DISABLED_KEY,
} from '../dist/auth/auth.decorators.js';
import { AuthVerificationService } from '../dist/auth/auth-verification.service.js';
import { FirebaseAuthGuard } from '../dist/auth/firebase-auth.guard.js';
import { BillingController } from '../dist/billing/billing.controller.js';
import { CareNetworkController } from '../dist/care-network/care-network.controller.js';
import { LiveWorkflowsController } from '../dist/care-network/live-workflows.controller.js';
import { FamilyController } from '../dist/family/family.module.js';
import { GovernanceController } from '../dist/governance/governance.controller.js';
import { HealthController } from '../dist/health/health.controller.js';
import { IdentityController } from '../dist/identity/identity.controller.js';
import { ROLES_METADATA_KEY, RolesGuard } from '../dist/rbac/roles.js';
import { RecordsController } from '../dist/records/records.module.js';
import { SchemesController } from '../dist/schemes/schemes.controller.js';

function makeContext(handler, controllerClass, req) {
  return {
    getHandler: () => handler,
    getClass: () => controllerClass,
    switchToHttp: () => ({ getRequest: () => req }),
  };
}

test('Wave 2 Stage 1: FirebaseAuthGuard allows @Public(), returns 503 on temp-disabled, fails closed on protected', async () => {
  const reflector = new Reflector();
  const authVerification = new AuthVerificationService();
  const guard = new FirebaseAuthGuard(reflector, authVerification);

  // @Public() allowed without token
  const pubCtx = makeContext(HealthController.prototype.getHealth, HealthController, {
    headers: {},
  });
  assert.equal(await guard.canActivate(pubCtx), true);

  // @TempDisabledPendingPersistence() returns 503 even with a pre-attached user
  const disabledCtx = makeContext(RecordsController.prototype.listRecords, RecordsController, {
    headers: {},
    user: { id: 'u1', role: PlatformRole.PATIENT, countryCode: 'AE' },
  });
  await assert.rejects(() => guard.canActivate(disabledCtx), ServiceUnavailableException);

  // Protected route fails closed without token
  const unauthCtx = makeContext(AuthController.prototype.getSession, AuthController, {
    headers: {},
  });
  await assert.rejects(() => guard.canActivate(unauthCtx), UnauthorizedException);

  // Protected route binds request.user on verified token
  authVerification.registerVerifier({
    async verifyIdToken() {
      return {
        id: 'verified-uid',
        role: PlatformRole.COMPLIANCE_ADMIN,
        countryCode: 'GB',
      };
    },
  });
  const req = { headers: { authorization: 'Bearer valid.jwt' } };
  const authedCtx = makeContext(AuditController.prototype.getRecentLogs, AuditController, req);
  assert.equal(await guard.canActivate(authedCtx), true);
  assert.equal(req.user.id, 'verified-uid');
  assert.equal(req.user.role, PlatformRole.COMPLIANCE_ADMIN);
});

test('Wave 2 Stage 1: RolesGuard is default-deny on unclassified routes and enforces @AuthenticatedSelf() / @RequireRoles()', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);

  // Unclassified route MUST be denied (fail-closed)
  function unclassifiedHandler() {}
  class DummyController {}
  const unclassifiedCtx = makeContext(unclassifiedHandler, DummyController, {
    user: { id: 'u1', role: PlatformRole.SUPER_ADMIN },
  });
  assert.throws(() => guard.canActivate(unclassifiedCtx), ForbiddenException);

  // @Public() passes
  assert.equal(
    guard.canActivate(makeContext(HealthController.prototype.getHealth, HealthController, {})),
    true,
  );

  // @AuthenticatedSelf() requires verified user
  assert.throws(
    () => guard.canActivate(makeContext(AuthController.prototype.getSession, AuthController, {})),
    ForbiddenException,
  );
  assert.equal(
    guard.canActivate(
      makeContext(AuthController.prototype.getSession, AuthController, {
        user: { id: 'p1', role: PlatformRole.PATIENT },
      }),
    ),
    true,
  );

  // @RequireRoles enforces role
  assert.throws(
    () =>
      guard.canActivate(
        makeContext(AuditController.prototype.getRecentLogs, AuditController, {
          user: { id: 'p1', role: PlatformRole.PATIENT },
        }),
      ),
    ForbiddenException,
  );
  assert.equal(
    guard.canActivate(
      makeContext(AuditController.prototype.getRecentLogs, AuditController, {
        user: { id: 'c1', role: PlatformRole.COMPLIANCE_ADMIN },
      }),
    ),
    true,
  );

  // @TempDisabledPendingPersistence denied in RolesGuard too (defense in depth)
  assert.throws(
    () =>
      guard.canActivate(
        makeContext(RecordsController.prototype.listRecords, RecordsController, {
          user: { id: 'p1', role: PlatformRole.PATIENT },
        }),
      ),
    ForbiddenException,
  );
});

test('Wave 2 Stage 1: all 35 API endpoints have exactly one explicit security classification', () => {
  const reflector = new Reflector();
  const allRoutes = [
    [HealthController, 'getHealth'],
    [HealthController, 'getReadiness'],
    [AuthController, 'getAuthProvidersStatus'],
    [AuthController, 'getSession'],
    [IdentityController, 'listCountries'],
    [IdentityController, 'getCountryMethods'],
    [BillingController, 'getBillingStatus'],
    [BillingController, 'getMonetizationRoadmap'],
    [BillingController, 'getCheckoutDisabled'],
    [GovernanceController, 'listGovernanceRoles'],
    [SchemesController, 'listVerifiedSchemes'],
    [SchemesController, 'getReviewQueue'],
    [SchemesController, 'submitDiscoveredScheme'],
    [SchemesController, 'scanOfficialPortal'],
    [SchemesController, 'reviewScheme'],
    [AuditController, 'getRecentLogs'],
    [RecordsController, 'listRecords'],
    [RecordsController, 'createEncryptedUploadIntent'],
    [AppointmentsController, 'listAppointments'],
    [AppointmentsController, 'requestAppointment'],
    [FamilyController, 'listFamilyMembers'],
    [FamilyController, 'addFamilyMember'],
    [CareNetworkController, 'getCareNetworkOverview'],
    [CareNetworkController, 'listPharmacyItems'],
    [CareNetworkController, 'approveRefill'],
    [CareNetworkController, 'assignFamilyDoctor'],
    [CareNetworkController, 'requestMobilityDispatch'],
    [LiveWorkflowsController, 'listAppointments'],
    [LiveWorkflowsController, 'createAppointment'],
    [LiveWorkflowsController, 'transitionAppointmentStatus'],
    [LiveWorkflowsController, 'listFulfilments'],
    [LiveWorkflowsController, 'transitionFulfilmentStatus'],
    [LiveWorkflowsController, 'listMobilityOrders'],
    [LiveWorkflowsController, 'createMobilityOrder'],
    [LiveWorkflowsController, 'transitionMobilityOrderStatus'],
  ];

  assert.equal(allRoutes.length, 35);
  let pubCount = 0;
  let selfCount = 0;
  let roleCount = 0;
  let tempDisabledCount = 0;

  for (const [ControllerClass, methodName] of allRoutes) {
    const handler = ControllerClass.prototype[methodName];
    assert.equal(typeof handler, 'function', `Missing handler ${ControllerClass.name}.${methodName}`);
    const isPublic = reflector.get(IS_PUBLIC_KEY, handler) === true;
    const isSelf = reflector.get(IS_AUTHENTICATED_SELF_KEY, handler) === true;
    const isTemp = reflector.get(IS_TEMP_DISABLED_KEY, handler) === true;
    const roles = reflector.get(ROLES_METADATA_KEY, handler);
    const hasRoles = Array.isArray(roles) && roles.length > 0;

    const classifications = [isPublic, isSelf, isTemp, hasRoles].filter(Boolean).length;
    assert.equal(
      classifications,
      1,
      `Handler ${ControllerClass.name}.${methodName} must have exactly 1 security classification, got ${classifications}`,
    );

    if (isPublic) pubCount++;
    if (isSelf) selfCount++;
    if (hasRoles) roleCount++;
    if (isTemp) tempDisabledCount++;
  }

  assert.equal(pubCount, 10);
  assert.equal(selfCount, 1);
  assert.equal(roleCount, 13);
  assert.equal(tempDisabledCount, 11);
});
