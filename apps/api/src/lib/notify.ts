import { isProd } from "./env.js";

// Provider interface. Dev: log + in-memory outbox. Production: plug in SMTP/SES (email) and a DLT-registered SMS/WhatsApp gateway.
export interface Message { to: string; kind: "email" | "sms"; subject?: string; body: string; at: string }
export const outbox: Message[] = [];

export async function send(m: Omit<Message, "at">) {
  if (isProd) throw new Error("No notification provider configured");
  const msg = { ...m, at: new Date().toISOString() };
  outbox.push(msg);
  if (outbox.length > 50) outbox.shift();
  console.log(`[dev ${m.kind}] to=${m.to} ${m.subject ?? ""}\n${m.body}`);
}
