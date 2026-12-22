import { Router } from "express";
import multer from "multer";
import sharp from "sharp";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { CONSENT_TYPES, CONSENT_VERSION, PHOTO_ANGLES, REQUIRED_CONSENTS, STEPS, STEP_IDS, isAdult, screen, stepSchema } from "@fitfreakai/shared";
import { db } from "../lib/db.js";
import { audit, endSession, requireAuth, verifyPassword } from "../lib/auth.js";
import { decryptBuf, decryptJson, encryptBuf, encryptJson } from "../lib/crypto.js";

export const profileRouter = Router();
profileRouter.use(requireAuth);

const here = path.dirname(fileURLToPath(import.meta.url));
const STORAGE = path.resolve(here, "../../storage");

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 } });

/** Latest decrypted answers per step. */
async function loadAnswers(userId: string) {
  const rows = await db.profileAnswer.findMany({ where: { userId }, orderBy: { version: "desc" } });
  const out: Record<string, Record<string, unknown>> = {};
  for (const r of rows) if (!(r.step in out)) out[r.step] = decryptJson(r.dataEnc);
  return out;
}

async function latestConsents(userId: string) {
  const rows = await db.consent.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
  const out: Record<string, boolean> = {};
  for (const r of rows) out[r.type] = r.granted;
  return out;
}

profileRouter.get("/", async (req, res) => {
  const userId = req.userId!;
  const [user, answers, consents, photos] = await Promise.all([
    db.user.findUnique({ where: { id: userId } }),
    loadAnswers(userId), latestConsents(userId),
    db.photo.findMany({ where: { userId }, select: { id: true, angle: true, createdAt: true } }),
  ]);
  res.json({ onboardingStep: user?.onboardingStep ?? 0, onboardingDone: user?.onboardingDone ?? false, answers, consents, photos, screening: screen(answers) });
});

profileRouter.put("/step/:id", async (req, res) => {
  const step = STEPS.find((s) => s.id === req.params.id);
  if (!step || step.special) return res.status(404).json({ error: "Unknown step" });
  // Drop empty values so optional fields can be left blank, then validate strictly.
  const cleaned = Object.fromEntries(Object.entries(req.body ?? {}).filter(([, v]) => v !== "" && v !== null && v !== undefined));
  const parsed = stepSchema(step).safeParse(cleaned);
  if (!parsed.success) {
    return res.status(400).json({ error: "Please check your answers.", fields: parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });
  }
  const userId = req.userId!;
  const last = await db.profileAnswer.findFirst({ where: { userId, step: step.id }, orderBy: { version: "desc" } });
  await db.profileAnswer.create({ data: { userId, step: step.id, version: (last?.version ?? 0) + 1, dataEnc: encryptJson(parsed.data) } });
  const idx = STEP_IDS.indexOf(step.id);
  const user = await db.user.findUnique({ where: { id: userId } });
  if (user && idx + 1 > user.onboardingStep) await db.user.update({ where: { id: userId }, data: { onboardingStep: idx + 1 } });
  res.json({ ok: true, screening: screen(await loadAnswers(userId)) });
});

/** Skip a sensitive optional step. */
profileRouter.post("/step/:id/skip", async (req, res) => {
  const step = STEPS.find((s) => s.id === req.params.id);
  if (!step?.optional) return res.status(400).json({ error: "This step cannot be skipped." });
  const idx = STEP_IDS.indexOf(step.id);
  const user = await db.user.findUnique({ where: { id: req.userId! } });
  if (user && idx + 1 > user.onboardingStep) await db.user.update({ where: { id: user.id }, data: { onboardingStep: idx + 1 } });
  res.json({ ok: true });
});

// ---- Photos: re-encoded (strips EXIF/GPS), encrypted at rest, served only to the owner ----
profileRouter.post("/photos/:angle", upload.single("photo"), async (req, res) => {
  const angle = req.params.angle;
  if (!(PHOTO_ANGLES as readonly string[]).includes(angle)) return res.status(400).json({ error: "Unknown angle" });
  if (!req.file) return res.status(400).json({ error: "No photo uploaded" });
  const userId = req.userId!;
  const consents = await latestConsents(userId);
  if (!consents.image_processing) return res.status(403).json({ error: "Please consent to photo processing first." });
  let clean: Buffer;
  try {
    const img = sharp(req.file.buffer, { failOn: "error", limitInputPixels: 50_000_000 });
    const meta = await img.metadata();
    if (!["jpeg", "png", "webp"].includes(meta.format ?? "")) return res.status(400).json({ error: "Use a JPEG, PNG or WebP image." });
    clean = await img.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer(); // metadata dropped by default
  } catch { return res.status(400).json({ error: "That file is not a valid image." }); }

  await mkdir(STORAGE, { recursive: true });
  const old = await db.photo.findMany({ where: { userId, angle } });
  const file = `${randomUUID()}.bin`;
  await writeFile(path.join(STORAGE, file), encryptBuf(clean));
  const photo = await db.photo.create({ data: { userId, angle, file } });
  for (const o of old) { await rm(path.join(STORAGE, o.file), { force: true }); await db.photo.delete({ where: { id: o.id } }); }
  res.status(201).json({ id: photo.id, angle });
});

profileRouter.get("/photos/:id", async (req, res) => {
  const photo = await db.photo.findFirst({ where: { id: req.params.id, userId: req.userId! } }); // owner check
  if (!photo) return res.status(404).json({ error: "Not found" });
  const buf = decryptBuf(await readFile(path.join(STORAGE, photo.file)));
  res.set({ "Content-Type": "image/jpeg", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" }).send(buf);
});

profileRouter.delete("/photos/:id", async (req, res) => {
  const photo = await db.photo.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!photo) return res.status(404).json({ error: "Not found" });
  await rm(path.join(STORAGE, photo.file), { force: true });
  await db.photo.delete({ where: { id: photo.id } });
  res.json({ ok: true });
});

// ---- Consents (append-only history) ----
profileRouter.put("/consents", async (req, res) => {
  const p = z.partialRecord(z.enum(CONSENT_TYPES), z.boolean()).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Invalid consent payload" });
  const userId = req.userId!;
  const current = await latestConsents(userId);
  const changes = Object.entries(p.data).filter(([t, g]) => current[t] !== g);
  if (changes.length) await db.consent.createMany({ data: changes.map(([type, granted]) => ({ userId, type, granted, version: CONSENT_VERSION })) });
  await audit("consent_update", userId, req.ip);
  res.json({ consents: await latestConsents(userId) });
});

profileRouter.post("/complete", async (req, res) => {
  const userId = req.userId!;
  const [user, answers, consents] = await Promise.all([db.user.findUnique({ where: { id: userId } }), loadAnswers(userId), latestConsents(userId)]);
  if (!user?.dob || !isAdult(user.dob)) return res.status(403).json({ error: "You must be 18 or older." });
  const missing = REQUIRED_CONSENTS.filter((c) => !consents[c]);
  if (missing.length) return res.status(400).json({ error: "Please accept the required consents.", missing });
  const incomplete = STEPS.filter((s) => !s.special && !s.optional && !(s.id in answers)).map((s) => s.id);
  if (incomplete.length) return res.status(400).json({ error: "Some steps are incomplete.", incomplete });
  await db.user.update({ where: { id: userId }, data: { onboardingDone: true } });
  res.json({ ok: true, screening: screen(answers) });
});

// ---- Data portability & erasure ----
profileRouter.get("/export", async (req, res) => {
  const userId = req.userId!;
  const [user, answers, consents, history, aiPlan, progressLogs, adjustments, checkIns, nutritionLogs, sessions, preferences] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { id: true, email: true, phone: true, name: true, dob: true, createdAt: true } }),
    loadAnswers(userId), db.consent.findMany({ where: { userId } }), db.auditLog.findMany({ where: { userId } }),
    db.aiPlan.findUnique({ where: { userId } }),
    db.progressLog.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    db.planAdjustment.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    db.weeklyCheckIn.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    db.nutritionLog.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    db.workoutSessionLog.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    db.userPreferences.findUnique({ where: { userId } }),
  ]);
  await audit("data_export", userId, req.ip);
  res.set("Content-Disposition", 'attachment; filename="fitfreakai-export.json"').json({
    exportedAt: new Date().toISOString(),
    user,
    answers,
    consents,
    generatedPlan: aiPlan ? { plan: decryptJson(aiPlan.planEnc), generatedAt: aiPlan.generatedAt } : null,
    workoutProgress: progressLogs.map((log) => ({ id: log.id, createdAt: log.createdAt, ...decryptJson<Record<string, unknown>>(log.dataEnc) })),
    planAdjustments: adjustments.map((adjustment) => ({ id: adjustment.id, createdAt: adjustment.createdAt, ...decryptJson<Record<string, unknown>>(adjustment.dataEnc) })),
    weeklyCheckIns: checkIns.map((checkIn) => ({ id: checkIn.id, createdAt: checkIn.createdAt, ...decryptJson<Record<string, unknown>>(checkIn.dataEnc) })),
    nutritionLogs: nutritionLogs.map((log) => ({ id: log.id, createdAt: log.createdAt, ...decryptJson<Record<string, unknown>>(log.dataEnc) })),
    workoutSessions: sessions.map((session) => ({ id: session.id, createdAt: session.createdAt, ...decryptJson<Record<string, unknown>>(session.dataEnc) })),
    preferences: preferences ? decryptJson(preferences.dataEnc) : null,
    activity: history,
  });
});

profileRouter.post("/delete-account", async (req, res) => {
  const p = z.object({ confirm: z.literal("DELETE"), password: z.string().optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Type "DELETE" to confirm.' });
  const userId = req.userId!;
  const user = await db.user.findUnique({ where: { id: userId } });
  if (user?.passwordHash && !(p.data.password && (await verifyPassword(user.passwordHash, p.data.password)))) return res.status(403).json({ error: "Password is incorrect." });
  const photos = await db.photo.findMany({ where: { userId } });
  for (const ph of photos) await rm(path.join(STORAGE, ph.file), { force: true });
  await db.emailToken.deleteMany({ where: { userId } });
  await audit("account_deleted", undefined, req.ip); // no userId retained
  await db.user.delete({ where: { id: userId } }); // cascades sessions, consents, answers, photos
  await endSession(req, res);
  res.json({ ok: true });
});
