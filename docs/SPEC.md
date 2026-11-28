# MASTER PROMPT — "FitFreakAI": AI Personal Health, Fitness, Nutrition & Wellness Platform

> Paste everything below the line into your AI coding assistant (Claude Code, Cursor, etc.). Build in the phases listed in section 16, not all at once. App name, stack, colours and target market (India) are already filled in.

---

## 1. ROLE & GOAL

You are a senior full-stack architect, security engineer, and product designer. Build a production-grade, responsive web application (PWA first, mobile-app ready) called **FitFreakAI**. It is an AI-driven personal health platform. It collects a deep profile of the user, generates personalised exercise (gym, calisthenics, yoga, martial arts, mobility, etc.) and diet plans, tracks adherence, adapts plans when life changes, projects a visual "future physique", integrates wearables, and sells health products.

**Key business constraint:** AI costs must NOT fall on us. Users bring their own API key (BYOK) for the AI provider of their choice. The app must be provider-agnostic.

**Primary audience:** fitness enthusiasts, beginners, people with health goals. Tone: energetic, motivating, inclusive, never shaming.

## 1A. TARGET MARKET: INDIA (launch market)
- Primary compliance: **DPDP Act 2023 + DPDP Rules** (verifiable consent, notice in English + Hindi/regional languages, Consent Manager readiness, grievance officer, breach reporting, data-principal rights, children's data restrictions), IT Act 2000 / SPDI Rules, IT Rules 2021 (intermediary obligations for community content), Telemedicine Practice Guidelines (NMC), FSSAI (food/supplement labelling and claims), Drugs & Magic Remedies Act and ASCI advertising guidelines (no cure/miracle claims), Consumer Protection (E-Commerce) Rules 2020, GST, Legal Metrology for products, CDSCO medical-device boundary.
- **Data residency:** host in an India region (AWS Mumbai/Hyderabad, GCP Mumbai, or Azure India); keep health data and photos in India by default.
- **Payments:** Razorpay (UPI, cards, netbanking, wallets, EMI) with GST invoices; Stripe optional later for international.
- **Localisation:** English + Hindi first, architecture ready for Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi; ₹ currency; metric units; **regional Indian food database** (IFCT 2017 / NIN data, regional cuisines, thali-based meal planning, veg/non-veg/Jain/vegan/Sattvic, fasting days and festivals like Navratri, Ekadashi, Ramzan); Indian-gym-friendly equipment assumptions; budget-aware plans (dal, paneer, soya, eggs, curd, seasonal produce).
- **Sign-in:** phone number + OTP (primary, India-friendly) alongside email/Google; OTP via compliant DLT-registered SMS/WhatsApp provider.
- **Reach:** mobile-first (most users on mid-range Android over 4G), lightweight pages, low-data mode, WhatsApp reminders (opt-in), Google Fit / Health Connect and Indian wearables (Noise, boAt, Fire-Boltt via Health Connect where possible).
- **Professionals:** verify against NMC/State Medical Councils registry, Indian dietetic bodies, sports-authority/coach certifications.
- **Intimate-wellness content:** keep medically framed and tasteful for Indian cultural context; discreet by default.

## 2. TECH STACK: NODE.JS + REACT (fixed; override only with justification)

- **Frontend:** React 18+ with TypeScript via Vite (SPA/PWA) or Next.js if SSR/SEO for the marketing site is needed (recommended: Next.js for marketing + app shell); Tailwind CSS, shadcn/ui, Framer Motion, Recharts, TanStack Query, React Hook Form + Zod, PWA (service worker, installable, offline logging), i18next (English + Hindi first).
- **Backend:** Node.js 20+ with TypeScript, **NestJS** (or Express/Fastify) REST + OpenAPI; PostgreSQL (Prisma) with row-level security + Redis (queues, rate limits, sessions) + S3-compatible object storage in an India region + BullMQ workers for long AI/image jobs. Monorepo (pnpm/Turborepo): `apps/web`, `apps/api`, `apps/worker`, `packages/ai-providers`, `packages/ui`, `packages/shared`.
- **Auth:** Custom or Auth.js-style on Node with Argon2id; phone OTP + email/password, Google sign-in, magic link, MFA (TOTP + passkeys/WebAuthn).
- **Payments/store:** Razorpay (UPI, cards, netbanking) — never touch raw card data (PCI-DSS SAQ-A).
- **Infra:** Docker, CI/CD, IaC (Terraform), staging + prod, observability (OpenTelemetry, Sentry), feature flags.

## 3. PRODUCT MODULES

### 3.1 Marketing / Landing site (public)
- Hero with bold headline, animated transformation visual, primary CTA ("Start free"), secondary CTA ("See how it works").
- Sections: problem → solution; how it works (4 steps: Tell us about you → Get your plan → Track & adapt → See your future self); feature grid; AI-physique preview slider (before/after, clearly labelled "illustrative"); wearable integrations logos; diet localisation showcase ("food from your region"); wellness/intimate-health section (discreet, tasteful); **community showcase**; **"Find a pro" (doctors, dietitians, coaches) section**; **sports-performance section**; store preview; pricing; testimonials (only real or clearly marked samples); FAQ; trust & privacy section (encryption, BYOK, data export/delete); blog/SEO; footer.
- Footer/header: **social media handles** (Instagram, YouTube, X, Facebook, LinkedIn, TikTok, Discord/Telegram — configurable from admin), legal links, contact, newsletter signup.
- **Auth pages:** Sign up, Login, Forgot password, Reset password, Verify email, MFA challenge, Social login. Include rate limiting, CAPTCHA (hCaptcha/Turnstile), breached-password check (HIBP k-anonymity), generic error messages (no account enumeration), and short-lived single-use reset tokens.
- Performance targets: Lighthouse ≥ 90 (performance, accessibility, SEO), LCP < 2.5s, respects `prefers-reduced-motion`.

### 3.2 Onboarding questionnaire (multi-step wizard)
Progress bar, save-and-resume, skip-for-now on sensitive items, friendly microcopy, unit toggle (metric/imperial), explain *why* each item is asked. Steps:

1. **Basics:** age/DOB (18+ gate; see compliance), sex at birth, gender identity (optional), height, weight, location (country/state/city), language, timezone.
2. **Body composition & type:** body fat % (known / estimate / unknown), waist/hip/chest/arm/thigh measurements, somatotype self-assessment (ecto/meso/endo) with illustrated help, muscle-mass distribution (e.g. upper/lower dominance, problem areas), posture notes, flexibility.
3. **Photos:** front, back, left, right (+ optional relaxed/flexed). Guided camera UI with pose silhouettes, lighting tips, on-device blur/crop option, explicit consent screen, EXIF stripping, encrypted storage, easy delete.
4. **Goals & physique requirements:** fat loss, muscle gain, recomposition, strength, endurance, mobility, posture, sport-specific, stress reduction, sexual wellness, general health; target weight/look; timeline; priority body areas.
5. **Strength baseline:** known 1RMs or rep-max tests (squat, deadlift, bench, OHP, pull-ups, push-ups, plank), experience level, preferred training styles (gym, home, calisthenics, yoga, pilates, martial arts, running, swimming, dance…), equipment available, days/week & session length.
6. **Medical & physical history:** conditions, injuries, surgeries, medications, allergies, pain areas, family history, pregnancy/postpartum (if applicable), recent labs (optional upload). Red-flag screening (PAR-Q+) that triggers a "talk to your doctor first" gate.
7. **Mental & lifestyle:** mood, stress, anxiety/depression screening (PHQ-2/GAD-2 style, non-diagnostic), sleep quality/duration, energy levels, motivation, past diet/fitness failures, body-image concerns.
8. **Routine challenges:** work hours, shift work, travel, commute, kids/caregiving, free slots in the week, budget.
9. **Habitual challenges:** smoking, alcohol, late-night eating, sugar cravings, sedentary time, screen time, emotional eating, skipped meals, hydration.
10. **Food profile:** diet type (veg/vegan/eggetarian/non-veg/halal/jain/kosher/etc.), allergies/intolerances, cuisine & regional preferences, taste (spicy/sweet/…), dislikes, cooking skill/time, meals per day, eating-out frequency, supplements used, local grocery availability and budget.
11. **Sexual & intimate wellness (optional, separate gated module — see 3.8).**
12. **Review & consent screen:** summary, edit any step, granular consent toggles (AI processing, image processing, wearable data, marketing), disclaimers.

Validate with Zod; store each answer with timestamp and version so profile history is tracked.

### 3.3 AI Plan Generation
- Inputs: full profile + latest tracked data + goals.
- Outputs (structured JSON validated against a schema, then rendered nicely):
  - **Baseline analysis:** BMI/BMR/TDEE, estimated body-fat range, risk flags, realistic timeline, caveats.
  - **Training plan:** periodised weekly schedule (progressive overload, deloads), exercises with sets/reps/RPE/rest, video/illustration links, form cues, regressions/progressions, warm-up/cool-down; yoga/mobility/martial-art tracks where relevant; home vs gym variants; injury-safe substitutions.
  - **Diet plan:** calories & macros, micronutrient notes, 7–14 day meal plans built from **region-specific, culturally appropriate foods** matching taste/allergies/budget, grocery list, swaps, restaurant/eating-out guidance, hydration, supplement guidance (conservative, evidence-based), festival/fasting-day handling.
  - **Lifestyle plan:** sleep, stress, habit-stacking and behaviour-change micro-goals.
- Safety layer (deterministic, not LLM-only): calorie floors, max weekly weight-loss rate, contraindication rules from medical history, eating-disorder risk screening → supportive resources instead of aggressive plans, pregnancy/minor/medical-condition handling, always "consult a professional" where flagged.
- Version every plan; show "why this plan" explanations; allow regenerate / compare versions.

### 3.4 Tracking & Adherence
- **Daily logging:** workout check-in (sets/reps/weight, RPE, duration), meal logging (quick-add from plan, search a food DB such as Open Food Facts/USDA/IFCT, barcode scan, photo-to-meal estimate via user's vision-capable AI), water, sleep, mood, energy, steps, body weight, measurements, progress photos (weekly/monthly reminders).
- **Adherence engine:** compute compliance scores (workout %, calorie/macro adherence, streaks, consistency), detect drift/plateaus/overtraining, and surface insights ("You skip leg day on Fridays — want to move it?").
- Smart reminders (push/email/WhatsApp opt-in), gamification (streaks, badges, challenges, leaderboards that are opt-in and privacy-safe), weekly AI review report.
- Dashboards: today view, weekly/monthly trends, body-measurement charts, photo timeline.

### 3.5 Adaptive Coaching (chat + plan edits)
- AI coach chat with full context (profile, plan, logs). User can say: "I can't train on weekdays", "knee hurts", "I'm travelling for 10 days", "I hate paneer", "budget is lower".
- The AI proposes a **diff** of plan changes → user approves → new plan version. Never silently overwrite.
- Auto-adjust triggers: missed workouts, weight stalls, new injury, wearable recovery data (low HRV/sleep).
- Guardrails: no diagnosis, escalation to professionals on red-flag phrases (chest pain, suicidal ideation, severe symptoms) with local emergency/helpline info.

### 3.6 AI Physique Projection (image generation)
- Using user photos + plan adherence data, generate **illustrative** projected images at milestones (e.g. 4/8/12 weeks, goal) — with a "next milestone" view that only unlocks/updates based on real adherence.
- Pipeline: pose/face-aware image-to-image (provider-pluggable: OpenAI image, Google Imagen/Gemini image, Stability, Replicate/Flux, etc.), strictly user's own BYOK; async job queue with progress UI.
- Safeguards: realistic, health-bounded changes (no extreme/unhealthy bodies), always watermark "AI-generated projection — results vary", no nudity generation, require clothing/fitness-wear photos, only the account owner's own photos (consent attestation), block minors, refuse celebrity/other-person images, no sharing without explicit action, delete on request. Show a disclaimer and avoid promising outcomes.
- Provide before/after slider and shareable (opt-in, watermarked, face-blur option) cards.

### 3.7 Wearable & Health Data Integrations
- Connect via OAuth/SDKs: Apple Health (HealthKit, needs iOS companion/Shortcuts), Google Health Connect (Android), Fitbit, Garmin, Whoop, Oura, Polar, Withings, Strava, Samsung Health, plus aggregators (Terra, Vital, Rook, Open Wearables) to reduce effort.
- Data: steps, HR, resting HR, HRV, sleep stages, workouts, VO2max, weight/body-fat, glucose (CGM, e.g., Dexcom/Libre via partners), BP.
- Granular per-metric permissions, revoke anytime, token encryption, webhook verification, sync status UI, de-duplication across sources, normalised unit schema.
- Medical-data providers (FHIR/HL7, labs): optional import via SMART-on-FHIR where legally appropriate; treat as high-sensitivity.

### 3.8 Sexual & Intimate Wellness Module (Male / Female)
- Separate, opt-in, discreet section (hidden by default, optional PIN/biometric lock, neutral app-icon/notification text, excluded from marketing emails and analytics).
- Adults only (18+). Educational, clinical, non-explicit, inclusive of all genders and orientations.
- Topics: libido, erectile function, premature ejaculation, stamina, pelvic-floor (Kegels/reverse Kegels), hormones/testosterone/menopause/PCOS context, menstrual-cycle-aware training & nutrition, fertility awareness, pain during intercourse, vaginismus, postpartum recovery, stress/performance anxiety, relationship communication, sleep, lifestyle & nutrition factors, safe-sex information.
- Output: lifestyle, exercise (pelvic floor, mobility, cardio), diet and habit guidance, evidence-based education, tracking (symptom journal), and **clear referral triggers** to urologists/gynaecologists/sexual-health clinicians/therapists. No prescription-drug dosing advice, no unverified supplement claims, no diagnosis.
- Optional telehealth partner referral later.
- Extra encryption + stricter retention + separate consent record; never used for ad targeting; excluded from any shared/social features.

### 3.9 Merchandise / Health Store
- Catalog (supplements, equipment, wearables, apparel, healthy foods, yoga gear), categories, search/filter, product pages, reviews, wishlist, cart, checkout (Razorpay: UPI, cards, netbanking, wallets, COD optional), coupons, taxes/GST/VAT, shipping, order tracking, returns, invoices, inventory, admin CRUD, vendor/affiliate links option.
- Contextual recommendations from plan (e.g., "Resistance bands for your home plan") — transparent ("why you're seeing this"), never based on sensitive/intimate data without explicit opt-in, no medical claims, supplement compliance labels.
- Age-restricted/regulated items handled correctly (ID gate, region blocks).

### 3.10 BYOK — Multi-Provider AI Layer
- Provider abstraction interface (`generateText`, `generateStructured`, `generateImage`, `analyzeImage`, `stream`) with adapters: OpenAI, Anthropic Claude, Google Gemini, Mistral, Groq, OpenRouter, Azure OpenAI, AWS Bedrock, Stability, Replicate, local/Ollama (self-host option).
- Settings screen: choose provider per task (text plan, chat, vision, image generation), paste API key, test connection, set monthly spend cap and model choice, show estimated token/cost before large jobs.
- **Key security:** keys encrypted at rest with envelope encryption (KMS; per-user data keys), never logged, never sent to the client after saving (masked), used server-side only (or optional client-side-only mode), rotate/revoke, redact from errors/telemetry, SSRF-safe allowlisted endpoints, per-user rate limiting, graceful fallback and clear error messages (invalid key, quota, content policy).
- Prompt layer: versioned prompt templates, JSON-schema outputs, retries, eval suite, prompt-injection defences (treat all user/photo/document text as untrusted), PII minimisation (send only what the task needs; strip identifiers).
- Clearly tell users which data goes to their chosen third-party provider (consent + link to that provider's terms).

### 3.11 Admin Panel
User management (support-safe views, no raw sensitive data by default), content CMS (exercises, recipes, blog, social links), store management, plan-template library, feature flags, analytics (privacy-preserving), audit logs, compliance requests (export/delete), role-based access with least privilege. Also: **community moderation queue** (reports, flagged images/comments, appeals), **professional verification queue** (credential review, suspension), **feedback inbox** (triage, status, roadmap publishing), sports-template library.

### 3.12 Community & Social
- **Posts:** share progress photos, workouts, meals, milestones, streaks, and text updates; photo carousel; before/after slider; optional auto-generated "milestone card" (opt-in, watermarked).
- **Engagement:** likes/reactions, threaded comments, saves, shares, follows, mentions, hashtags, notifications, a "Following" and "Discover" feed, groups/clubs (by goal, sport, city), community challenges and leaderboards (opt-in).
- **Privacy-first defaults:** everything is **private by default**; per-post visibility (only me / followers / public); face-blur and crop tools before posting; EXIF/GPS stripped; body-photo posting requires an explicit confirmation step; pseudonymous display names; **never** auto-share onboarding photos, projection images, health metrics, or anything from the intimate-wellness module; users can hide like counts, disable comments, delete posts (hard delete incl. CDN cache), and leave the community without affecting their plan.
- **Safety & moderation:** 18+ only; automated NSFW/violence image scanning and text toxicity filters before publish; report/block/mute; rate limits and spam/bot detection; rules against body-shaming, unsolicited DMs about bodies, steroid/drug sales, miracle-cure and pro-eating-disorder content ("thinspo"); commenting guardrails (kind-comment nudges); crisis keyword detection with support resources; moderator tooling, strike system, appeals, and transparent community guidelines; DMCA/notice-and-takedown workflow; trusted-flagger and audit trail.
- **Anti-comparison design:** no public weight/body-fat leaderboards by default; celebrate consistency (streaks, habits) rather than appearance; option to turn off the community entirely.

### 3.13 Feedback & Support
- Dedicated **Feedback page** (also reachable from every screen): category (bug, feature request, content error, AI-quality, store/order, praise), star rating, NPS, free text, optional screenshot/screen recording with automatic PII redaction, device/app-version attach (opt-in).
- Ticket status tracking for the user ("Received → Planned → Shipped"), email/in-app replies, public **roadmap with voting**, searchable help centre/FAQ, contact form, and live chat/chatbot with human handoff.
- Thumbs up/down and "report this advice" on every AI plan, chat reply and image; this feeds the evaluation/safety pipeline and the admin feedback inbox.
- Prompts for feedback after key moments (plan completion, 4-week mark, order delivered) without nagging; respect notification preferences.

### 3.14 Professionals Directory & Recommendations
- **Categories:** doctors (GP, endocrinologist, orthopaedist, cardiologist, urologist, gynaecologist, sports-medicine), registered dietitians/nutritionists, physiotherapists, gym/strength coaches, yoga/pilates instructors, sport-specific coaches, mental-health professionals, sexual-health specialists/therapists.
- **Profiles:** photo, bio, specialties, languages, experience, certifications, location + online availability, fees, ratings/reviews, sample programs, response time.
- **Verification:** mandatory credential submission (licence/registration number, certificate, ID), checked against official registries where available (e.g., national medical councils, dietetic associations, recognised coaching bodies), periodic re-verification, "Verified" badge only after review, ability to suspend.
- **Recommendations:** AI matches users to professionals using goals, conditions, sport, location, language, budget and gender preference — transparently explained ("recommended because…"). Triggered also by safety rules (e.g., red-flag symptoms → "see a doctor" with nearby/online options). Sexual-health and mental-health matches are surfaced only inside their opt-in modules.
- **Engagement:** search/filter/sort, book appointment (calendar sync), chat, video/telehealth (via compliant partner), shared-plan access with **explicit, time-limited, per-item consent** (user chooses what the professional can see; revocable; access is audit-logged), session notes, professional feedback on plans, review after sessions (only verified bookings can review).
- **Professional portal:** onboarding, availability, client list, plan-review tools, earnings/payouts, analytics.
- **Fairness & transparency:** clearly label sponsored/promoted listings and affiliate commissions; **no pay-to-rank for clinicians**; fake-review detection; clear statement that the platform does not employ professionals and does not provide medical care itself; liability and dispute process.

### 3.15 Sports Performance Module
- **Onboarding for athletes:** sport (cricket, football, basketball, running/marathon, swimming, cycling, badminton/tennis, athletics, combat sports/wrestling/boxing/MMA, gymnastics, kabaddi, hockey, CrossFit/hybrid, etc.), position/event, level (recreational → elite), season phase (off/pre/in-season/taper/competition), upcoming events, training history, injury history, equipment/facility access, current coach, performance benchmarks (e.g., 5K time, sprint, vertical jump, VO₂max, 1RMs).
- **Sport-specific training plans:** periodised blocks (strength, power, speed, agility, plyometrics, aerobic/anaerobic energy systems, mobility, sport-skill complementary work), position-specific demands, prehab/injury-prevention, tapering and recovery weeks, readiness-based daily adjustment from wearable data (HRV, sleep, training load/ACWR), integration with team/coach schedule.
- **Sport-specific nutrition:** daily fuelling by training load, carb-periodisation, pre/during/post-session and match-day plans, carb-loading, hydration/electrolytes/sweat-rate guidance, travel/tournament eating, recovery meals, weight-class management with **strict safety caps** (no extreme cutting/dehydration), regional food-based options, supplement guidance with **anti-doping (WADA) warnings** and batch-tested-product recommendations.
- **Athlete safety:** screening for overtraining, RED-S/low energy availability, disordered eating, concussion protocols (refer to professionals), return-to-play guidance gated by clinician; under-18 athletes handled via a separate guardian-consented flow only after legal review (default: restricted).
- **Coach & professional recommendations:** pulls sport coaches, sports physios, sports dietitians and sports-medicine doctors from the Professionals Directory (3.14) filtered by sport and location.
- **Tracking:** sport-specific KPIs (pace, power, jump height, session RPE), performance trends, PR tracking, event countdown, post-event review, share-with-coach export.
- **Community tie-in:** sport-specific groups/clubs and challenges (3.12).

## 4. UI / UX DIRECTION

- **Look:** modern, bold, "fitness-freak" energy. Dark-mode first (light mode supported). **Palette (chosen to match the dominant fitness-brand look: Nike, Gymshark, Under Armour, MuscleBlaze, Cult.fit all lead with black + a single high-energy accent):** near-black `#0A0A0A` base and `#141414`/`#1C1C1E` surfaces, **vivid energy orange-red `#FF4D1C` as the primary** (CTAs, progress rings, active states), amber `#FFB020` secondary (streaks, highlights), electric lime `#B6FF3B` used sparingly for success/"goal hit", white `#FFFFFF` and grey `#A1A1AA` text, red `#EF4444` for errors. Use gradients orange→amber on hero elements and subtle glow on key CTAs. Light mode: white/off-white `#FAFAFA` base keeping the same orange accent. Define as design tokens and verify WCAG AA contrast (orange on black passes for large/bold text; use white text on orange buttons only at bold weights or darken to `#E8400F`).
- Typography: heavy condensed display font for headings (e.g., Bebas Neue/Anton/Barlow Condensed) + clean sans (Inter/Plus Jakarta) for body.
- Motion: Framer Motion — scroll-reveal, animated counters, progress rings, streak flames, confetti on milestones, parallax hero, micro-interactions on buttons, skeleton loaders, smooth page transitions. Respect `prefers-reduced-motion`.
- Components: bento-grid dashboards, activity rings, radial progress, swipeable cards, bottom nav on mobile, sidebar on desktop, command palette.
- Fully responsive (320px → 4K), touch-friendly, PWA install, offline workout logging, accessible (WCAG 2.2 AA: contrast, focus states, screen-reader labels, keyboard nav), multilingual + RTL ready, unit and cultural localisation.

## 5. SECURITY REQUIREMENTS ("no data leak" = defence in depth; absolute guarantees do not exist, so design for minimising blast radius)

- TLS 1.3 everywhere, HSTS; AES-256 encryption at rest; field-level encryption for health, photo, intimate-wellness and API-key data; KMS-managed keys with rotation.
- Auth: Argon2id, MFA, passkeys, session rotation, device list & revoke, secure HttpOnly/SameSite cookies, CSRF protection, account lockout/throttling.
- Authorisation: strict per-user row-level security (e.g., Postgres RLS) + server-side checks on every request (IDOR tests), RBAC for admins, break-glass audited access.
- Images: private buckets, short-lived signed URLs, malware scanning, EXIF/GPS stripping, no public URLs, separate storage keys.
- OWASP Top 10 / ASVS L2 controls: input validation, output encoding, CSP, SSRF/XSS/SQLi/file-upload protections, dependency scanning (SCA), secrets in vault (never in repo), SAST/DAST in CI, container hardening.
- LLM-specific (OWASP LLM Top 10): prompt injection, insecure output handling, data exfiltration via tool use, excessive agency — AI output never executes actions without user confirmation.
- Data minimisation, pseudonymisation, retention schedules, backups encrypted + tested restores, immutable audit logs, anomaly detection, rate limiting/WAF, bot protection.
- Incident response plan, breach notification workflow (72 h GDPR), regular pen-tests, bug-bounty/responsible-disclosure page, SOC 2 readiness.
- Analytics: privacy-first (self-hosted PostHog/Plausible), no third-party trackers on health pages, no sensitive data in logs.

## 6. COMPLIANCE & LEGAL CHECKLIST (implement features + generate drafts for legal review; I'm not a lawyer — have counsel confirm per target market)

- **Privacy:** GDPR/UK-GDPR (special-category health data → explicit consent, DPIA, DPO if needed, data-processing agreements with sub-processors, SCCs for transfers), **India DPDP Act 2023** (if India), CCPA/CPRA, other regional laws (LGPD, PIPEDA, etc.), **Washington My Health My Data Act**, and similar US state laws.
- **HIPAA:** applies only if acting for covered entities; otherwise follow its safeguards as best practice. FTC Health Breach Notification Rule applies to non-HIPAA health apps.
- **Medical-device boundary:** position as general wellness/education — **not diagnosing or treating**. Avoid features that could classify as SaMD (FDA, EU MDR, CDSCO) unless pursuing clearance. Prominent disclaimers, "consult your doctor", emergency guidance.
- **AI regulation:** EU AI Act transparency (disclose AI use, label AI-generated images), FTC rules on AI claims; no deceptive "guaranteed results".
- **Biometric/image data:** consent for body photos (some jurisdictions treat as biometric/sensitive); strict retention and deletion.
- **Age:** 18+ only, age gate, no minors' data (COPPA/GDPR-K).
- **User rights:** data export (portable JSON/CSV), delete account + all data (including images and derived embeddings) with verification, consent withdrawal, access/correction, records of processing.
- **Consent management:** cookie banner (granular), versioned ToS/Privacy/Health-Data consent with audit trail.
- **Commerce:** PCI-DSS (via Stripe/Razorpay), consumer-protection and refund policy, GST/VAT/sales tax, supplement regulation (FDA DSHEA, FSSAI, EU claims rules, no disease claims), customs/restricted items, affiliate disclosures (FTC), marketplace seller terms.
- **Platform policies:** Apple HealthKit/App Store review rules (no ads from health data, privacy labels), Google Play health apps declaration, Health Connect permissions, each wearable vendor's API terms.
- **Accessibility:** WCAG 2.2 AA (and ADA/EAA exposure).
- **Content:** exercise/nutrition content reviewed by qualified professionals (certified trainers, RDs, physicians, sexologist/urologist/gynaecologist for the intimate module); cite sources; medical advisory board recommended.
- **Other:** trademarks/licensing for exercise videos, food DB licences, image-model terms of use, DMCA/takedown, cybersecurity insurance, e-sign for ToS, anti-spam (CAN-SPAM/CASL/TRAI/WhatsApp opt-in).
- **User-generated content:** EU DSA (notice-and-action, transparency, trusted flaggers), US Section 230/DMCA safe-harbour processes, India IT Rules 2021 intermediary obligations (grievance officer, takedown timelines), UK Online Safety Act; child-safety and NCII (non-consensual intimate imagery) takedown procedures; community guidelines and moderator training.
- **Professionals & telehealth:** practitioner licensing is jurisdiction-specific (a doctor may only advise users where licensed), telemedicine rules (e.g., India Telemedicine Practice Guidelines), no unlawful fee-splitting/referral-fee arrangements with clinicians, professional indemnity requirements, clear marketplace-not-provider disclaimers, data-sharing consent and DPAs with professionals.
- **Reviews:** FTC fake-review rule/consumer-protection law — only verified bookings/purchases may review, no review gating, disclose incentives.
- **Sports:** WADA/NADA anti-doping awareness (prohibited-substance warnings), minors in sport safeguarding, concussion and return-to-play protocols referred to clinicians.
- **Generate:** Terms of Service, Privacy Policy, Health Data Consent, Cookie Policy, AI-Use Disclosure, Medical Disclaimer, Refund/Shipping policies, Security whitepaper, DPIA template, ROPA, incident-response runbook.

## 7. DATA MODEL (starter)
User, Profile (versioned), Consent, QuestionnaireResponse, BodyMetrics, Photo, ProjectionImage, Plan (version, type), WorkoutSession/Set, MealLog/FoodItem, DailyCheckin, WearableConnection/WearableSample, AdherenceScore, ChatThread/Message, PlanChangeRequest(diff), AIProviderConfig (encrypted), Job, Product/Variant/Order/OrderItem/Payment/Address, Review, Notification, AuditLog, Post, PostMedia, Comment, Reaction, Follow, Group, Report/ModerationAction, Feedback/Ticket, RoadmapItem/Vote, Professional, Credential/VerificationRecord, Booking, ConsentGrant (user→professional data sharing), ProfessionalReview, SportProfile, SportPlan, PerformanceMetric, Role/Permission, SocialLink, ContentArticle.

## 8. API / ARCHITECTURE NOTES
Modular monolith first (clean domain modules, event bus), REST/tRPC + OpenAPI, webhooks for wearables/payments, idempotent job processing, caching, pagination, feature flags, blue/green deploys, multi-region-ready data residency (EU/IN/US) option.

## 9. TESTING & QUALITY
Unit + integration + E2E (Playwright), security tests (authz/IDOR, upload abuse), prompt/eval tests for plan quality and safety (golden cases: diabetic, pregnant, vegan, injured knee, ED-risk), accessibility audits, load tests, visual regression, chaos on AI-provider failures.

## 10. OBSERVABILITY & ANALYTICS
Structured logs without PII, tracing, error tracking, product funnels (onboarding drop-off), AI cost/latency/quality dashboards per provider, adherence outcome metrics.

## 11. MONETISATION (we pay no AI cost, so options are)
Freemium + Pro subscription (advanced analytics, wearables, projections, coach), store margin/affiliate, premium content/programs, B2B (gyms/corporate wellness/trainers white-label), expert marketplace (trainers, dietitians, clinicians).

## 12. IDEAS YOU MAY HAVE MISSED (include or backlog)
Trainer/dietitian/doctor portal and human-in-the-loop review of plans; telehealth & lab-test booking; barcode/grocery integrations (delivery apps, auto-cart for plan); recipe generation from fridge photo; voice logging and voice coach; real-time form-check via camera pose estimation (MediaPipe) — on-device; AR/3D body scan & avatar; mental-health tools (breathing, meditation, journaling, CBT-lite, crisis resources); menstrual-cycle & menopause modules; injury rehab/physio; sleep coaching; habit-formation engine; community, challenges, accountability partners (privacy-safe); family/couple plans; corporate wellness; team/club accounts for sports teams and gyms (coach dashboards, squad load monitoring); live classes/streamed workouts; trainer-created sellable programs; local gym/studio finder and partnerships; event/marathon registration integration; verified-expert Q&A and AMA sessions; gamified rewards & referral programme; offline mode; smartwatch companion app; calendar sync (Google/Apple) for workouts & meals; WhatsApp/Telegram reminders; Apple Watch/Wear OS apps; accessibility modes (low-vision, wheelchair-friendly workouts); senior and post-surgery modes; allergen-safe store filtering; carbon/budget-aware meal planning; "explain this plan" transparency; export to PDF/shareable plan; data-donation for research (opt-in, anonymised); status page; in-app help centre; NPS & feedback loop; localisation of exercises/foods per region.

## 13. THINGS TO WATCH / RISKS
- Body-image harm and eating-disorder risk (AI physique images can amplify this): keep projections realistic, optional, easily hidden; screen and redirect.
- AI hallucination in medical/nutrition advice: structured outputs + deterministic safety rules + professional review.
- BYOK friction: provide clear key-setup guides, free-tier provider options, cost estimates; consider a managed-credits option later.
- Image-model inconsistency (face/body identity drift) — set expectations, offer retry.
- Wearable API changes/rate limits/approval times — start with an aggregator.
- Liability for supplements/intimate health content; insurance.
- Social comparison and body-image harm from public body photos; harassment, doxxing, and non-consensual image misuse — mitigate via private defaults, moderation, and easy removal.
- Fake or incentivised reviews and unqualified "professionals" — mitigate via credential verification and verified-booking-only reviews; professional misadvice liability.
- Moderation cost/scale and legal exposure for user-generated content — consider staged launch (invite-only community first).
- Sports: doping-risk supplements, weight-cutting dangers, and minors — conservative defaults and professional referral.

## 14. DELIVERABLES
Architecture doc + diagrams; monorepo with README and `.env.example`; DB schema + migrations + seed data; the full UI above; provider-adapter library with tests; prompt templates; safety-rules engine; admin panel; CI/CD; Docker compose for local dev; security & compliance documentation; legal-policy drafts; test suites; deployment guide.

## 15. WORKING RULES FOR YOU (THE AI BUILDER)
- Ask me clarifying questions only for decisions that block progress; otherwise choose sensible defaults and record them in `DECISIONS.md`.
- Never hard-code secrets; never log sensitive data; write secure-by-default code.
- Keep each phase shippable, tested and documented before proceeding.
- Flag anything legally or medically risky rather than silently implementing it.
- Keep UI components reusable, typed, and accessible.

## 16. BUILD PHASES
1. **Foundation:** repo, design system/tokens, auth (incl. forgot password, MFA), DB, RLS, CI, security baseline.
2. **Marketing site** + legal pages + social links + waitlist.
3. **Onboarding questionnaire** + profile storage + consent management.
4. **BYOK AI layer** (text first) + safety engine + plan generation (diet + exercise) + plan viewer.
5. **Tracking & adherence engine** + dashboards + reminders.
6. **Adaptive coach chat** with plan-diff approval.
7. **Photo capture + image-projection pipeline** with safeguards.
8. **Wearable integrations** (aggregator first).
9. **Store/merchandise** + payments + admin.
10. **Intimate-wellness module** (after legal/medical review).
11. **Community & social** (posts, likes, comments, moderation) + **Feedback & support page**.
12. **Professionals directory** (verification, booking, consent-based plan sharing) + professional portal.
13. **Sports performance module** (sport-specific plans, nutrition, coach recommendations).
14. **Hardening:** pen-test, load test, accessibility audit, compliance review, launch checklist.

Start with Phase 1: first output the architecture, folder structure, data model, and a risk register for my approval, then begin implementation.
