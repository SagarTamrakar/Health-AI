import { Router } from "express";
import { z } from "zod";
import { db } from "../lib/db.js";
import { requireAuth } from "../lib/auth.js";
import { decryptJson, encryptJson } from "../lib/crypto.js";

export const progressRouter = Router();
progressRouter.use(requireAuth);

const progressSchema = z.object({
  exercise: z.string().trim().min(1).max(120),
  targetSets: z.string().trim().min(1).max(40),
  targetReps: z.string().trim().min(1).max(60),
  completedSets: z.number().int().min(0).max(30),
  completedReps: z.number().int().min(0).max(200),
  weightKg: z.number().min(0).max(1000).nullable(),
  variation: z.string().trim().max(120).optional(),
  sets: z.array(z.object({
    completed: z.boolean(),
    reps: z.number().int().min(0).max(200),
    weightKg: z.number().min(0).max(1000).nullable(),
    assistanceKg: z.number().min(0).max(1000).nullable().optional(),
  })).max(30).optional(),
  effort: z.number().int().min(1).max(10),
  issue: z.enum(["none", "too_heavy", "could_not_complete", "pain", "equipment", "other"]),
  note: z.string().trim().max(500).optional(),
});

const checkInSchema = z.object({
  plannedWorkouts: z.number().int().min(0).max(14),
  completedWorkouts: z.number().int().min(0).max(14),
  energy: z.number().int().min(1).max(5),
  sleepHours: z.number().min(0).max(24),
  soreness: z.number().int().min(1).max(5),
  mood: z.number().int().min(1).max(5),
  stress: z.number().int().min(1).max(5),
  weightKg: z.number().min(25).max(500).nullable(),
  waistCm: z.number().min(30).max(250).nullable(),
  manageable: z.enum(["yes", "somewhat", "no"]),
  scheduleChanged: z.boolean(),
  equipmentChanged: z.boolean(),
  note: z.string().trim().max(500).optional(),
}).refine((entry) => entry.completedWorkouts <= entry.plannedWorkouts, {
  message: "Completed workouts cannot exceed planned workouts.",
  path: ["completedWorkouts"],
});

const nutritionSchema = z.object({
  meal: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(400),
  portion: z.enum(["small", "usual", "large", "unknown"]),
  hydrationMl: z.number().int().min(0).max(10_000).nullable(),
  followedPlan: z.enum(["yes", "modified", "no"]),
  note: z.string().trim().max(300).optional(),
});

const workoutSessionSchema = z.object({
  session: z.string().trim().min(1).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }),
  status: z.enum(["completed", "skipped", "modified"]),
  note: z.string().trim().max(300).optional(),
});

const preferencesSchema = z.object({
  units: z.enum(["metric", "imperial"]),
  simpleLanguage: z.boolean(),
  outcomes: z.array(z.enum(["consistency", "strength", "energy", "sleep", "mood", "weight", "waist"])).min(1).max(7),
  reminders: z.object({
    workouts: z.object({ enabled: z.boolean(), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), days: z.array(z.number().int().min(0).max(6)).max(7) }),
    checkIn: z.object({ enabled: z.boolean(), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), day: z.number().int().min(0).max(6) }),
  }),
});

progressRouter.get("/", async (req, res) => {
  const logs = await db.progressLog.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  res.json({ entries: logs.map((log) => ({ id: log.id, createdAt: log.createdAt, ...decryptJson<Record<string, unknown>>(log.dataEnc) })) });
});

progressRouter.post("/", async (req, res) => {
  const parsed = progressSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please check the exercise results and try again." });

  const [healthConsent, plan] = await Promise.all([
    db.consent.findFirst({ where: { userId: req.userId!, type: "health_data" }, orderBy: { createdAt: "desc" } }),
    db.aiPlan.findUnique({ where: { userId: req.userId! } }),
  ]);
  if (!healthConsent?.granted) return res.status(403).json({ error: "Health-data consent is required to save workout progress." });
  if (!plan) return res.status(400).json({ error: "Generate a workout plan before recording progress." });
  const savedPlan = decryptJson<{ training?: { sessions?: { exercises?: { name?: string }[] }[] } }>(plan.planEnc);
  const plannedExercises = savedPlan.training?.sessions?.flatMap((session) => session.exercises ?? []) ?? [];
  if (!plannedExercises.some((exercise) => exercise.name === parsed.data.exercise)) {
    return res.status(400).json({ error: "Choose an exercise from your current workout plan." });
  }

  const saved = await db.progressLog.create({
    data: { userId: req.userId!, dataEnc: encryptJson(parsed.data) },
  });
  res.status(201).json({ entry: { id: saved.id, createdAt: saved.createdAt, ...parsed.data } });
});

progressRouter.get("/check-ins", async (req, res) => {
  const rows = await db.weeklyCheckIn.findMany({ where: { userId: req.userId! }, orderBy: { createdAt: "desc" }, take: 26 });
  res.json({ entries: rows.map((row) => ({ id: row.id, createdAt: row.createdAt, ...decryptJson<Record<string, unknown>>(row.dataEnc) })) });
});

progressRouter.post("/check-ins", async (req, res) => {
  const parsed = checkInSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please check your weekly check-in answers." });
  const healthConsent = await db.consent.findFirst({ where: { userId: req.userId!, type: "health_data" }, orderBy: { createdAt: "desc" } });
  if (!healthConsent?.granted) return res.status(403).json({ error: "Health-data consent is required to save check-ins." });
  const saved = await db.weeklyCheckIn.create({ data: { userId: req.userId!, dataEnc: encryptJson(parsed.data) } });
  res.status(201).json({ entry: { id: saved.id, createdAt: saved.createdAt, ...parsed.data } });
});

progressRouter.get("/nutrition", async (req, res) => {
  const rows = await db.nutritionLog.findMany({ where: { userId: req.userId! }, orderBy: { createdAt: "desc" }, take: 100 });
  res.json({ entries: rows.map((row) => ({ id: row.id, createdAt: row.createdAt, ...decryptJson<Record<string, unknown>>(row.dataEnc) })) });
});

progressRouter.post("/nutrition", async (req, res) => {
  const parsed = nutritionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please check the meal details." });
  const healthConsent = await db.consent.findFirst({ where: { userId: req.userId!, type: "health_data" }, orderBy: { createdAt: "desc" } });
  if (!healthConsent?.granted) return res.status(403).json({ error: "Health-data consent is required to save meal check-ins." });
  const saved = await db.nutritionLog.create({ data: { userId: req.userId!, dataEnc: encryptJson(parsed.data) } });
  res.status(201).json({ entry: { id: saved.id, createdAt: saved.createdAt, ...parsed.data } });
});

progressRouter.get("/sessions", async (req, res) => {
  const rows = await db.workoutSessionLog.findMany({ where: { userId: req.userId! }, orderBy: { createdAt: "desc" }, take: 100 });
  res.json({ entries: rows.map((row) => ({ id: row.id, createdAt: row.createdAt, ...decryptJson<Record<string, unknown>>(row.dataEnc) })) });
});

progressRouter.post("/sessions", async (req, res) => {
  const parsed = workoutSessionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please check the workout session details." });
  const healthConsent = await db.consent.findFirst({ where: { userId: req.userId!, type: "health_data" }, orderBy: { createdAt: "desc" } });
  if (!healthConsent?.granted) return res.status(403).json({ error: "Health-data consent is required to track workout adherence." });
  const saved = await db.workoutSessionLog.create({ data: { userId: req.userId!, dataEnc: encryptJson(parsed.data) } });
  res.status(201).json({ entry: { id: saved.id, createdAt: saved.createdAt, ...parsed.data } });
});

progressRouter.get("/preferences", async (req, res) => {
  const row = await db.userPreferences.findUnique({ where: { userId: req.userId! } });
  res.json({ preferences: row ? decryptJson(row.dataEnc) : null });
});

progressRouter.put("/preferences", async (req, res) => {
  const parsed = preferencesSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please check your dashboard preferences." });
  const saved = await db.userPreferences.upsert({
    where: { userId: req.userId! },
    create: { userId: req.userId!, dataEnc: encryptJson(parsed.data) },
    update: { dataEnc: encryptJson(parsed.data) },
  });
  res.json({ preferences: decryptJson(saved.dataEnc) });
});

progressRouter.delete("/", async (req, res) => {
  const parsed = z.object({ confirm: z.literal("DELETE_HISTORY") }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Type "DELETE_HISTORY" to confirm.' });
  const userId = req.userId!;
  await db.$transaction([
    db.progressLog.deleteMany({ where: { userId } }),
    db.weeklyCheckIn.deleteMany({ where: { userId } }),
    db.nutritionLog.deleteMany({ where: { userId } }),
    db.workoutSessionLog.deleteMany({ where: { userId } }),
    db.planAdjustment.deleteMany({ where: { userId } }),
  ]);
  res.json({ ok: true });
});
