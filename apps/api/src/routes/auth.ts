import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { CONSENT_VERSION, isAdult } from "@fitfreakai/shared";
import { db } from "../lib/db.js";
import { audit, DUMMY_HASH, endSession, hashPassword, normalisePhone, passwordProblem, requireAuth, startSession, verifyPassword } from "../lib/auth.js";
import { randomOtp, randomToken, sha256 } from "../lib/crypto.js";
import { env } from "../lib/env.js";
import { send } from "../lib/notify.js";

export const authRouter = Router();

const limiter = (max: number, windowMin = 15) =>
  rateLimit({ windowMs: windowMin * 60_000, max, standardHeaders: true, legacyHeaders: false, message: { error: "Too many attempts. Please try again later." } });

const email = z.string().trim().toLowerCase().email().max(254);
const dobSchema = z.coerce.date().refine((d) => d < new Date() && d.getFullYear() > 1900, "Invalid date of birth");
const dobError = "You must be 18 or older to use FitFreakAI.";

const publicUser = (u: { id: string; email: string | null; phone: string | null; name: string | null; emailVerified: boolean; onboardingStep: number; onboardingDone: boolean }) =>
  ({ id: u.id, email: u.email, phone: u.phone, name: u.name, emailVerified: u.emailVerified, onboardingStep: u.onboardingStep, onboardingDone: u.onboardingDone });

async function recordTermsConsent(userId: string) {
  await db.consent.createMany({
    data: ["terms", "privacy"].map((type) => ({ userId, type, granted: true, version: CONSENT_VERSION })),
  });
}

async function sendVerification(userId: string, to: string) {
  const token = randomToken();
  await db.emailToken.create({ data: { userId, purpose: "verify_email", tokenHash: sha256(token), expiresAt: new Date(Date.now() + 24 * 3_600_000) } });
  await send({ kind: "email", to, subject: "Verify your FitFreakAI email", body: `${env.WEB_ORIGIN}/verify-email?token=${token}` });
}

authRouter.post("/signup", limiter(10, 60), async (req, res) => {
  const p = z.object({ name: z.string().trim().min(1).max(80), email, password: z.string(), dob: dobSchema, acceptTerms: z.literal(true) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Please check your details and accept the Terms and Privacy Policy." });
  if (!isAdult(p.data.dob)) return res.status(400).json({ error: dobError });
  const problem = passwordProblem(p.data.password);
  if (problem) return res.status(400).json({ error: problem });

  const existing = await db.user.findUnique({ where: { email: p.data.email } });
  if (existing) {
    // Do not reveal that the account exists; reply as if created, tell the real owner by email.
    await send({ kind: "email", to: p.data.email, subject: "FitFreakAI sign-up attempt", body: "Someone tried to sign up with this email. If it was you, log in or reset your password." });
    return res.status(202).json({ pending: true });
  }
  const user = await db.user.create({ data: { name: p.data.name, email: p.data.email, dob: p.data.dob, passwordHash: await hashPassword(p.data.password) } });
  await recordTermsConsent(user.id);
  await sendVerification(user.id, p.data.email);
  await startSession(req, res, user.id);
  await audit("signup", user.id, req.ip);
  res.status(201).json({ user: publicUser(user) });
});

authRouter.post("/login", limiter(10), async (req, res) => {
  const p = z.object({ email, password: z.string().max(128) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Enter your email and password." });
  const user = await db.user.findUnique({ where: { email: p.data.email } });
  const ok = await verifyPassword(user?.passwordHash ?? (await DUMMY_HASH), p.data.password);
  if (!user || !ok) { await audit("login_failed", user?.id, req.ip); return res.status(401).json({ error: "Incorrect email or password." }); }
  await startSession(req, res, user.id);
  await audit("login", user.id, req.ip);
  res.json({ user: publicUser(user) });
});

// ---- Phone OTP ----
authRouter.post("/otp/request", limiter(5), async (req, res) => {
  const p = z.object({ phone: z.string().max(20) }).safeParse(req.body);
  const phone = p.success ? normalisePhone(p.data.phone) : null;
  if (!phone) return res.status(400).json({ error: "Enter a valid 10-digit Indian mobile number." });
  const recent = await db.otpCode.count({ where: { phone, createdAt: { gt: new Date(Date.now() - 10 * 60_000) } } });
  if (recent < 3) {
    const code = randomOtp();
    await db.otpCode.create({ data: { phone, codeHash: sha256(`${phone}:${code}`), expiresAt: new Date(Date.now() + 5 * 60_000) } });
    await send({ kind: "sms", to: phone, body: `Your FitFreakAI code is ${code}. Valid for 5 minutes.` });
  }
  res.json({ sent: true }); // identical response whether or not an account exists / limit hit
});

authRouter.post("/otp/verify", limiter(10), async (req, res) => {
  const p = z.object({
    phone: z.string().max(20), code: z.string().regex(/^\d{6}$/),
    name: z.string().trim().min(1).max(80).optional(), dob: dobSchema.optional(), acceptTerms: z.literal(true).optional(),
  }).safeParse(req.body);
  const phone = p.success ? normalisePhone(p.data.phone) : null;
  if (!p.success || !phone) return res.status(400).json({ error: "Invalid code." });

  const otp = await db.otpCode.findFirst({ where: { phone, usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!otp || otp.attempts >= 5) return res.status(400).json({ error: "Invalid or expired code." });
  if (otp.codeHash !== sha256(`${phone}:${p.data.code}`)) {
    await db.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    return res.status(400).json({ error: "Invalid or expired code." });
  }

  let user = await db.user.findUnique({ where: { phone } });
  if (!user) {
    if (!p.data.name || !p.data.dob || !p.data.acceptTerms) return res.status(200).json({ needsProfile: true });
    if (!isAdult(p.data.dob)) return res.status(400).json({ error: dobError });
    user = await db.user.create({ data: { phone, phoneVerified: true, name: p.data.name, dob: p.data.dob } });
    await recordTermsConsent(user.id);
  }
  await db.otpCode.update({ where: { id: otp.id }, data: { usedAt: new Date() } });
  await startSession(req, res, user.id);
  await audit("login_otp", user.id, req.ip);
  res.json({ user: publicUser(user) });
});

// ---- Password reset & email verification ----
authRouter.post("/forgot", limiter(5, 30), async (req, res) => {
  const p = z.object({ email }).safeParse(req.body);
  if (p.success) {
    const user = await db.user.findUnique({ where: { email: p.data.email } });
    if (user) {
      const token = randomToken();
      await db.emailToken.create({ data: { userId: user.id, purpose: "reset_password", tokenHash: sha256(token), expiresAt: new Date(Date.now() + 30 * 60_000) } });
      await send({ kind: "email", to: p.data.email, subject: "Reset your FitFreakAI password", body: `${env.WEB_ORIGIN}/reset-password?token=${token}` });
    }
  }
  res.json({ ok: true }); // never reveal whether the email exists
});

authRouter.post("/reset", limiter(10, 30), async (req, res) => {
  const p = z.object({ token: z.string().min(20).max(100), password: z.string() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Invalid or expired link." });
  const problem = passwordProblem(p.data.password);
  if (problem) return res.status(400).json({ error: problem });
  const t = await db.emailToken.findUnique({ where: { tokenHash: sha256(p.data.token) } });
  if (!t || t.purpose !== "reset_password" || t.usedAt || t.expiresAt < new Date()) return res.status(400).json({ error: "Invalid or expired link." });
  await db.$transaction([
    db.emailToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
    db.user.update({ where: { id: t.userId }, data: { passwordHash: await hashPassword(p.data.password) } }),
    db.session.deleteMany({ where: { userId: t.userId } }), // sign out everywhere
  ]);
  await audit("password_reset", t.userId, req.ip);
  res.json({ ok: true });
});

authRouter.post("/verify-email", limiter(20), async (req, res) => {
  const p = z.object({ token: z.string().min(20).max(100) }).safeParse(req.body);
  const t = p.success ? await db.emailToken.findUnique({ where: { tokenHash: sha256(p.data.token) } }) : null;
  if (!t || t.purpose !== "verify_email" || t.usedAt || t.expiresAt < new Date()) return res.status(400).json({ error: "Invalid or expired link." });
  await db.$transaction([
    db.emailToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
    db.user.update({ where: { id: t.userId }, data: { emailVerified: true } }),
  ]);
  res.json({ ok: true });
});

authRouter.post("/resend-verification", requireAuth, limiter(3, 30), async (req, res) => {
  const user = await db.user.findUnique({ where: { id: req.userId! } });
  if (user?.email && !user.emailVerified) await sendVerification(user.id, user.email);
  res.json({ ok: true });
});

authRouter.post("/logout", async (req, res) => { await endSession(req, res); res.json({ ok: true }); });

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await db.user.findUnique({ where: { id: req.userId! } });
  if (!user) return res.status(401).json({ error: "Not signed in" });
  res.json({ user: publicUser(user) });
});
