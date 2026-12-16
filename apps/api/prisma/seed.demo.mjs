import { PrismaClient } from '@prisma/client';
import {
  CANONICAL_PERMISSIONS,
  CANONICAL_ROLE_CATALOGUE,
} from '@finlay/shared-domain';

const IDS = {
  orgHospital: '10000000-0000-4000-8000-000000000001',
  orgPharmacy: '10000000-0000-4000-8000-000000000002',
  orgMobility: '10000000-0000-4000-8000-000000000003',
  orgIndependent: '10000000-0000-4000-8000-000000000004',

  userPatient: '20000000-0000-4000-8000-000000000001',
  userCarer: '20000000-0000-4000-8000-000000000002',
  userClinician: '20000000-0000-4000-8000-000000000003',
  userPharmacy: '20000000-0000-4000-8000-000000000004',
  userMobility: '20000000-0000-4000-8000-000000000005',
  userCompliance: '20000000-0000-4000-8000-000000000006',

  membershipHospitalClinician: '30000000-0000-4000-8000-000000000001',
  membershipPharmacyVendor: '30000000-0000-4000-8000-000000000002',
  membershipMobilityVendor: '30000000-0000-4000-8000-000000000003',
  membershipSoloClinician: '30000000-0000-4000-8000-000000000004',

  assignPatientSelf: '31000000-0000-4000-8000-000000000001',
  assignCarerSelf: '31000000-0000-4000-8000-000000000002',
  assignHospitalClinician: '31000000-0000-4000-8000-000000000003',
  assignSoloPractitioner: '31000000-0000-4000-8000-000000000004',
  assignPharmacyVendor: '31000000-0000-4000-8000-000000000005',
  assignMobilityVendor: '31000000-0000-4000-8000-000000000006',
  assignComplianceAdmin: '31000000-0000-4000-8000-000000000007',

  patientProfile: '40000000-0000-4000-8000-000000000001',
  emergencyContact: '41000000-0000-4000-8000-000000000001',
  caregiverRel: '42000000-0000-4000-8000-000000000001',
  consentCarer: '43000000-0000-4000-8000-000000000001',
  consentClinician: '43000000-0000-4000-8000-000000000002',

  concernBackPain: '50000000-0000-4000-8000-000000000001',
  concernReflux: '50000000-0000-4000-8000-000000000002',
  symptomBack: '51000000-0000-4000-8000-000000000001',
  symptomRevision1: '52000000-0000-4000-8000-000000000001',
  dailyCheckIn: '53000000-0000-4000-8000-000000000001',
  allergyMedicine: '54000000-0000-4000-8000-000000000001',
  allergyFood: '54000000-0000-4000-8000-000000000002',

  consultation: '60000000-0000-4000-8000-000000000001',
  diagnosis: '61000000-0000-4000-8000-000000000001',
  treatmentPlan: '62000000-0000-4000-8000-000000000001',
  prescription: '63000000-0000-4000-8000-000000000001',
  pharmacyFulfilment: '64000000-0000-4000-8000-000000000001',
  recoveryReport: '65000000-0000-4000-8000-000000000001',
  clinicalOutcome: '66000000-0000-4000-8000-000000000001',

  medicalDoc: '70000000-0000-4000-8000-000000000001',
  medicalDocV1: '71000000-0000-4000-8000-000000000001',
  schemeAe: '72000000-0000-4000-8000-000000000001',
  outboxWelcome: '73000000-0000-4000-8000-000000000001',
  auditSeedInit: '80000000-0000-4000-8000-000000000001',
};

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);
const ALLOWED_LOCAL_DBS = new Set([
  'my_health_finlay_dev',
  'my_health_finlay_test',
]);

function assertSafeLocalSeedTarget(rawUrl) {
  if (!rawUrl) {
    throw new Error(
      'Missing seed connection URL (expected SEED_DATABASE_URL or MIGRATION_DATABASE_URL).',
    );
  }
  const parsed = new URL(rawUrl);
  const dbName = parsed.pathname.replace(/^\//, '');
  if (!LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error(`Refusing to seed non-loopback host: ${parsed.hostname}`);
  }
  if (!ALLOWED_LOCAL_DBS.has(dbName)) {
    throw new Error(`Refusing to seed unexpected database: ${dbName}`);
  }
  if (parsed.username !== 'finlay_migrator') {
    throw new Error(
      `Demo seed must run as finlay_migrator, got ${parsed.username}`,
    );
  }
  return { host: parsed.hostname, dbName, user: parsed.username };
}

export async function runDemoSeed(targetUrl) {
  const meta = assertSafeLocalSeedTarget(targetUrl);
  const prisma = new PrismaClient({
    datasourceUrl: targetUrl,
  });

  try {
    const liveRows = await prisma.$queryRawUnsafe(
      'SELECT current_user AS usr, current_database() AS db',
    );
    const live = Array.isArray(liveRows) ? liveRows[0] : null;
    if (!live || live.usr !== 'finlay_migrator' || live.db !== meta.dbName) {
      throw new Error('Live PostgreSQL role/database check failed for seed.');
    }

    // 1. Canonical 18 roles & permissions (idempotent upsert + skipDuplicates)
    const permissionIdsByCode = new Map();
    for (const permCode of CANONICAL_PERMISSIONS) {
      const perm = await prisma.permission.upsert({
        where: { code: permCode },
        update: {},
        create: {
          code: permCode,
          description: `Canonical permission ${permCode}`,
        },
      });
      permissionIdsByCode.set(permCode, perm.id);
    }

    const roleIdsByCode = new Map();
    for (const entry of CANONICAL_ROLE_CATALOGUE) {
      const roleRow = await prisma.role.upsert({
        where: { code: entry.role },
        update: {
          group: entry.group,
          title: entry.title,
          defaultClinicalChartAccess: entry.defaultClinicalChartAccess,
        },
        create: {
          code: entry.role,
          group: entry.group,
          title: entry.title,
          defaultClinicalChartAccess: entry.defaultClinicalChartAccess,
        },
      });
      roleIdsByCode.set(entry.role, roleRow.id);

      const rpRows = entry.defaultPermissions.map((permCode) => ({
        roleId: roleRow.id,
        permissionId: permissionIdsByCode.get(permCode),
      }));
      if (rpRows.length > 0) {
        await prisma.rolePermission.createMany({
          data: rpRows,
          skipDuplicates: true,
        });
      }
    }

    // 2. Country policy configs (technical capability separated from legal approval)
    const countryPolicies = [
      {
        countryCode: 'AE',
        assignedDataRegion: 'UAE',
        statutoryEmergencyNumber: '998',
        minClinicalRetentionYears: 15,
        technicallyCapableJson: {
          kyc: true,
          eRx: true,
          telehealth: true,
          mobility: true,
        },
        legallyApprovedJson: {
          kyc: false,
          eRx: false,
          telehealth: false,
          mobility: false,
        },
        enabledInProduction: false,
      },
      {
        countryCode: 'GB',
        assignedDataRegion: 'UK_EU',
        statutoryEmergencyNumber: '999',
        minClinicalRetentionYears: 10,
        technicallyCapableJson: {
          kyc: true,
          eRx: true,
          telehealth: true,
          mobility: true,
        },
        legallyApprovedJson: {
          kyc: false,
          eRx: false,
          telehealth: false,
          mobility: false,
        },
        enabledInProduction: false,
      },
      {
        countryCode: 'IN',
        assignedDataRegion: 'IN',
        statutoryEmergencyNumber: '108',
        minClinicalRetentionYears: 10,
        technicallyCapableJson: {
          kyc: true,
          eRx: true,
          telehealth: true,
          mobility: true,
        },
        legallyApprovedJson: {
          kyc: false,
          eRx: false,
          telehealth: false,
          mobility: false,
        },
        enabledInProduction: false,
      },
    ];
    for (const cfg of countryPolicies) {
      await prisma.countryPolicyConfig.upsert({
        where: { countryCode: cfg.countryCode },
        update: cfg,
        create: cfg,
      });
    }

    // 3. Fictional organisations (example.invalid domain only)
    const orgs = [
      {
        id: IDS.orgHospital,
        name: 'Demo Crescent General Hospital',
        organisationType: 'HOSPITAL',
        countryCode: 'AE',
        dataRegion: 'UAE',
        emergencyCapable: true,
        licenseNumber: 'DEMO-HOSP-001',
      },
      {
        id: IDS.orgPharmacy,
        name: 'Demo Finlay Partner Pharmacy',
        organisationType: 'PHARMACY',
        countryCode: 'AE',
        dataRegion: 'UAE',
        emergencyCapable: false,
        licenseNumber: 'DEMO-PHARM-001',
      },
      {
        id: IDS.orgMobility,
        name: 'Demo SafeRide Mobility Fleet',
        organisationType: 'MOBILITY_FLEET',
        countryCode: 'AE',
        dataRegion: 'UAE',
        emergencyCapable: false,
        licenseNumber: 'DEMO-MOB-001',
      },
      {
        id: IDS.orgIndependent,
        name: 'Demo Dr. Patel Solo Clinic',
        organisationType: 'INDEPENDENT_PRACTICE',
        countryCode: 'AE',
        dataRegion: 'UAE',
        emergencyCapable: false,
        licenseNumber: 'DEMO-IND-001',
      },
    ];
    for (const org of orgs) {
      await prisma.organisation.upsert({
        where: { id: org.id },
        update: org,
        create: org,
      });
    }

    // 4. Fictional users (zero real PII)
    const users = [
      {
        id: IDS.userPatient,
        email: 'patient.demo@example.invalid',
        fullName: 'Fictional Demo Patient',
        primaryRole: 'PATIENT',
        countryCode: 'AE',
        preferredLocale: 'en',
        verificationStatus: 'VERIFIED',
      },
      {
        id: IDS.userCarer,
        email: 'carer.demo@example.invalid',
        fullName: 'Fictional Demo Family Carer',
        primaryRole: 'FAMILY_CARER',
        countryCode: 'AE',
        preferredLocale: 'en',
        verificationStatus: 'VERIFIED',
      },
      {
        id: IDS.userClinician,
        email: 'clinician.demo@example.invalid',
        fullName: 'Dr. Fictional Demo Clinician',
        primaryRole: 'CLINICIAN',
        countryCode: 'AE',
        preferredLocale: 'en',
        verificationStatus: 'VERIFIED',
      },
      {
        id: IDS.userPharmacy,
        email: 'pharmacy.demo@example.invalid',
        fullName: 'Fictional Demo Pharmacist',
        primaryRole: 'PHARMACY_VENDOR',
        countryCode: 'AE',
        preferredLocale: 'en',
        verificationStatus: 'VERIFIED',
      },
      {
        id: IDS.userMobility,
        email: 'mobility.demo@example.invalid',
        fullName: 'Fictional Demo Mobility Coordinator',
        primaryRole: 'MOBILITY_VENDOR',
        countryCode: 'AE',
        preferredLocale: 'en',
        verificationStatus: 'VERIFIED',
      },
      {
        id: IDS.userCompliance,
        email: 'compliance.demo@example.invalid',
        fullName: 'Fictional Demo Compliance Officer',
        primaryRole: 'COMPLIANCE_ADMIN',
        countryCode: 'AE',
        preferredLocale: 'en',
        verificationStatus: 'VERIFIED',
      },
    ];
    for (const user of users) {
      await prisma.user.upsert({
        where: { id: user.id },
        update: user,
        create: user,
      });
    }

    // 5. Organisation memberships & multi-org / independent role assignments
    const memberships = [
      {
        id: IDS.membershipHospitalClinician,
        userId: IDS.userClinician,
        organisationId: IDS.orgHospital,
        status: 'ACTIVE',
      },
      {
        id: IDS.membershipSoloClinician,
        userId: IDS.userClinician,
        organisationId: IDS.orgIndependent,
        status: 'ACTIVE',
      },
      {
        id: IDS.membershipPharmacyVendor,
        userId: IDS.userPharmacy,
        organisationId: IDS.orgPharmacy,
        status: 'ACTIVE',
      },
      {
        id: IDS.membershipMobilityVendor,
        userId: IDS.userMobility,
        organisationId: IDS.orgMobility,
        status: 'ACTIVE',
      },
    ];
    for (const m of memberships) {
      await prisma.organisationMembership.upsert({
        where: { id: m.id },
        update: m,
        create: m,
      });
    }

    const assignments = [
      {
        id: IDS.assignPatientSelf,
        userId: IDS.userPatient,
        roleId: roleIdsByCode.get('PATIENT'),
        organisationId: null,
        membershipId: null,
        isIndependent: true,
      },
      {
        id: IDS.assignCarerSelf,
        userId: IDS.userCarer,
        roleId: roleIdsByCode.get('FAMILY_CARER'),
        organisationId: null,
        membershipId: null,
        isIndependent: true,
      },
      {
        id: IDS.assignHospitalClinician,
        userId: IDS.userClinician,
        roleId: roleIdsByCode.get('CLINICIAN'),
        organisationId: IDS.orgHospital,
        membershipId: IDS.membershipHospitalClinician,
        isIndependent: false,
      },
      {
        id: IDS.assignSoloPractitioner,
        userId: IDS.userClinician,
        roleId: roleIdsByCode.get('INDEPENDENT_PRACTITIONER'),
        organisationId: IDS.orgIndependent,
        membershipId: IDS.membershipSoloClinician,
        isIndependent: true,
      },
      {
        id: IDS.assignPharmacyVendor,
        userId: IDS.userPharmacy,
        roleId: roleIdsByCode.get('PHARMACY_VENDOR'),
        organisationId: IDS.orgPharmacy,
        membershipId: IDS.membershipPharmacyVendor,
        isIndependent: false,
      },
      {
        id: IDS.assignMobilityVendor,
        userId: IDS.userMobility,
        roleId: roleIdsByCode.get('MOBILITY_VENDOR'),
        organisationId: IDS.orgMobility,
        membershipId: IDS.membershipMobilityVendor,
        isIndependent: false,
      },
      {
        id: IDS.assignComplianceAdmin,
        userId: IDS.userCompliance,
        roleId: roleIdsByCode.get('COMPLIANCE_ADMIN'),
        organisationId: null,
        membershipId: null,
        isIndependent: false,
      },
    ];
    for (const a of assignments) {
      await prisma.roleAssignment.upsert({
        where: { id: a.id },
        update: a,
        create: a,
      });
    }

    // 6. Patient profile, optional emergency contact, caregiver & active consent
    await prisma.patientProfile.upsert({
      where: { id: IDS.patientProfile },
      update: {
        healthId: 'FNL-DEMO-0001',
        countryCode: 'AE',
        dataRegion: 'UAE',
        biologicalSex: 'FEMALE',
        anatomyPreference: 'FEMALE',
        bloodGroup: 'O+',
        emergencyContactPreference: 'REGISTERED_CONTACTS',
      },
      create: {
        id: IDS.patientProfile,
        userId: IDS.userPatient,
        healthId: 'FNL-DEMO-0001',
        countryCode: 'AE',
        dataRegion: 'UAE',
        biologicalSex: 'FEMALE',
        anatomyPreference: 'FEMALE',
        bloodGroup: 'O+',
        emergencyContactPreference: 'REGISTERED_CONTACTS',
      },
    });

    await prisma.emergencyContact.upsert({
      where: { id: IDS.emergencyContact },
      update: {
        contactName: 'Fictional Emergency Contact',
        relationship: 'Sibling',
        phoneNumber: '+971-50-000-0001',
        isPrimary: true,
      },
      create: {
        id: IDS.emergencyContact,
        patientProfileId: IDS.patientProfile,
        contactName: 'Fictional Emergency Contact',
        relationship: 'Sibling',
        phoneNumber: '+971-50-000-0001',
        isPrimary: true,
      },
    });

    await prisma.caregiverRelationship.upsert({
      where: { id: IDS.caregiverRel },
      update: {
        relationship: 'Sibling Carer',
        canApproveRefill: true,
        canTriggerSos: true,
        isActive: true,
      },
      create: {
        id: IDS.caregiverRel,
        patientProfileId: IDS.patientProfile,
        caregiverUserId: IDS.userCarer,
        relationship: 'Sibling Carer',
        canApproveRefill: true,
        canTriggerSos: true,
        isActive: true,
      },
    });

    for (const consent of [
      {
        id: IDS.consentCarer,
        patientProfileId: IDS.patientProfile,
        granteeUserId: IDS.userCarer,
        scopeType: 'MEDICATIONS_AND_REFILLS',
        status: 'ACTIVE',
      },
      {
        id: IDS.consentClinician,
        patientProfileId: IDS.patientProfile,
        granteeUserId: IDS.userClinician,
        scopeType: 'FULL_PATIENT_VAULT',
        status: 'ACTIVE',
      },
    ]) {
      await prisma.consentRecord.upsert({
        where: { id: consent.id },
        update: consent,
        create: consent,
      });
    }

    // 7. Concurrent health concerns, versioned symptoms, daily check-in & allergies
    for (const concern of [
      {
        id: IDS.concernBackPain,
        patientProfileId: IDS.patientProfile,
        title: 'Lower Back Posture Strain',
        primaryBodyZone: 'LOWER_BACK',
        priority: 'MEDIUM',
        status: 'TREATMENT_ACTIVE',
      },
      {
        id: IDS.concernReflux,
        patientProfileId: IDS.patientProfile,
        title: 'Evening Acid Reflux',
        primaryBodyZone: 'STOMACH_CORE',
        priority: 'MILD',
        status: 'OPEN',
      },
    ]) {
      await prisma.healthConcern.upsert({
        where: { id: concern.id },
        update: concern,
        create: concern,
      });
    }

    await prisma.symptomRecord.upsert({
      where: { id: IDS.symptomBack },
      update: {
        bodyZone: 'LOWER_BACK',
        painType: 'DULL_ACHE',
        severity: 'MEDIUM',
        durationLabel: '3_TO_5_DAYS',
        answersJson: { triggeredBySitting: true, numbnessPresent: false },
        sourceType: 'PATIENT_REPORTED',
        verificationStatus: 'UNVERIFIED',
      },
      create: {
        id: IDS.symptomBack,
        patientProfileId: IDS.patientProfile,
        healthConcernId: IDS.concernBackPain,
        bodyZone: 'LOWER_BACK',
        painType: 'DULL_ACHE',
        severity: 'MEDIUM',
        durationLabel: '3_TO_5_DAYS',
        answersJson: { triggeredBySitting: true, numbnessPresent: false },
        sourceType: 'PATIENT_REPORTED',
        verificationStatus: 'UNVERIFIED',
      },
    });

    await prisma.symptomRecordRevision.upsert({
      where: { id: IDS.symptomRevision1 },
      update: {},
      create: {
        id: IDS.symptomRevision1,
        symptomRecordId: IDS.symptomBack,
        versionNo: 1,
        editedByUserId: IDS.userPatient,
        changeReason: 'Initial self-report',
        snapshotJson: { bodyZone: 'LOWER_BACK', severity: 'MEDIUM' },
      },
    });

    await prisma.dailyCheckIn.upsert({
      where: { id: IDS.dailyCheckIn },
      update: {},
      create: {
        id: IDS.dailyCheckIn,
        patientProfileId: IDS.patientProfile,
        windowId: 'MORNING_WAKEUP',
        symptomCodes: ['BACK_STIFFNESS'],
        bodyZones: ['LOWER_BACK'],
        severity: 'MILD',
        foodNotes: 'Warm water and light breakfast',
        checkInDate: new Date('2026-12-16T08:00:00.000Z'),
      },
    });

    await prisma.allergy.upsert({
      where: { id: IDS.allergyMedicine },
      update: {},
      create: {
        id: IDS.allergyMedicine,
        patientProfileId: IDS.patientProfile,
        kind: 'MEDICINE',
        allergenName: 'Demo Penicillin Class',
        severity: 'SEVERE',
        reactionNote: 'Historical skin rash',
        sourceType: 'CLINICIAN_VERIFIED',
        verificationStatus: 'CLINICIAN_VERIFIED',
        verifiedByUserId: IDS.userClinician,
        verifiedAt: new Date('2026-12-10T10:00:00.000Z'),
      },
    });

    await prisma.allergy.upsert({
      where: { id: IDS.allergyFood },
      update: {},
      create: {
        id: IDS.allergyFood,
        patientProfileId: IDS.patientProfile,
        kind: 'FOOD',
        allergenName: 'Demo Tree Nuts',
        severity: 'MODERATE',
        reactionNote: 'Self-reported digestive upset',
        sourceType: 'PATIENT_REPORTED',
        verificationStatus: 'UNVERIFIED',
      },
    });

    // 8. Consultation, diagnosis, treatment, Rx, pharmacy, recovery & clinical outcome
    await prisma.consultation.upsert({
      where: { id: IDS.consultation },
      update: {},
      create: {
        id: IDS.consultation,
        patientProfileId: IDS.patientProfile,
        clinicianUserId: IDS.userClinician,
        organisationId: IDS.orgHospital,
        consultationMode: 'VIDEO_TELEHEALTH',
        clinicalNotes: 'Mechanical lumbar strain assessment; avoid NSAIDs with reflux.',
        startedAt: new Date('2026-12-12T10:00:00.000Z'),
      },
    });

    await prisma.consultationConcernLink.createMany({
      data: [
        {
          consultationId: IDS.consultation,
          healthConcernId: IDS.concernBackPain,
        },
      ],
      skipDuplicates: true,
    });

    await prisma.diagnosis.upsert({
      where: { id: IDS.diagnosis },
      update: {},
      create: {
        id: IDS.diagnosis,
        consultationId: IDS.consultation,
        icdCode: 'M54.5',
        diagnosisTitle: 'Demo Mechanical Low Back Strain',
        sourceType: 'CLINICIAN_VERIFIED',
        verificationStatus: 'CLINICIAN_VERIFIED',
        verifiedByUserId: IDS.userClinician,
        verifiedAt: new Date('2026-12-12T10:15:00.000Z'),
      },
    });

    await prisma.treatmentPlan.upsert({
      where: { id: IDS.treatmentPlan },
      update: {},
      create: {
        id: IDS.treatmentPlan,
        patientProfileId: IDS.patientProfile,
        consultationId: IDS.consultation,
        healthConcernId: IDS.concernBackPain,
        planSummary: 'Topical analgesic gel + guided gentle lumbar mobility exercises.',
        status: 'ACTIVE',
      },
    });

    await prisma.prescription.upsert({
      where: { id: IDS.prescription },
      update: {},
      create: {
        id: IDS.prescription,
        patientProfileId: IDS.patientProfile,
        treatmentPlanId: IDS.treatmentPlan,
        signedByUserId: IDS.userClinician,
        medicineName: 'Demo Topical Relief Gel',
        dosageSchedule: 'Apply thin layer twice daily for 10 days',
        courseDays: 10,
        countryCode: 'AE',
        status: 'SENT_TO_PHARMACY',
      },
    });

    await prisma.pharmacyFulfilment.upsert({
      where: { id: IDS.pharmacyFulfilment },
      update: {},
      create: {
        id: IDS.pharmacyFulfilment,
        prescriptionId: IDS.prescription,
        pharmacyOrganisationId: IDS.orgPharmacy,
        status: 'PREPARING',
        batchNumber: 'DEMO-BATCH-2026-01',
      },
    });

    await prisma.patientRecoveryReport.upsert({
      where: { id: IDS.recoveryReport },
      update: {},
      create: {
        id: IDS.recoveryReport,
        patientProfileId: IDS.patientProfile,
        treatmentPlanId: IDS.treatmentPlan,
        recoveryStatus: 'IMPROVING',
        patientNotes: 'Morning stiffness easing slightly after day 3.',
      },
    });

    await prisma.clinicalOutcomeAssessment.upsert({
      where: { id: IDS.clinicalOutcome },
      update: {},
      create: {
        id: IDS.clinicalOutcome,
        patientProfileId: IDS.patientProfile,
        treatmentPlanId: IDS.treatmentPlan,
        clinicianUserId: IDS.userClinician,
        outcomeStatus: 'CLINICALLY_IMPROVING',
        clinicalNotes: 'Continue topical course and review in 7 days.',
      },
    });

    // 9. Document vault metadata, scheme, outbox & append-only initial audit record
    await prisma.medicalDocument.upsert({
      where: { id: IDS.medicalDoc },
      update: {},
      create: {
        id: IDS.medicalDoc,
        patientProfileId: IDS.patientProfile,
        category: 'CLINICAL_SUMMARY',
        title: 'Demo Baseline Physiotherapy Summary',
      },
    });

    await prisma.medicalDocumentVersion.upsert({
      where: { id: IDS.medicalDocV1 },
      update: {},
      create: {
        id: IDS.medicalDocV1,
        medicalDocumentId: IDS.medicalDoc,
        versionNo: 1,
        sha256Checksum: '0'.repeat(64),
        mimeTypeDeclared: 'application/pdf',
        mimeTypeDetected: 'application/pdf',
        scanStatus: 'CLEAN_VAULTED',
        quarantineObjectKey: `quarantine/${IDS.patientProfile}/${IDS.medicalDoc}/v1.pdf`,
        vaultObjectKey: `vault/${IDS.patientProfile}/${IDS.medicalDoc}/v1.pdf`,
        uploadedByUserId: IDS.userPatient,
      },
    });

    await prisma.governmentScheme.upsert({
      where: { id: IDS.schemeAe },
      update: {},
      create: {
        id: IDS.schemeAe,
        countryCode: 'AE',
        schemeName: 'Demo UAE Preventive Screening Program',
        regionLabel: 'UAE Nationwide',
        eligibilitySummary: 'Demo preventive wellness screening overview',
        benefitsSummary: 'Reference educational listing only',
        enrollmentWindow: 'Year-round reference',
        officialDomain: 'mohap.gov.ae',
        officialSourceUrl: 'https://mohap.gov.ae/',
        reviewStatus: 'VERIFIED_OFFICIAL',
      },
    });

    await prisma.notificationOutbox.createMany({
      data: [
        {
          id: IDS.outboxWelcome,
          deduplicationKey: 'stage1-demo-seed-outbox-001',
          channel: 'IN_APP',
          eventType: 'DEMO_FOUNDATION_INITIALIZED',
          recipientUserId: IDS.userPatient,
          payloadJson: { templateCode: 'DEMO_FOUNDATION' },
          status: 'ACKNOWLEDGED',
        },
      ],
      skipDuplicates: true,
    });

    // Append-only AuditRecord: NEVER use upsert/update on audit_records
    await prisma.auditRecord.createMany({
      data: [
        {
          id: IDS.auditSeedInit,
          actorUserId: IDS.userCompliance,
          assignmentId: IDS.assignComplianceAdmin,
          action: 'STAGE1_DEMO_SEED_INITIALIZED',
          resourceType: 'SystemFoundation',
          resourceId: IDS.patientProfile,
          metadataJson: { targetDatabase: meta.dbName, seedVersion: 'stage1-v1' },
        },
      ],
      skipDuplicates: true,
    });

    const summary = {
      database: meta.dbName,
      roles: await prisma.role.count(),
      permissions: await prisma.permission.count(),
      users: await prisma.user.count(),
      organisations: await prisma.organisation.count(),
      roleAssignments: await prisma.roleAssignment.count(),
      healthConcerns: await prisma.healthConcern.count(),
      auditRecords: await prisma.auditRecord.count(),
    };
    return summary;
  } finally {
    await prisma.$disconnect();
  }
}

const isMainModule =
  process.argv[1] &&
  import.meta.url === new URL(`file:///${process.argv[1].replace(/\\/g, '/')}`).href;

if (isMainModule) {
  const targetUrl = process.env.SEED_DATABASE_URL || process.env.MIGRATION_DATABASE_URL;
  runDemoSeed(targetUrl)
    .then((summary) => {
      console.log('DEMO_SEED_SUMMARY:', JSON.stringify(summary));
    })
    .catch((err) => {
      console.error('DEMO_SEED_FAILED:', err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
