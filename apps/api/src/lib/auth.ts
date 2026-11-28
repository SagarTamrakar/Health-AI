import type { NextFunction, Request, Response } from "express";
import { hash, verify } from "@node-rs/argon2";
import { db } from "./db.js";
import { isProd } from "./env.js";
import { randomToken, sha256 } from "./crypto.js";

const COOKIE = "ffai_session";
const SESSION_DAYS = 14;

export const hashPassword = (p: string) => hash(p); // Argon2id by default
export const verifyPassword = (h: string, p: string) => verify(h, p).catch(() => false);
// Used to equalise timing when the account does not exist.
export const DUMMY_HASH = hash("not-a-real-password-for-timing");

const COMMON = new Set(["password", "password123", "1234567890", "qwertyuiop", "iloveyou123", "fitness123", "letmein1234"]);
export function passwordProblem(p: string): string | null {
  if (p.length < 10) return "Password must be at least 10 characters.";
  if (p.length > 128) return "Password is too long.";
  if (COMMON.has(p.toLowerCase())) return "That password is too common.";
  if (!/[a-zA-Z]/.test(p) || !/[0-9]/.test(p)) return "Use letters and at least one number.";
  return null;
}

export async function startSession(req: Request, res: Response, userId: string) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.session.create({ data: { userId, tokenHash: sha256(token), expiresAt, userAgent: req.get("user-agent")?.slice(0, 200) } });
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: isProd, expires: expiresAt, path: "/" });
}

export async function endSession(req: Request, res: Response) {
  const t = req.cookies?.[COOKIE];
  if (t) await db.session.deleteMany({ where: { tokenHash: sha256(t) } });
  res.clearCookie(COOKIE, { path: "/" });
}

declare module "express-serve-static-core" {
  interface Request { userId?: string }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const t = req.cookies?.[COOKIE];
    if (!t) return res.status(401).json({ error: "Not signed in" });
    const s = await db.session.findUnique({ where: { tokenHash: sha256(t) } });
    if (!s || s.expiresAt < new Date()) return res.status(401).json({ error: "Session expired" });
    req.userId = s.userId;
    next();
  } catch (e) { next(e); }
}

/** CSRF defence in depth: cookies are SameSite=Lax; state-changing calls must also carry a custom header (blocked cross-site by CORS preflight). */
export function csrfGuard(req: Request, res: Response, next: NextFunction) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.get("x-requested-with") !== "fitfreakai") return res.status(403).json({ error: "Missing CSRF header" });
  next();
}

export const audit = (action: string, userId?: string, ip?: string) =>
  db.auditLog.create({ data: { action, userId, ip } }).catch(() => undefined);

/** Normalise Indian mobile numbers to +91XXXXXXXXXX. Returns null if invalid. */
export function normalisePhone(raw: string): string | null {
  const d = raw.replace(/[\s-]/g, "");
  const m = d.match(/^(?:\+91|91|0)?([6-9]\d{9})$/);
  return m ? `+91${m[1]}` : null;
}
