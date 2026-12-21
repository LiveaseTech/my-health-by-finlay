import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
  type DocumentData,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { getFirebaseClients } from './client';
import {
  assertWorkspaceScope,
  clampPageSize,
  validateOfficialSchemeUrl,
} from './query-guards';

export type SchemeReviewStatus = 'PENDING_REVIEW' | 'VERIFIED_OFFICIAL' | 'REJECTED';

export interface GovernmentSchemeDoc {
  id: string;
  countryCode: string;
  schemeName: string;
  regionLabel: string;
  eligibilitySummary: string;
  benefitsSummary: string;
  enrollmentWindow: string;
  officialDomain: string;
  officialSourceUrl: string;
  reviewStatus: SchemeReviewStatus;
}

export interface WorkspaceRequestDoc {
  id: string;
  workspaceId: string;
  patientUid: string;
  status: string;
  summaryTitle: string;
  secondaryDetail: string;
}

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

async function requireDb() {
  const clients = await getFirebaseClients();
  if (!clients) {
    const err = new Error(
      'Firebase configuration is pending in apps/web/.env.local.',
    );
    (err as Error & { code: string }).code = 'unavailable';
    throw err;
  }
  return clients.db;
}

async function writeImmutableAuditEntry(params: {
  actorUid: string;
  action: string;
  resourceType: string;
  resourceId: string;
}): Promise<void> {
  const db = await requireDb();
  await addDoc(collection(db, 'auditLogs'), {
    actorUid: params.actorUid,
    action: params.action,
    resourceType: params.resourceType,
    resourceId: params.resourceId,
    createdAt: serverTimestamp(),
  });
}

export async function fetchGovernmentSchemesPage(params: {
  countryCode: string;
  reviewStatus: SchemeReviewStatus;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
  pageSize?: number;
}): Promise<PaginatedResult<GovernmentSchemeDoc>> {
  const db = await requireDb();
  const safeLimit = clampPageSize(params.pageSize);
  const constraints: QueryConstraint[] = [
    where('countryCode', '==', params.countryCode.trim().toUpperCase()),
    where('reviewStatus', '==', params.reviewStatus),
    orderBy('updatedAt', 'desc'),
    limit(safeLimit + 1),
  ];

  if (params.cursor) {
    constraints.push(startAfter(params.cursor));
  }

  const snap = await getDocs(query(collection(db, 'governmentSchemes'), ...constraints));
  const hasMore = snap.docs.length > safeLimit;
  const pageDocs = hasMore ? snap.docs.slice(0, safeLimit) : snap.docs;

  return {
    items: pageDocs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        countryCode: String(data.countryCode ?? params.countryCode),
        schemeName: String(data.schemeName ?? ''),
        regionLabel: String(data.regionLabel ?? ''),
        eligibilitySummary: String(data.eligibilitySummary ?? ''),
        benefitsSummary: String(data.benefitsSummary ?? ''),
        enrollmentWindow: String(data.enrollmentWindow ?? ''),
        officialDomain: String(data.officialDomain ?? ''),
        officialSourceUrl: String(data.officialSourceUrl ?? ''),
        reviewStatus: (data.reviewStatus ?? 'PENDING_REVIEW') as SchemeReviewStatus,
      };
    }),
    nextCursor: pageDocs.length > 0 ? pageDocs[pageDocs.length - 1] : null,
    hasMore,
  };
}

export async function submitGovernmentSchemeCandidate(input: {
  actorUid: string;
  countryCode: string;
  schemeName: string;
  regionLabel: string;
  eligibilitySummary: string;
  benefitsSummary: string;
  enrollmentWindow: string;
  officialSourceUrl: string;
}): Promise<string> {
  const db = await requireDb();
  const { officialDomain, normalizedUrl } = validateOfficialSchemeUrl(
    input.officialSourceUrl,
  );

  const created = await addDoc(collection(db, 'governmentSchemes'), {
    countryCode: input.countryCode.trim().toUpperCase().slice(0, 2),
    schemeName: input.schemeName.trim(),
    regionLabel: input.regionLabel.trim(),
    eligibilitySummary: input.eligibilitySummary.trim(),
    benefitsSummary: input.benefitsSummary.trim(),
    enrollmentWindow: input.enrollmentWindow.trim(),
    officialDomain,
    officialSourceUrl: normalizedUrl,
    reviewStatus: 'PENDING_REVIEW',
    submittedByUid: input.actorUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await writeImmutableAuditEntry({
    actorUid: input.actorUid,
    action: 'GOVERNMENT_SCHEME_QUEUED',
    resourceType: 'governmentSchemes',
    resourceId: created.id,
  });

  return created.id;
}

export async function reviewGovernmentScheme(input: {
  actorUid: string;
  schemeId: string;
  decision: 'VERIFIED_OFFICIAL' | 'REJECTED';
}): Promise<void> {
  const db = await requireDb();
  await updateDoc(doc(db, 'governmentSchemes', input.schemeId), {
    reviewStatus: input.decision,
    reviewedByUid: input.actorUid,
    updatedAt: serverTimestamp(),
  });

  await writeImmutableAuditEntry({
    actorUid: input.actorUid,
    action: `GOVERNMENT_SCHEME_${input.decision}`,
    resourceType: 'governmentSchemes',
    resourceId: input.schemeId,
  });
}

export type PartnerCollectionName =
  | 'appointments'
  | 'refillRequests'
  | 'mobilityRequests';

export async function fetchWorkspaceRequestsPage(params: {
  collectionName: PartnerCollectionName;
  workspaceId: string | undefined | null;
  statusFilter: string;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
  pageSize?: number;
}): Promise<PaginatedResult<WorkspaceRequestDoc>> {
  const db = await requireDb();
  const safeWorkspaceId = assertWorkspaceScope(params.workspaceId);
  const safeLimit = clampPageSize(params.pageSize);
  const sortField =
    params.collectionName === 'appointments'
      ? 'scheduledFor'
      : params.collectionName === 'refillRequests'
        ? 'updatedAt'
        : 'createdAt';

  const constraints: QueryConstraint[] = [
    where('workspaceId', '==', safeWorkspaceId),
    where('status', '==', params.statusFilter),
    orderBy(sortField, params.collectionName === 'appointments' ? 'asc' : 'desc'),
    limit(safeLimit + 1),
  ];

  if (params.cursor) {
    constraints.push(startAfter(params.cursor));
  }

  const snap = await getDocs(
    query(collection(db, params.collectionName), ...constraints),
  );
  const hasMore = snap.docs.length > safeLimit;
  const pageDocs = hasMore ? snap.docs.slice(0, safeLimit) : snap.docs;

  return {
    items: pageDocs.map((d) => {
      const data = d.data();
      const summaryTitle =
        params.collectionName === 'appointments'
          ? String(data.facilityName ?? data.clinicianName ?? 'Consultation Request')
          : params.collectionName === 'refillRequests'
            ? String(data.medicationLabel ?? 'Medication Refill')
            : String(data.serviceType ?? 'Mobility Dispatch');
      const secondaryDetail =
        params.collectionName === 'appointments'
          ? String(data.slotLabel ?? '')
          : params.collectionName === 'refillRequests'
            ? `Approved by: ${String(data.approvedByRole ?? 'PATIENT')}`
            : `${String(data.pickupSummary ?? '')} -> ${String(data.destinationSummary ?? '')}`;

      return {
        id: d.id,
        workspaceId: safeWorkspaceId,
        patientUid: String(data.patientUid ?? ''),
        status: String(data.status ?? params.statusFilter),
        summaryTitle,
        secondaryDetail,
      };
    }),
    nextCursor: pageDocs.length > 0 ? pageDocs[pageDocs.length - 1] : null,
    hasMore,
  };
}

export async function updateWorkspaceRequestStatus(input: {
  actorUid: string;
  collectionName: PartnerCollectionName;
  docId: string;
  nextStatus: string;
}): Promise<void> {
  const db = await requireDb();
  await updateDoc(doc(db, input.collectionName, input.docId), {
    status: input.nextStatus,
    updatedByUid: input.actorUid,
    updatedAt: serverTimestamp(),
  });

  await writeImmutableAuditEntry({
    actorUid: input.actorUid,
    action: `${input.collectionName.toUpperCase()}_STATUS_${input.nextStatus}`,
    resourceType: input.collectionName,
    resourceId: input.docId,
  });
}

export interface AuditLogDoc {
  id: string;
  actorUid: string;
  action: string;
  resourceType: string;
  resourceId: string;
}

export async function fetchAuditLogsPage(params: {
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
}): Promise<PaginatedResult<AuditLogDoc>> {
  const db = await requireDb();
  const safeLimit = clampPageSize(params.pageSize);
  const constraints: QueryConstraint[] = [
    orderBy('createdAt', 'desc'),
    limit(safeLimit + 1),
  ];
  if (params.cursor) {
    constraints.push(startAfter(params.cursor));
  }
  const snap = await getDocs(query(collection(db, 'auditLogs'), ...constraints));
  const hasMore = snap.docs.length > safeLimit;
  const pageDocs = hasMore ? snap.docs.slice(0, safeLimit) : snap.docs;
  return {
    items: pageDocs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        actorUid: String(data.actorUid ?? ''),
        action: String(data.action ?? ''),
        resourceType: String(data.resourceType ?? ''),
        resourceId: String(data.resourceId ?? ''),
      };
    }),
    nextCursor: pageDocs.length > 0 ? pageDocs[pageDocs.length - 1] : null,
    hasMore,
  };
}

export async function updatePartnerWorkspaceAssignment(input: {
  actorUid: string;
  targetUid: string;
  role: string;
  workspaceIds: string[];
}): Promise<void> {
  const db = await requireDb();
  await updateDoc(doc(db, 'users', input.targetUid), {
    role: input.role,
    workspaceIds: input.workspaceIds,
    updatedAt: serverTimestamp(),
  });
  await writeImmutableAuditEntry({
    actorUid: input.actorUid,
    action: `ASSIGN_ROLE_${input.role}`,
    resourceType: 'users',
    resourceId: input.targetUid,
  });
}
