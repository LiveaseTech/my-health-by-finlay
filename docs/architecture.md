# My Health by Finlay — Mobile-First Architecture

## 1. Strategic Architecture
**My Health by Finlay** is a **mobile-first** global healthcare platform:

1. **Primary Application (`apps/mobile`)** — Patient & Family Smartphone App
   - **Stack**: React Native, Expo, TypeScript, Expo Router
   - **Platforms**: Shared codebase for Android and iOS
   - **Mobile-First Capabilities**:
     - Touch-friendly controls (minimum 48dp targets) and accessible Montserrat typography
     - Safe-area aware layouts across smartphone screen sizes
     - Secure token storage abstraction (`expo-secure-store`)
     - Camera & document upload readiness (`expo-image-picker` / `expo-document-picker` service layer)
     - Push notification readiness (`expo-notifications` service layer)
     - Network-resilient API client designed for intermittent connectivity and battery efficiency
     - Global localization framework (`i18n` dictionary & locale-aware formatting)

2. **Backend API (`apps/api`)** — Shared Versioned REST API
   - **Stack**: Node.js, NestJS, TypeScript, PostgreSQL, Prisma ORM
   - **API Prefix**: `/api/v1`
   - **Core Modules**: Health check, Country-aware Identity Verification Registry, Auditable Access Logging (`AuditLog`), and Future Billing Readiness (disabled at launch).

3. **Secondary Web Application (`apps/web`)** — Provider & Operations Portal
   - **Stack**: Next.js (App Router), React, TypeScript, Tailwind CSS
   - **Audience**: Platform administrators, hospitals and clinics, doctors and healthcare organisations, and operational management.
   - **Integration**: Consumes the same `/api/v1` backend APIs and authentication infrastructure.

4. **Shared Design System (`packages/design-tokens`)**
   - Central source of truth for brand colours (`#073B8C`, `#00B8E6`, `#39D353`, `#FFB800`, `#FFFFFF`, light-blue surfaces), Montserrat typography, radii, and shadows.

## 2. Global Healthcare, Privacy & Launch Safeguards
- **Global-First**: Country-specific identity verification methods (NHS Login, US State ID, UAE PASS, Singpass, EU eIDAS, India ABHA/DigiLocker, Australia myID, Passport KYC).
- **No Fake Verification**: Verification status remains `UNVERIFIED` until an accredited external identity provider completes verification.
- **Free Launch**: `PAYMENTS_ENABLED=false` and `SUBSCRIPTIONS_ENFORCED=false`. No subscription prices or payment prompts are shown to users.
- **No Hardcoded Secrets or Patient Data**: All secrets use `.env` templates; no real patient data is used in test/dev environments.
