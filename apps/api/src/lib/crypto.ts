import { createCipheriv, createDecipheriv, createHash, randomBytes, randomInt } from "node:crypto";
import { env } from "./env.js";

const key = Buffer.from(env.ENCRYPTION_KEY, "base64");

/** AES-256-GCM. Output layout: iv(12) | tag(16) | ciphertext. Move the key to a KMS envelope scheme in production. */
export function encryptBuf(plain: Buffer): Buffer {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ct]);
}

export function decryptBuf(data: Buffer): Buffer {
  const d = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12));
  d.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([d.update(data.subarray(28)), d.final()]);
}

export const encryptJson = (v: unknown) => encryptBuf(Buffer.from(JSON.stringify(v))).toString("base64");
export const decryptJson = <T = unknown>(s: string): T => JSON.parse(decryptBuf(Buffer.from(s, "base64")).toString()) as T;

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const randomToken = () => randomBytes(32).toString("base64url");
export const randomOtp = () => String(randomInt(0, 1_000_000)).padStart(6, "0");
