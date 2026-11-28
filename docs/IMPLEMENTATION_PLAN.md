# FitFreakAI — Implementation Plan

Companion to the [Product Spec](/docs/spec). Launch market: **India**. Stack: **Node.js (NestJS) + React (TypeScript)**. Tick items off as you go; progress is saved in your browser.

## 1. Delivery Milestones

| Milestone | Phases | What users get | Target |
|---|---|---|---|
| **M0 — Foundation** | 1–2 | Secure accounts, marketing site, legal pages, waitlist | Weeks 1–6 |
| **M1 — MVP** | 3–6 | Questionnaire, AI plans (BYOK), tracking, adaptive coach | Weeks 7–18 |
| **M2 — Beta** | 7–9 | Physique projection, wearables, store + payments | Weeks 19–30 |
| **M3 — Community & Pros** | 10–13 | Wellness module, community, professionals, sports | Weeks 31–44 |
| **M4 — Launch** | 14 | Hardened, audited, compliant public launch | Weeks 45–52 |

Estimates assume a team of about 4–6 engineers, 1 designer, part-time medical/legal advisors. Adjust to your team.

## 2. Gating Items (do not skip)

- [ ] Engage an Indian data-protection / health-law counsel before collecting real user data (DPDP Act 2023 + Rules).
- [ ] Form a medical advisory board (physician, registered dietitian, sports-medicine doctor, sexual-health clinician, psychologist).
- [ ] Register DLT templates for OTP SMS; get Razorpay merchant approval; decide GST registration.
- [ ] Appoint a Grievance Officer and publish contact details (IT Rules / DPDP).
- [ ] Do not ship Phase 10 (intimate wellness) or Phase 12 (professionals) until legal and medical review is signed off.
- [ ] DPIA completed before Phase 3 goes to real users.

## 3. Phases

### Phase 1 — Foundation, Auth and Security Baseline
**Goal:** a secure, deployable skeleton everything else builds on.
- [ ] Monorepo (npm workspaces), lint, format, typecheck, commit hooks
- [ ] OpenAPI docs; (decision: staying on Express + TypeScript instead of NestJS; env validation done with zod)
- [ ] PostgreSQL + Prisma; migrations; seed; row-level security policies
- [ ] Redis + BullMQ worker app
- [ ] Auth: phone OTP, email/password (Argon2id), Google sign-in, magic link
- [ ] MFA (TOTP) and passkeys; session rotation; device list and revoke
- [ ] Forgot / reset password, email verification, rate limits, CAPTCHA, breached-password check
- [ ] 18+ age gate and Terms/Privacy acceptance with versioned consent records
- [ ] Field-level encryption service (KMS envelope encryption)
- [ ] Audit log, structured logging without PII, Sentry
- [ ] CI/CD, Docker Compose for local dev, staging environment in an India region

**Acceptance:** auth flows pass E2E tests; IDOR tests pass; secrets scan clean; staging deploy works.
**Risks:** OTP provider delays (DLT); over-building auth. Consider a managed provider if timelines slip.

### Phase 2 — Marketing Website and Legal Pages
**Goal:** a public, attractive site that converts visitors to sign-ups.
- [ ] Design system: tokens, components, motion library, dark and light mode
- [ ] Landing page: hero, how it works, features, AI preview, pricing, FAQ, trust section
- [ ] Social media links (admin-configurable), newsletter and waitlist
- [ ] Sections for community, find-a-pro and sports (teasers)
- [ ] Legal: Terms, Privacy, Health-Data Consent, Cookie, AI-Use Disclosure, Medical Disclaimer
- [ ] English and Hindi copy; SEO, sitemap, OG images; Lighthouse 90+

**Acceptance:** Lighthouse performance, accessibility and SEO at 90+; legal pages reviewed by counsel.

### Phase 3 — Onboarding Questionnaire and Profile
**Goal:** collect the full health profile safely.
- [ ] 12-step wizard with save and resume, unit toggle, explanations of why each item is asked
- [ ] Zod schemas shared between web and API; versioned answer history
- [ ] Guided photo capture (silhouettes, EXIF strip, encrypted private storage, signed URLs)
- [ ] PAR-Q+ style red-flag screening and "see a doctor first" gate
- [ ] Granular consent toggles (AI processing, images, wearables, marketing)
- [ ] Regional Indian food-preference capture (cuisine, veg/Jain/halal, fasting days)
- [ ] Profile edit, data export, delete account

**Acceptance:** a user can complete, leave and resume the questionnaire; deletion removes data and images.

### Phase 4 — BYOK AI Layer, Safety Engine and Plan Generation
**Goal:** safe, structured diet and exercise plans using the user's own API key.
- [ ] Provider adapter interface (text, structured, vision, image, stream)
- [ ] Adapters: OpenAI, Anthropic, Google Gemini, OpenRouter (then Mistral, Groq, Azure, Bedrock, Ollama)
- [ ] Key vault: envelope encryption, masked display, test connection, spend cap, rotate and revoke
- [ ] Prompt templates (versioned) with JSON-schema outputs and injection defences
- [ ] Deterministic safety engine: calorie floors, loss-rate caps, contraindications, ED screening, pregnancy rules
- [ ] Indian food database (IFCT/NIN) and meal-plan builder with grocery list
- [ ] Training-plan builder (periodised, injury-safe substitutions, home vs gym, yoga and mobility tracks)
- [ ] Plan viewer, versioning and "why this plan" explanations
- [ ] Eval suite with golden profiles (diabetic, vegan, injured knee, ED-risk, pregnant)

**Acceptance:** golden-case evals pass; no key ever appears in logs or client responses.
**Risks:** hallucinated medical advice, so keep the safety engine independent of the LLM.

### Phase 5 — Tracking and Adherence Engine
**Goal:** know whether the user is following the plan.
- [ ] Workout logger (sets, reps, load, RPE) with offline support
- [ ] Meal logger: plan quick-add, food search, barcode, photo estimate via the user's vision model
- [ ] Water, sleep, mood, weight, measurements, weekly progress photos
- [ ] Adherence scoring, streaks, drift and plateau detection
- [ ] Reminders (push, email, opt-in WhatsApp)
- [ ] Dashboards: today, weekly, monthly, photo timeline
- [ ] Weekly AI review report

**Acceptance:** adherence score matches hand-computed samples; reminders respect consent.

### Phase 6 — Adaptive Coach
**Goal:** the plan changes when life changes.
- [ ] Coach chat with profile, plan and log context
- [ ] Plan-change diff with approve / reject (never silent overwrite)
- [ ] Auto-adjust triggers (missed workouts, stalls, injury, low recovery)
- [ ] Red-flag escalation with Indian helplines and emergency guidance

**Acceptance:** "I can't train on weekdays" produces a valid, approved new plan version.

### Phase 7 — Physique Projection
**Goal:** show an illustrative future image tied to real adherence.
- [ ] Image-provider adapters (BYOK) and async job queue with progress UI
- [ ] Consent attestation (own photos only), clothing requirement, NSFW and minor checks
- [ ] Health-bounded change limits, watermark "AI-generated projection"
- [ ] Milestone unlock logic based on adherence
- [ ] Before/after slider; opt-in shareable card with face blur

**Acceptance:** projections are watermarked, bounded and deletable; no image is public by default.
**Risks:** body-image harm. Make the feature optional and easy to hide.

### Phase 8 — Wearables
**Goal:** pull activity and recovery data automatically.
- [ ] Choose aggregator (Terra / Vital / Rook / Open Wearables) vs direct integrations
- [ ] Google Health Connect and Fitbit first; then Garmin, Whoop, Oura, Apple Health via companion
- [ ] OAuth, webhook verification, encrypted tokens, per-metric permissions
- [ ] Normalised schema, de-duplication, sync status UI
- [ ] Feed recovery data into the adaptive coach

**Acceptance:** a connected device syncs steps, sleep and heart rate; revoking access deletes tokens.

### Phase 9 — Store and Payments
**Goal:** sell health products.
- [ ] Catalogue, search, product pages, cart, wishlist
- [ ] Razorpay checkout (UPI, cards, netbanking), GST invoices
- [ ] Orders, shipping integration, returns, inventory
- [ ] Plan-aware recommendations with a "why you're seeing this" label
- [ ] Admin CRUD and supplement-claim compliance checks (FSSAI)

**Acceptance:** end-to-end test order with refund; invoices contain GST details.

### Phase 10 — Intimate Wellness Module
**Goal:** discreet, clinical, adult-only guidance for men and women.
- [ ] Separate opt-in consent, optional PIN or biometric lock, neutral notifications
- [ ] Questionnaires and symptom journal; pelvic-floor, lifestyle and diet guidance
- [ ] Cycle-aware training and nutrition
- [ ] Referral triggers to clinicians; no drug dosing or diagnosis
- [ ] Extra encryption, short retention, excluded from analytics and ads

**Gate:** medical and legal sign-off. **Acceptance:** content reviewed by the advisory board.

### Phase 11 — Community and Feedback
**Goal:** safe social features and a feedback loop.
- [ ] Posts (photos, workouts, meals), likes, comments, follows, groups and challenges
- [ ] Private-by-default visibility, face blur, EXIF strip
- [ ] NSFW and toxicity scanning, report / block / mute, moderator queue, appeals
- [ ] Takedown and grievance workflow (IT Rules)
- [ ] Feedback page, ticket status, public roadmap voting, help centre
- [ ] Thumbs up/down on AI output feeding evals

**Acceptance:** moderation SLAs defined; launch invite-only first.

### Phase 12 — Professionals Directory
**Goal:** recommend verified doctors, dietitians and coaches.
- [ ] Professional onboarding and credential verification (NMC / state councils, dietetic bodies, coaching bodies)
- [ ] Profiles, search, filters, ratings (verified bookings only)
- [ ] AI recommendations with explanations; sponsored labels; no pay-to-rank for clinicians
- [ ] Booking, chat, telehealth partner, time-limited per-item data sharing consent
- [ ] Professional portal and payouts

**Gate:** telemedicine guideline and fee-split review by counsel.

### Phase 13 — Sports Performance Module
**Goal:** sport-specific training, nutrition and coach recommendations.
- [ ] Sport and position profiles (cricket, football, running, badminton, kabaddi, swimming, combat and more)
- [ ] Periodised sport plans with season phases and readiness-based adjustment
- [ ] Sport nutrition (match day, hydration, weight-class safety caps, anti-doping warnings)
- [ ] Overtraining and low-energy-availability screening
- [ ] Sport KPIs, event countdown, coach recommendations from the directory
- [ ] Under-18 athletes restricted until legal review

### Phase 14 — Hardening and Launch
**Goal:** safe public launch.
- [ ] Third-party penetration test and fixes
- [ ] Load and chaos testing (including AI-provider failures)
- [ ] WCAG 2.2 AA audit; Hindi and regional-language QA
- [ ] DPDP compliance review, breach-response drill, backup restore test
- [ ] Store and Play Store listing (if shipping apps); App privacy labels
- [ ] Support runbooks, status page, monitoring alerts
- [ ] Launch checklist signed off by engineering, legal and medical advisors

## 4. Cross-Cutting Workstreams

- [ ] Design system and motion guidelines maintained across phases
- [ ] Content: exercise library, Indian recipe database, video/illustration licensing
- [ ] QA: unit, integration, Playwright E2E, authorisation (IDOR) and prompt-safety tests
- [ ] Analytics: privacy-first (self-hosted), AI cost and quality dashboards
- [ ] Documentation: ADRs in `DECISIONS.md`, API docs, runbooks

## 5. Open Decisions

| Decision | Options | Recommendation |
|---|---|---|
| Wearables | Aggregator vs direct | Aggregator first to save time |
| Auth | Build vs managed | Build on Node with proven libraries; revisit if slow |
| Hosting | AWS Mumbai / GCP Mumbai / Azure India | Pick one with managed KMS and Postgres |
| Telehealth | Partner vs build | Partner |
| Mobile apps | PWA only vs React Native | PWA first; React Native after M2 |
| Community launch | Public vs invite-only | Invite-only |

## 6. Top Risks

| Risk | Mitigation |
|---|---|
| Health-data breach | Encryption, RLS, audits, pen-test, incident runbook |
| Unsafe AI advice | Deterministic safety engine, evals, advisory board, disclaimers |
| Body-image harm | Realistic limits, optional features, ED screening |
| Regulatory exposure (DPDP, telemedicine, FSSAI) | Counsel early; conservative claims |
| BYOK friction | Setup guides, cost estimates, later managed-credits option |
| Moderation cost | Invite-only start, automated filters, clear guidelines |
