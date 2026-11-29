# My Health by Finlay

**Your Health. Our Priority.**

Mobile-first global healthcare platform.

## Architecture
- **Primary Mobile App (`apps/mobile`)**: React Native + Expo + Expo Router + TypeScript (Android & iOS)
- **Backend API (`apps/api`)**: Node.js + NestJS + PostgreSQL + Prisma ORM (`/api/v1`)
- **Secondary Web Portal (`apps/web`)**: Next.js + Tailwind CSS for platform administrators, hospitals/clinics, doctors, and operations
- **Design Tokens (`packages/design-tokens`)**: Shared brand identity tokens

## Getting Started
1. Install workspace dependencies:
   ```bash
   npm install
   ```
2. Start the backend API:
   ```bash
   npm run dev:api
   ```
3. Start the Expo mobile app:
   ```bash
   npm run dev:mobile
   ```
4. Start the secondary provider/admin web portal:
   ```bash
   npm run dev:web
   ```

See [docs/architecture.md](docs/architecture.md) for full architecture and security details.
