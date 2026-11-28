# FitFreakAI

AI-driven fitness, nutrition and wellness platform (India launch). Node.js + React.

## Run
```bash
npm install
npm run dev      # API on :4000, web on :5173
```
Open http://localhost:5173/docs to read the Product Spec and Implementation Plan inside the app.

## Layout
- `docs/` — SPEC.md (product spec) and IMPLEMENTATION_PLAN.md (served by the API, rendered in-app)
- `apps/api` — Node/Express API (to be migrated to NestJS in Phase 1)
- `apps/web` — React + Vite + Tailwind
- `packages/shared` — shared TypeScript types

## Status (Phases 1-3 built)
- Auth: email + password (Argon2id), mobile OTP, forgot/reset password, email verification, 18+ gate, versioned consents, rate limits, CSRF header guard, audit log.
- Marketing site + draft legal pages (need counsel review).
- Onboarding questionnaire (12 steps, save/resume), encrypted answers (AES-256-GCM), private encrypted photos with EXIF stripped, red-flag screening, data export and account deletion.
- **Local dev uses SQLite** (`apps/api/prisma/dev.db`). Switch the Prisma provider to `postgresql` for staging/prod.
- **Dev notifications:** no email/SMS provider yet. OTP codes and links print in the API console and at `GET /api/dev/outbox` (disabled in production).
- Setup: `cd apps/api && cp .env.example .env` and fill `ENCRYPTION_KEY`, then `npx prisma db push` and `npm run dev` from the repo root.

## Not built yet (Phase 1 leftovers)
MFA (TOTP/passkeys), Google sign-in, breached-password check, CAPTCHA, KMS key management, NestJS migration, CI/CD.
