# My Health by Finlay — Firebase Setup, Security & Deployment Guide

This document satisfies every Firebase setup, security, query optimization, and deployment documentation requirement from `Approved technology and development rules.docx`.

---

## 1. Firebase Project Setup
1. Sign in to the [Firebase Console](https://console.firebase.google.com/) and create a project (e.g. `my-health-by-finlay-prod` and a separate `my-health-by-finlay-dev` project for staging).
2. In **Project Settings -> General -> Your apps**, click **Add app -> Web (`</>`)**, register `My Health Web Portal`, and copy the Web SDK config keys into `apps/web/.env.local` (never commit `.env.local`).
3. Verify `.gitignore` ignores `.env.local` and `.env.*`.

## 2. Google Authentication Configuration
1. Open **Build -> Authentication -> Get started**.
2. Open the **Sign-in method** tab and enable **Google**:
   - Configure the public-facing project name (`My Health by Finlay`) and support email.
   - Save changes.
3. Under **Authentication -> Settings -> Authorized domains**, confirm:
   - `localhost` (for local development)
   - Your production Next.js domain (e.g., `app.myhealthbyfinlay.com`) and Firebase Hosting / Vercel preview domain if applicable.
4. Note that Google Sign-In must handle all edge cases cleanly in UI code:
   - New user registration vs returning user login
   - Session persistence and refresh
   - Cancelled popup / closed OAuth window (`auth/popup-closed-by-user`, `auth/cancelled-popup-request`)
   - Expired / invalid credentials (`auth/user-token-expired`, `auth/invalid-credential`)
   - Account switching (`prompt: 'select_account'`)
   - Access denied / permission-denied errors, loading states, and offline retry UI.

## 3. Cloud Firestore Database Configuration
1. Open **Build -> Firestore Database -> Create database**.
2. Select **Production mode** (do not start in Test mode with `allow read, write: if true;`).
3. Select a primary data region appropriate for your initial target countries.

## 4. Firestore Security Rules (`firestore.rules`)
- Location: [`firestore.rules`](../firestore.rules)
- Core protections:
  - **Default Deny:** Unmatched paths return `allow read, write: if false;`.
  - **No Client Role Escalation:** `users/{uid}` allows self-registration only as `PATIENT` or `FAMILY_CARER` with `verificationStatus == 'UNVERIFIED'`, and blocks users from modifying `role`, `verificationStatus`, or `workspaceIds`.
  - **Multi-Tenant Workspace Isolation:** Partner collections (`workspaces/{workspaceId}/members/{uid}`, `appointments`, `refillRequests`, `mobilityRequests`) isolate customer and partner data by explicit active membership in `workspaces/{workspaceId}/members/{uid}` or patient ownership (`patientUid == request.auth.uid`).
  - **No Public Private Data:** `healthRecords`, `appointments`, `refillRequests`, `mobilityRequests`, and `auditLogs` require authentication and owner/consented-participant authorization.
  - **Verified Welfare Schemes Only:** Citizens can read `governmentSchemes` only when `reviewStatus == 'VERIFIED_OFFICIAL'`; compliance admins must supply an `https://` official portal URL.
  - **Immutable Audit Trail:** `auditLogs` allows append-only creation by the signed-in actor and rejects all updates/deletes (`allow update, delete: if false;`).

## 5. Firestore Composite Indexes (`firestore.indexes.json`)
- Location: [`firestore.indexes.json`](../firestore.indexes.json)
- Query optimization rules enforced by schema design:
  - Never read entire collections (`getDocs(collection(...))` without `limit(...)` is prohibited).
  - Paginate all list queries using `orderBy(...)` + `limit(20)` + `startAfter(...)`.
  - Avoid real-time `onSnapshot` listeners on non-live pages; prefer paginated `getDocs` reads on demand.
  - Configured composite indexes cover `healthRecords` (`patientUid + category + createdAt`), `appointments` (`patientUid + scheduledFor` and `workspaceId + status + scheduledFor`), `refillRequests`, `mobilityRequests`, and `governmentSchemes` (`countryCode + reviewStatus + updatedAt`).

## 6. Environment Variables
- Copy [`apps/web/.env.local.example`](../apps/web/.env.local.example) to `apps/web/.env.local`:
  - `NEXT_PUBLIC_FIREBASE_API_KEY`
  - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
  - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
  - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
  - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
  - `NEXT_PUBLIC_FIREBASE_APP_ID`
  - `NEXT_PUBLIC_USE_FIREBASE_EMULATOR` (`true` for local Auth + Firestore emulators)
  - `NEXT_PUBLIC_PAYMENTS_ENABLED=false`
  - `NEXT_PUBLIC_SUBSCRIPTIONS_ENFORCED=false`

## 7. Local Development Configuration & Multi-User Localhost Portals
1. Install workspace packages: `npm install`
2. *(Optional Local Emulator Suite)* Install Firebase CLI (`npm install -g firebase-tools`) and start local emulators:
   ```bash
   firebase emulators:start --only auth,firestore
   ```
   Set `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true` in `apps/web/.env.local` to keep all local testing isolated from production data.
3. Run the default web portal (`http://localhost:3000`) or launch **isolated localhost ports for every user type simultaneously** (preventing browser session collisions across Google accounts):
   - Patient & Family Portal: `http://localhost:3000/login` (`npm run dev:patient --workspace=apps/web`)
   - Doctor & Clinic Portal: `http://localhost:3001/partner/clinician/login` (`npm run dev:clinician --workspace=apps/web`)
   - Pharmacy Partner Portal: `http://localhost:3002/partner/pharmacy/login` (`npm run dev:pharmacy --workspace=apps/web`)
   - Mobility Partner Portal: `http://localhost:3003/partner/mobility/login` (`npm run dev:mobility --workspace=apps/web`)
   - **Platform Owner / Admin Console (Restricted Link):** `http://localhost:3004/owner-console/login` (`npm run dev:owner --workspace=apps/web`)
   - Launch all 5 origins at once: `npm run dev:portals`

## 8. Production Deployment Steps
1. Deploy Firestore rules and composite indexes first:
   ```bash
   firebase use <your-prod-project-id>
   firebase deploy --only firestore
   ```
2. Verify all composite indexes reach **Enabled** status in Firebase Console -> Firestore -> Indexes.
3. Configure production environment variables in your Next.js host (Vercel / Firebase App Hosting / Node host) with `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=false`.
4. Build and verify Next.js:
   ```bash
   npm run build --workspace=packages/design-tokens
   npm run lint --workspace=apps/web
   npm run typecheck --workspace=apps/web
   npm run build --workspace=apps/web
   ```
5. Deploy the Next.js production build.

## 9. Security and Deployment Verification Checklist
- [ ] `firebase.json`, `firestore.rules`, and `firestore.indexes.json` deployed to target project.
- [ ] Production Firestore has default-deny catch-all rule active (zero `allow read, write: if true`).
- [ ] Unauthenticated read of `users`, `healthRecords`, `appointments`, `refillRequests`, `mobilityRequests`, and `auditLogs` is denied.
- [ ] Cross-workspace access between two separate clinic/pharmacy/mobility `workspaceId`s is denied.
- [ ] Self-registration cannot assign `SUPER_ADMIN`, `OPS_ADMIN`, `COMPLIANCE_ADMIN`, or partner roles.
- [ ] Google Sign-In domain allowlist contains only localhost (dev) and approved production hosts.
- [ ] No `.env.local` secrets exist in Git history (`git status` / secret scan clean).
- [ ] All Firestore list queries use composite indexes + `limit()` pagination.
