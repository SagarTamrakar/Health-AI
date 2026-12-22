import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import ExerciseFigure, { prefersReducedMotion, useClock } from "../../components/ExerciseFigure";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";
import { Button, Card, ErrorNote, TextField } from "../../components/ui";
import { EXERCISES } from "../../data/exercises";
import { sample } from "../../lib/skeleton";
import ProgressHub from "./ProgressHub";
import type { Screening } from "@fitfreakai/shared";

interface Plan {
  overview: string;
  nutrition: { meals: { time: string; suggestions: string[] }[]; principles: string[] };
  training: {
    sessions: { day: string; focus: string; warmup: string; exercises: { name: string; sets: string; reps: string; rest: string; notes: string }[] }[];
    recovery: string[];
  };
  safetyNotes: string[];
}

interface ProfileData {
  consents: Record<string, boolean>;
  screening: Screening;
}

interface PlanResponse {
  plan: Plan | null;
  generatedAt: string | null;
  stale: boolean;
}

type ProgressIssue = "none" | "too_heavy" | "could_not_complete" | "pain" | "equipment" | "other";

interface ProgressEntry {
  id: string;
  createdAt: string;
  exercise: string;
  targetSets: string;
  targetReps: string;
  completedSets: number;
  completedReps: number;
  weightKg: number | null;
  effort: number;
  issue: ProgressIssue;
  variation?: string;
  sets?: { completed: boolean; reps: number; weightKg: number | null; assistanceKg?: number | null }[];
  note?: string;
}

interface Adjustment {
  id?: string;
  createdAt?: string;
  kind?: string;
  summary: string;
  adjustments: { exercise: string; change: string; alternative: string; setsReps: string; progressionRule: string }[];
  safetyNotes: string[];
}

const EXERCISE_ALIASES: Record<string, string[]> = {
  "push-up": ["push up", "pushup", "push ups", "pushups"],
  "bodyweight-squat": ["squat", "bodyweight squat", "air squat", "bodyweight squats"],
  "forward-lunge": ["lunge", "forward lunge", "split lunge", "lunges"],
  "romanian-deadlift": ["romanian deadlift", "rdl", "dumbbell romanian deadlift"],
  "biceps-curl": ["curl", "biceps curl", "dumbbell curl", "dumbbell biceps curl"],
  "overhead-press": ["overhead press", "shoulder press", "dumbbell shoulder press"],
  "glute-bridge": ["glute bridge", "glute bridges", "hip bridge"],
  "sit-up": ["sit up", "sit-up", "crunch", "crunches", "ab crunch"],
  "mountain-climber": ["mountain climber", "mountain climbers"],
  "cat-cow": ["cat cow", "cat-cow", "cat cow stretch"],
  cobra: ["cobra", "cobra pose", "bhujangasana"],
  "plank-to-dog": ["plank to downward dog", "downward dog flow", "plank to dog"],
};

function findExerciseAnimation(name: string) {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return EXERCISES.find((exercise) => {
    const candidates = [exercise.name, exercise.id, ...(EXERCISE_ALIASES[exercise.id] ?? [])];
    return candidates.some((candidate) => candidate.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() === normalized);
  });
}

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([api<ProfileData>("/profile"), api<PlanResponse>("/plans")])
      .then(([profileData, planData]) => { setProfile(profileData); setPlan(planData); })
      .catch((e: Error) => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  const updateAiConsent = async (granted: boolean) => {
    setErr("");
    try {
      const result = await api<{ consents: Record<string, boolean> }>("/profile/consents", { method: "PUT", body: { ai_processing: granted } });
      setProfile((current) => current ? { ...current, consents: result.consents } : current);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not update your consent.");
    }
  };

  const generatePlan = async (event: FormEvent) => {
    event.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const result = await api<PlanResponse>("/plans/generate", {
        method: "POST",
        body: {},
        headers: { "x-goog-api-key": apiKey },
      });
      setPlan(result);
      setApiKey("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not generate your plan.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-5xl font-extrabold uppercase">Hey {user?.name?.split(" ")[0] ?? "champ"} <span className="text-brand">👋</span></h1>
      {!user?.emailVerified && user?.email && <p className="mt-3 rounded-lg border border-amber/40 bg-amber/10 px-3 py-2 text-sm text-amber">Please verify your email. <Link to="/app/account" className="underline">Resend the link</Link></p>}
      {!user?.onboardingDone ? (
        <Card className="mt-6 border-brand/60">
          <h2 className="font-display text-3xl font-extrabold uppercase">Finish your profile</h2>
          <p className="mt-1 text-muted">Your plans are built from your answers. It takes about 10 minutes, and you can save and resume.</p>
          <Link to="/app/onboarding" className="btn-brand mt-4 inline-block">Continue questionnaire</Link>
        </Card>
      ) : (
        <>
          <Card className="mt-6 border-lime/40">
            <h2 className="font-display text-3xl font-extrabold uppercase text-lime">Profile complete</h2>
            <p className="mt-1 text-muted">Your personalized diet and workout plan is below.</p>
            <Link to="/app/onboarding" className="mt-3 inline-block text-sm text-amber underline">Review or edit answers</Link>
          </Card>
          <section className="mt-8 space-y-4" aria-labelledby="plans-heading">
            <h2 id="plans-heading" className="font-display text-3xl font-extrabold uppercase">Your AI plans</h2>
            <ErrorNote>{err}</ErrorNote>
            {loading ? <p className="text-muted">Loading your plan…</p> : profile?.screening.level === "doctor_first" ? (
              <Card className="border-amber/50">
                <h3 className="font-semibold text-amber">Please get medical clearance first</h3>
                <p className="mt-2 text-sm text-muted">Your screening answers indicate you should speak with a qualified clinician before starting an exercise plan. We won’t generate a workout until you’ve reviewed your health profile with them.</p>
              </Card>
            ) : (
              <>
                {plan?.plan && <PlanView response={plan} />}
                <Card>
                  <h3 className="font-display text-2xl font-extrabold uppercase">{plan?.plan ? "Refresh your plan" : "Generate your plan"}</h3>
                  <p className="mt-1 text-sm text-muted">Plans are generated by Google Gemini using your own API key. The key is used for this request only; it is not saved. We send only your goal, training preferences and schedule, food preferences and allergies, sleep duration, and screening level. Your name, contact details, photos, body measurements and detailed medical notes are not sent.</p>
                  <label className="mt-4 flex items-start gap-3 text-sm">
                    <input type="checkbox" className="mt-1 accent-brand" checked={!!profile?.consents.ai_processing} onChange={(e) => updateAiConsent(e.target.checked)} />
                    <span>I consent to sending the listed profile details to Google Gemini to generate my plans. I can withdraw this consent any time.</span>
                  </label>
                  {profile?.consents.ai_processing && (
                    <form onSubmit={generatePlan} className="mt-5 space-y-3">
                      <TextField label="Google Gemini API key" type="password" autoComplete="off" required value={apiKey} onChange={(e) => setApiKey(e.target.value)} hint="Create a key in Google AI Studio. It is sent securely to the API for this request and never stored by FitFreakAI." />
                      <Button type="submit" busy={busy}>{plan?.plan ? "Regenerate plan" : "Generate my plan"}</Button>
                    </form>
                  )}
                  {!profile?.consents.ai_processing && <p className="mt-3 text-xs text-muted">Give consent above to enable AI plan generation.</p>}
                </Card>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function PlanView({ response }: { response: PlanResponse }) {
  const plan = response.plan!;
  return (
    <div className="space-y-4">
      {response.stale && <p role="status" className="rounded-lg border border-amber/40 bg-amber/10 px-3 py-2 text-sm text-amber">Your profile changed after this plan was generated. Generate it again to use your latest answers.</p>}
      {response.generatedAt && <p className="text-xs text-muted">Generated {new Date(response.generatedAt).toLocaleString()}</p>}
      <Card>
        <h3 className="font-display text-2xl font-extrabold uppercase">Your approach</h3>
        <p className="mt-2 text-muted">{plan.overview}</p>
      </Card>
      <Card>
        <h3 className="font-display text-2xl font-extrabold uppercase">Nutrition plan</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {plan.nutrition.meals.map((meal, index) => (
            <div key={`${meal.time}-${index}`} className="rounded-xl bg-surface-2 p-4">
              <h4 className="font-semibold">{meal.time}</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{meal.suggestions.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
        <h4 className="mt-5 font-semibold">Everyday tips</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{plan.nutrition.principles.map((item, i) => <li key={i}>{item}</li>)}</ul>
      </Card>
      <Card>
        <h3 className="font-display text-2xl font-extrabold uppercase">Workout plan</h3>
        <div className="mt-4 space-y-4">
          {plan.training.sessions.map((session, index) => (
            <div key={`${session.day}-${index}`} className="rounded-xl bg-surface-2 p-4">
              <h4 className="font-semibold">{session.day}: {session.focus}</h4>
              <p className="mt-1 text-sm text-muted">Warm-up: {session.warmup}</p>
              <ul className="mt-3 space-y-2">
                {session.exercises.map((exercise, i) => (
                  <li key={`${exercise.name}-${i}`} className="text-sm">
                    <span className="font-medium">{exercise.name}</span>
                    <span className="text-muted"> — {exercise.sets} sets × {exercise.reps}; rest {exercise.rest}. {exercise.notes}</span>
                    <ExerciseAnimation name={exercise.name} uid={`session-${index}-exercise-${i}`} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <h4 className="mt-5 font-semibold">Recovery</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{plan.training.recovery.map((item, i) => <li key={i}>{item}</li>)}</ul>
      </Card>
      <ProgressTracker plan={plan} />
      <ProgressHub plan={plan} />
      <Card>
        <h3 className="font-display text-2xl font-extrabold uppercase">Safety notes</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{plan.safetyNotes.map((item, i) => <li key={i}>{item}</li>)}</ul>
        <p className="mt-4 border-t border-line pt-4 text-xs text-muted">AI-generated wellness guidance can be inaccurate and is not medical advice. Check food labels for allergens and consult a qualified professional if you have health concerns. Stop exercise if you feel pain or unwell.</p>
      </Card>
    </div>
  );
}

function ExerciseAnimation({ name, uid }: { name: string; uid: string }) {
  const exercise = findExerciseAnimation(name);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [time] = useClock(playing && !!exercise);

  if (!exercise) {
    return (
      <p className="mt-2 text-xs text-muted">
        Animation not available for this exercise yet. <Link to="/exercises" className="text-amber underline">Browse exercise guides</Link>
      </p>
    );
  }

  const phase = sample(exercise.frames, time).label;
  return (
    <div className="mt-3 max-w-sm overflow-hidden rounded-xl border border-line bg-base p-3">
      <ExerciseFigure exercise={exercise} uid={`plan-${uid}`} time={time} className="w-full" />
      <p className="text-center text-xs text-amber" aria-live="off">{phase}</p>
      <div className="mt-2 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((current) => !current)}
          aria-label={`${playing ? "Pause" : "Play"} ${exercise.name} animation`}
          className="rounded-full border border-line px-3 py-1 text-xs font-semibold hover:border-brand"
        >
          {playing ? "Pause animation" : "Play animation"}
        </button>
        <Link to={`/exercises/${exercise.id}`} className="text-xs text-amber underline">Exercise guide</Link>
      </div>
    </div>
  );
}

function ProgressTracker({ plan }: { plan: Plan }) {
    const exercises = [...new Set(plan.training.sessions.flatMap((session) => session.exercises.map((exercise) => exercise.name)))];
    const firstExercise = plan.training.sessions.flatMap((session) => session.exercises)[0];
    const initialSetCount = Math.max(1, Math.min(12, Number.parseInt(firstExercise?.sets ?? "3", 10) || 3));
    const initialReps = String(Number.parseInt(firstExercise?.reps ?? "0", 10) || 0);
    const [entries, setEntries] = useState<ProgressEntry[]>([]);
    const [adjustments, setAdjustments] = useState<Adjustment[]>([]);
    const [exercise, setExercise] = useState(exercises[0] ?? "");
    const [weightKg, setWeightKg] = useState("");
    const [variation, setVariation] = useState("Standard");
    const [setResults, setSetResults] = useState(() => Array.from({ length: initialSetCount }, () => ({ completed: true, reps: initialReps, weightKg: "", assistanceKg: "" })));
    const [units, setUnits] = useState<"metric" | "imperial">(() => localStorage.getItem("fitfreakai-units") === "imperial" ? "imperial" : "metric");
    const [effort, setEffort] = useState("5");
    const [issue, setIssue] = useState<ProgressIssue>("none");
    const [note, setNote] = useState("");
    const [apiKey, setApiKey] = useState("");
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState("");
    const [saved, setSaved] = useState("");

    const selected = plan.training.sessions.flatMap((session) => session.exercises).find((item) => item.name === exercise);
    const pullUpExercise = /pull.?up|chin.?up/i.test(exercise);
    const latestSelected = entries.find((entry) => entry.exercise === exercise);
    const correctionIssue = issue === "none" ? latestSelected?.issue : issue;
    const correctionNote = issue === "none" ? latestSelected?.note : note.trim() || undefined;

    const loadProgress = async () => {
      const [progress, corrections] = await Promise.all([
        api<{ entries: ProgressEntry[] }>("/progress"),
        api<{ adjustments: Adjustment[] }>("/plans/adjustments"),
      ]);
      setEntries(progress.entries);
      setAdjustments(corrections.adjustments.filter((item) => item.kind !== "plateau_review"));
    };
    useEffect(() => { loadProgress().catch((e: Error) => setErr(e.message)); }, []); // eslint-disable-line
    useEffect(() => {
      const updateUnits = (event: Event) => {
        const next = (event as CustomEvent<{ units: "metric" | "imperial" }>).detail?.units;
        if (next) setUnits(next);
      };
      window.addEventListener("fitfreakai-units", updateUnits);
      return () => window.removeEventListener("fitfreakai-units", updateUnits);
    }, []);

    const chooseExercise = (name: string) => {
      setExercise(name);
      setVariation("Standard");
      setWeightKg("");
      setIssue("none");
      setNote("");
      const planned = plan.training.sessions.flatMap((session) => session.exercises).find((item) => item.name === name);
      const count = Math.max(1, Math.min(12, Number.parseInt(planned?.sets ?? "3", 10) || 3));
      const reps = Number.parseInt(planned?.reps ?? "0", 10) || 0;
      setSetResults(Array.from({ length: count }, () => ({ completed: true, reps: String(reps), weightKg: "", assistanceKg: "" })));
    };

    const logProgress = async (event: FormEvent) => {
      event.preventDefault();
      if (!selected) return;
      setBusy(true);
      setErr("");
      setSaved("");
      try {
        await api("/progress", {
          method: "POST",
          body: {
            exercise,
            targetSets: selected.sets,
            targetReps: selected.reps,
            completedSets: setResults.filter((set) => set.completed).length,
            completedReps: Number(setResults.filter((set) => set.completed).at(-1)?.reps ?? 0),
            weightKg: weightKg === "" ? null : units === "metric" ? Number(weightKg) : Number(weightKg) / 2.20462,
            variation,
            sets: setResults.map((set) => ({
              completed: set.completed,
              reps: Number(set.reps),
              weightKg: set.weightKg === "" ? (weightKg === "" ? null : units === "metric" ? Number(weightKg) : Number(weightKg) / 2.20462) : units === "metric" ? Number(set.weightKg) : Number(set.weightKg) / 2.20462,
              assistanceKg: set.assistanceKg === "" ? null : units === "metric" ? Number(set.assistanceKg) : Number(set.assistanceKg) / 2.20462,
            })),
            effort: Number(effort),
            issue,
            note: note.trim() || undefined,
          },
        });
        await loadProgress();
        setIssue("none");
        setNote("");
        setSaved("Progress saved.");
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not save workout progress.");
      } finally {
        setBusy(false);
      }
    };

    const getCorrection = async (event: FormEvent) => {
      event.preventDefault();
      setBusy(true);
      setErr("");
      setSaved("");
      try {
        const result = await api<{ adjustment: Adjustment; createdAt: string }>("/plans/correct", {
          method: "POST",
          body: { exercise, issue: correctionIssue, note: correctionNote },
          headers: { "x-goog-api-key": apiKey },
        });
        setAdjustments((current) => [{ ...result.adjustment, createdAt: result.createdAt }, ...current]);
        setApiKey("");
        setSaved("Adjustment generated and saved.");
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not create an adjustment.");
      } finally {
        setBusy(false);
      }
    };

    return (
      <section className="space-y-4" aria-labelledby="progress-heading">
        <h3 id="progress-heading" className="font-display text-2xl font-extrabold uppercase">Workout progress & adjustments</h3>
        <Card>
          <p className="text-sm text-muted">After a workout, record what you actually completed, the weight used, effort (1 = easy, 10 = maximal), and anything that got in the way. Progress is private and encrypted.</p>
          <form onSubmit={logProgress} className="mt-5 space-y-4">
            <label className="block text-sm font-medium">
              Exercise
              <select value={exercise} onChange={(e) => chooseExercise(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-white">
                {exercises.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            {selected && <p className="text-xs text-muted">Plan target: {selected.sets} sets × {selected.reps} reps</p>}
            <label className="block text-sm font-medium">Variation used
              <select value={variation} onChange={(e) => setVariation(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-white">
                {["Standard", ...(pullUpExercise ? ["Band-assisted pull-up", "Foot-assisted pull-up", "Negative pull-up", "Machine-assisted pull-up"] : [])].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <div className="space-y-3">
              <h4 className="font-semibold">Set-by-set results</h4>
              {setResults.map((set, index) => (
                <div key={index} className="grid items-end gap-2 rounded-xl bg-surface-2 p-3 sm:grid-cols-[auto_1fr_1fr_1fr]">
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={set.completed} onChange={(e) => setSetResults((current) => current.map((item, i) => i === index ? { ...item, completed: e.target.checked } : item))} className="accent-brand" />Set {index + 1}</label>
                  <TextField label="Reps" type="number" min="0" max="200" value={set.reps} onChange={(e) => setSetResults((current) => current.map((item, i) => i === index ? { ...item, reps: e.target.value } : item))} />
                  <TextField label={`Load (${units === "metric" ? "kg" : "lb"})`} type="number" min="0" step="0.5" value={set.weightKg} onChange={(e) => setSetResults((current) => current.map((item, i) => i === index ? { ...item, weightKg: e.target.value } : item))} />
                  {pullUpExercise && <TextField label={`Assistance (${units === "metric" ? "kg" : "lb"})`} type="number" min="0" step="0.5" value={set.assistanceKg} onChange={(e) => setSetResults((current) => current.map((item, i) => i === index ? { ...item, assistanceKg: e.target.value } : item))} />}
                </div>
              ))}
              <div className="flex gap-3">
                <Button type="button" variant="ghost" disabled={setResults.length >= 12} onClick={() => setSetResults((current) => [...current, { completed: true, reps: "0", weightKg: weightKg, assistanceKg: "" }])}>Add set</Button>
                <Button type="button" variant="ghost" disabled={setResults.length <= 1} onClick={() => setSetResults((current) => current.slice(0, -1))}>Remove last set</Button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label={`Load for all sets (${units === "metric" ? "kg" : "lb"}, optional)`} type="number" min="0" max="1000" step="0.5" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
              <label className="block text-sm font-medium">
                Effort (1 = easy, 10 = maximal)
                <select value={effort} onChange={(e) => setEffort(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-white">
                  {Array.from({ length: 10 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
                </select>
              </label>
            </div>
            <label className="block text-sm font-medium">
              How did it go?
              <select value={issue} onChange={(e) => setIssue(e.target.value as ProgressIssue)} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-white">
                <option value="none">Completed as expected</option>
                <option value="too_heavy">Weight felt too heavy</option>
                <option value="could_not_complete">Couldn’t complete the planned reps/sets</option>
                <option value="pain">I felt pain</option>
                <option value="equipment">Equipment unavailable</option>
                <option value="other">Other difficulty</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Optional context
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} placeholder="For example: grip gave out, or only a resistance band was available" className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-white placeholder:text-zinc-500" />
            </label>
            {(issue === "pain" || (issue === "none" && latestSelected?.issue === "pain")) && <p role="alert" className="rounded-lg border border-amber/40 bg-amber/10 px-3 py-2 text-sm text-amber">Stop this exercise for now. Don’t train through pain; seek advice from a qualified clinician. We won’t generate an AI workout adjustment for a pain report.</p>}
            <ErrorNote>{err}</ErrorNote>
            {saved && <p role="status" className="text-sm text-lime">{saved}</p>}
            <Button type="submit" busy={busy}>Save workout result</Button>
          </form>
        </Card>
        {latestSelected?.issue === correctionIssue && correctionIssue && correctionIssue !== "none" && correctionIssue !== "pain" && (
          <Card>
            <h4 className="font-display text-xl font-extrabold uppercase">Need a change?</h4>
            <p className="mt-1 text-sm text-muted">Ask Gemini to adjust this exercise using your plan and recent logs for this exercise only. Your API key is used for this request only and isn’t stored.</p>
            <form onSubmit={getCorrection} className="mt-4 space-y-3">
              <TextField label="Google Gemini API key" type="password" autoComplete="off" required value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
              <Button type="submit" busy={busy}>Suggest a corrective plan</Button>
            </form>
          </Card>
        )}
        {entries.length > 0 && (
          <Card>
            <h4 className="font-display text-xl font-extrabold uppercase">Recent workout results</h4>
            <ul className="mt-3 space-y-3">
              {entries.slice(0, 12).map((entry) => (
                <li key={entry.id} className="border-b border-line pb-3 last:border-0">
                  <p className="text-sm font-semibold">{entry.exercise} <span className="font-normal text-muted">· {new Date(entry.createdAt).toLocaleDateString()}</span></p>
                  <p className="text-sm text-muted">{entry.completedSets} sets, {entry.completedReps} reps in last set{entry.weightKg === null ? "" : `, ${(units === "metric" ? entry.weightKg : entry.weightKg * 2.20462).toFixed(1)} ${units === "metric" ? "kg" : "lb"}`} · effort {entry.effort}/10</p>
                  {entry.variation && entry.variation !== "Standard" && <p className="text-xs text-muted">Variation: {entry.variation}</p>}
                  {entry.sets && <p className="text-xs text-muted">{entry.sets.map((set, index) => `Set ${index + 1}: ${set.completed ? `${set.reps} reps` : "not completed"}${set.assistanceKg ? ` · ${units === "metric" ? set.assistanceKg.toFixed(1) : (set.assistanceKg * 2.20462).toFixed(1)} ${units === "metric" ? "kg" : "lb"} assistance` : ""}`).join(" · ")}</p>}
                  {entry.issue !== "none" && <p className={`text-xs ${entry.issue === "pain" ? "text-amber" : "text-muted"}`}>{entry.issue.replace(/_/g, " ")}{entry.note ? ` — ${entry.note}` : ""}</p>}
                </li>
              ))}
            </ul>
          </Card>
        )}
        {adjustments.map((adjustment, index) => <AdjustmentCard key={adjustment.id ?? adjustment.createdAt ?? index} adjustment={adjustment} />)}
      </section>
    );
  }

  function AdjustmentCard({ adjustment }: { adjustment: Adjustment }) {
    return (
      <Card className="border-brand/40">
        <h4 className="font-display text-xl font-extrabold uppercase">Suggested adjustment</h4>
        {adjustment.createdAt && <p className="text-xs text-muted">{new Date(adjustment.createdAt).toLocaleString()}</p>}
        <p className="mt-2 text-sm">{adjustment.summary}</p>
        <div className="mt-3 space-y-3">
          {adjustment.adjustments.map((item, index) => (
            <div key={`${item.exercise}-${index}`} className="rounded-xl bg-surface-2 p-4">
              <p className="font-semibold">{item.exercise}: {item.setsReps}</p>
              <p className="mt-1 text-sm text-muted">{item.change}</p>
              <p className="mt-1 text-sm"><span className="font-medium">Alternative:</span> {item.alternative}</p>
              <p className="mt-1 text-sm text-muted"><span className="font-medium">Progress when:</span> {item.progressionRule}</p>
            </div>
          ))}
        </div>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">{adjustment.safetyNotes.map((item, index) => <li key={index}>{item}</li>)}</ul>
        <p className="mt-4 border-t border-line pt-3 text-xs text-muted">AI suggestions are general fitness guidance, not medical advice. Stop if you feel pain or unwell.</p>
      </Card>
    );
}
