import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CONSENT_TYPES, PHOTO_ANGLES, REQUIRED_CONSENTS, STEPS, type ConsentType, type Screening } from "@fitfreakai/shared";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import FieldInput from "../../components/FieldInput";
import { Button, Card, ErrorNote } from "../../components/ui";

interface ProfileData { onboardingStep: number; onboardingDone: boolean; answers: Record<string, Record<string, any>>; consents: Record<string, boolean>; photos: { id: string; angle: string }[]; screening: Screening }

const CONSENT_COPY: Record<ConsentType, { label: string; desc: string }> = {
  terms: { label: "Terms of Service", desc: "Accepted at sign-up." },
  privacy: { label: "Privacy Policy", desc: "Accepted at sign-up." },
  health_data: { label: "Process my health information (required)", desc: "Lets us store your answers, encrypted, to build your plan. Health data is sensitive; you can withdraw this and delete everything at any time." },
  ai_processing: { label: "Send my data to the AI provider I choose", desc: "Plans are generated using your own API key with your chosen AI company. Only the data needed for each task is sent." },
  image_processing: { label: "Process my body photos", desc: "Photos are stripped of location data, encrypted and private to you. Needed to upload photos and for future-physique previews." },
  wearables: { label: "Connect wearables later", desc: "Allows syncing steps, sleep and heart rate when you connect a device." },
  marketing: { label: "Product tips and offers", desc: "Optional. Never uses health or intimate-wellness data." },
};

export default function Onboarding() {
  const nav = useNavigate(); const { refresh } = useAuth();
  const [data, setData] = useState<ProfileData | null>(null);
  const [idx, setIdx] = useState(0);
  const [vals, setVals] = useState<Record<string, any>>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const load = async () => { const d: ProfileData = await api("/profile"); setData(d); return d; };
  useEffect(() => { load().then((d) => setIdx(Math.min(d.onboardingDone ? 0 : d.onboardingStep, STEPS.length - 1))); }, []);
  const step = STEPS[idx];
  useEffect(() => { if (data) setVals(data.answers[step.id] ?? {}); setErrs({}); setErr(""); top.current?.scrollIntoView({ block: "start" }); }, [idx, data?.answers[step.id]]); // eslint-disable-line

  if (!data) return <p className="p-10 text-center text-muted">Loading…</p>;

  const save = async (skip = false) => {
    setBusy(true); setErr(""); setErrs({});
    try {
      if (skip) await api(`/profile/step/${step.id}/skip`, { method: "POST", body: {} });
      else if (!step.special) await api(`/profile/step/${step.id}`, { method: "PUT", body: vals });
      await load(); setIdx(idx + 1);
    } catch (e: any) {
      setErr(e.message);
      const m: Record<string, string> = {}; for (const f of e.data?.fields ?? []) m[f.field] = f.message;
      setErrs(m);
    } finally { setBusy(false); }
  };

  const pct = Math.round((idx / (STEPS.length - 1)) * 100);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8" ref={top}>
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-xs text-muted"><span>Step {idx + 1} of {STEPS.length}</span><span>{pct}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <motion.div className="h-full bg-gradient-to-r from-brand to-amber" animate={{ width: `${pct}%` }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {STEPS.map((s, i) => (
            <button key={s.id} aria-label={`Go to ${s.title}`} disabled={i > data.onboardingStep} onClick={() => setIdx(i)}
              className={`h-2.5 w-2.5 rounded-full ${i === idx ? "bg-brand" : i < data.onboardingStep ? "bg-amber/70" : "bg-line"} disabled:cursor-not-allowed`} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
          <Card>
            <h1 className="font-display text-4xl font-extrabold uppercase">{step.title}</h1>
            <p className="mt-1 text-sm text-muted"><span className="text-amber">Why we ask:</span> {step.why}</p>
            <div className="mt-6 space-y-5">
              <ErrorNote>{err}</ErrorNote>
              {step.special === "photos" ? <PhotosStep data={data} reload={load} />
                : step.special === "review" ? <ReviewStep data={data} reload={load} />
                : step.fields.map((f) => <FieldInput key={f.key} field={f} value={vals[f.key]} onChange={(v) => setVals({ ...vals, [f.key]: v })} error={errs[f.key]} />)}
              {step.id === "medical" && data.screening.level === "doctor_first" && <ScreeningNote s={data.screening} />}
              {step.id === "mental" && data.screening.level === "support" && <ScreeningNote s={data.screening} />}
            </div>
            {step.special !== "review" && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <Button variant="ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Back</Button>
                <div className="flex gap-3">
                  {(step.optional || step.special === "photos") && <Button variant="ghost" busy={busy} onClick={() => step.optional ? save(true) : setIdx(idx + 1)}>Skip for now</Button>}
                  <Button busy={busy} onClick={() => save()}>Save & continue</Button>
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>
      {step.special === "review" && <FinishBar data={data} onDone={async () => { await refresh(); nav("/app"); }} />}
    </div>
  );
}

function ScreeningNote({ s }: { s: Screening }) {
  return <div role="status" className="rounded-xl border border-amber/50 bg-amber/10 p-4 text-sm text-amber">{s.messages.map((m) => <p key={m} className="mb-1 last:mb-0">{m}</p>)}</div>;
}

function PhotosStep({ data, reload }: { data: ProfileData; reload: () => Promise<any> }) {
  const [err, setErr] = useState(""); const [busy, setBusy] = useState("");
  const consented = !!data.consents.image_processing;
  const [bust, setBust] = useState(0);

  const grant = async () => { await api("/profile/consents", { method: "PUT", body: { image_processing: true } }); await reload(); };
  const upload = async (angle: string, file?: File) => {
    if (!file) return; setBusy(angle); setErr("");
    try { const fd = new FormData(); fd.append("photo", file); await api(`/profile/photos/${angle}`, { method: "POST", form: fd }); await reload(); setBust(Date.now()); }
    catch (e: any) { setErr(e.message); } finally { setBusy(""); }
  };
  const remove = async (id: string) => { await api(`/profile/photos/${id}`, { method: "DELETE" }); await reload(); };

  return (
    <div className="space-y-4">
      <ErrorNote>{err}</ErrorNote>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
        <li>Wear fitted workout clothes; stand relaxed in good, even light.</li>
        <li>Photos are private, encrypted, and location data is removed. Delete them any time.</li>
        <li>Upload only photos of yourself. This step is optional.</li>
      </ul>
      {!consented ? (
        <div className="rounded-xl border border-line p-4">
          <p className="text-sm">{CONSENT_COPY.image_processing.desc}</p>
          <Button className="mt-3" onClick={grant}>I consent to photo processing</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PHOTO_ANGLES.map((a) => {
            const p = data.photos.find((x) => x.angle === a);
            return (
              <div key={a} className="text-center">
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-dashed border-line bg-surface-2">
                  {p ? <img src={`/api/profile/photos/${p.id}?v=${bust}`} alt={`${a} view`} className="h-full w-full object-cover" />
                    : <svg viewBox="0 0 60 100" className="h-full w-full p-6 text-line" aria-hidden><circle cx="30" cy="14" r="9" fill="currentColor" /><rect x="14" y="26" width="32" height="42" rx="12" fill="currentColor" /><rect x="18" y="70" width="10" height="26" rx="5" fill="currentColor" /><rect x="32" y="70" width="10" height="26" rx="5" fill="currentColor" /></svg>}
                </div>
                <p className="mt-2 text-sm font-semibold capitalize">{a}</p>
                <label className="mt-1 inline-block cursor-pointer text-xs text-amber underline">
                  {busy === a ? "Uploading…" : p ? "Replace" : "Upload"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={(e) => upload(a, e.target.files?.[0])} />
                </label>
                {p && <button className="ml-2 text-xs text-red-400 underline" onClick={() => remove(p.id)}>Delete</button>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ReviewStep({ data, reload }: { data: ProfileData; reload: () => Promise<any> }) {
  const [busy, setBusy] = useState("");
  const toggle = async (t: ConsentType) => { setBusy(t); await api("/profile/consents", { method: "PUT", body: { [t]: !data.consents[t] } }); await reload(); setBusy(""); };
  const done = STEPS.filter((s) => !s.special).map((s) => ({ s, ok: s.id in data.answers }));
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2 font-semibold">Your answers</h2>
        <ul className="grid gap-1 text-sm sm:grid-cols-2">{done.map(({ s, ok }) => <li key={s.id} className={ok ? "text-lime" : s.optional ? "text-muted" : "text-amber"}>{ok ? "✓" : s.optional ? "–" : "!"} {s.title}{!ok && !s.optional && " (incomplete)"}</li>)}</ul>
        <p className="mt-1 text-xs text-muted">Go back to any step using the dots above to change an answer. Photos: {data.photos.length}/4 uploaded.</p>
      </div>
      <div>
        <h2 className="mb-2 font-semibold">Your consents</h2>
        <ul className="space-y-3">
          {CONSENT_TYPES.filter((t) => t !== "terms" && t !== "privacy").map((t) => (
            <li key={t} className="flex items-start gap-3">
              <input id={`c-${t}`} type="checkbox" className="mt-1 h-5 w-5 accent-brand" checked={!!data.consents[t]} disabled={busy === t} onChange={() => toggle(t)} />
              <label htmlFor={`c-${t}`}><span className="block text-sm font-semibold">{CONSENT_COPY[t].label}</span><span className="block text-xs text-muted">{CONSENT_COPY[t].desc}</span></label>
            </li>
          ))}
        </ul>
      </div>
      {data.screening.level !== "ok" && <ScreeningNote s={data.screening} />}
      <p className="rounded-xl bg-surface-2 p-4 text-xs text-muted">FitFreakAI provides general wellness guidance, not medical advice, diagnosis or treatment. Consult a qualified professional before starting a new exercise or diet programme, especially if you have a medical condition.</p>
    </div>
  );
}

function FinishBar({ data, onDone }: { data: ProfileData; onDone: () => void }) {
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const ready = REQUIRED_CONSENTS.every((c) => data.consents[c]);
  const finish = async () => { setBusy(true); setErr(""); try { await api("/profile/complete", { method: "POST", body: {} }); onDone(); } catch (e: any) { setErr(e.message + (e.data?.incomplete ? ` (${e.data.incomplete.join(", ")})` : "")); } finally { setBusy(false); } };
  return (
    <div className="mt-6 space-y-3">
      <ErrorNote>{err}</ErrorNote>
      {!ready && <p className="text-sm text-amber">Please tick "Process my health information" to finish.</p>}
      <Button busy={busy} disabled={!ready} onClick={finish} className="w-full">Finish profile</Button>
    </div>
  );
}
