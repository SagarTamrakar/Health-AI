import { useEffect, useMemo, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { Button, Card, ErrorNote, TextField } from "../../components/ui";

interface WellnessPlan {
  training: { sessions: { day: string; focus: string; exercises: { name: string }[] }[] };
}

type Units = "metric" | "imperial";

interface CheckIn {
  id: string;
  createdAt: string;
  plannedWorkouts: number;
  completedWorkouts: number;
  energy: number;
  sleepHours: number;
  soreness: number;
  mood: number;
  stress: number;
  weightKg: number | null;
  waistCm: number | null;
  manageable: "yes" | "somewhat" | "no";
  scheduleChanged: boolean;
  equipmentChanged: boolean;
  note?: string;
}

interface SessionLog {
  id: string;
  createdAt: string;
  date: string;
  session: string;
  status: "completed" | "skipped" | "modified";
  note?: string;
}

interface NutritionLog {
  id: string;
  createdAt: string;
  meal: string;
  description: string;
  portion: "small" | "usual" | "large" | "unknown";
  hydrationMl: number | null;
  followedPlan: "yes" | "modified" | "no";
}

interface Preferences {
  units: Units;
  simpleLanguage: boolean;
  outcomes: string[];
  reminders: {
    workouts: { enabled: boolean; time: string; days: number[] };
    checkIn: { enabled: boolean; time: string; day: number };
  };
}

interface PlateauReview {
  summary: string;
  observations: { factor: string; whatItMayMean: string; tryNext: string }[];
  questions: string[];
  safetyNotes: string[];
  createdAt: string;
}

const DEFAULT_PREFERENCES: Preferences = {
  units: "metric",
  simpleLanguage: false,
  outcomes: ["consistency", "strength", "energy", "sleep", "mood"],
  reminders: {
    workouts: { enabled: false, time: "18:00", days: [1, 3, 5] },
    checkIn: { enabled: false, time: "10:00", day: 0 },
  },
};

const OUTCOMES = [
  ["consistency", "Workout consistency"],
  ["strength", "Strength"],
  ["energy", "Energy"],
  ["sleep", "Sleep"],
  ["mood", "Mood"],
  ["weight", "Weight (optional)"],
  ["waist", "Waist (optional)"],
];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const kgToLb = (kg: number) => kg * 2.20462;
const lbToKg = (lb: number) => lb / 2.20462;
const cmToIn = (cm: number) => cm / 2.54;
const inToCm = (inch: number) => inch * 2.54;

function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function hourMinute(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function isAtReminderTime(time: string, now: Date) {
  return now.getHours() * 60 + now.getMinutes() === hourMinute(time);
}

export default function ProgressHub({ plan }: { plan: WellnessPlan }) {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [sessions, setSessions] = useState<SessionLog[]>([]);
  const [meals, setMeals] = useState<NutritionLog[]>([]);
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reminderNotice, setReminderNotice] = useState("");
  const [week, setWeek] = useState({
    plannedWorkouts: "3", completedWorkouts: "0", energy: "3", sleepHours: "7",
    soreness: "2", mood: "3", stress: "3", weight: "", waist: "",
    manageable: "yes" as "yes" | "somewhat" | "no", scheduleChanged: false, equipmentChanged: false, note: "",
  });
  const [session, setSession] = useState(plan.training.sessions[0] ? `${plan.training.sessions[0].day}: ${plan.training.sessions[0].focus}` : "");
  const [sessionDate, setSessionDate] = useState(localDate());
  const [sessionStatus, setSessionStatus] = useState<SessionLog["status"]>("completed");
  const [sessionNote, setSessionNote] = useState("");
  const [meal, setMeal] = useState("Lunch");
  const [foodDescription, setFoodDescription] = useState("");
  const [portion, setPortion] = useState<NutritionLog["portion"]>("usual");
  const [water, setWater] = useState("");
  const [followedPlan, setFollowedPlan] = useState<NutritionLog["followedPlan"]>("yes");
  const [plateau, setPlateau] = useState({
    mainConcern: "", adherence: "most" as "most" | "some" | "few",
    sleepChanged: "same" as "better" | "same" | "worse",
    stressChanged: "same" as "lower" | "same" | "higher",
    scheduleChanged: false, equipmentChanged: false, note: "",
  });
  const [geminiKey, setGeminiKey] = useState("");
  const [review, setReview] = useState<PlateauReview | null>(null);

  const refresh = async () => {
    const [checkInData, sessionData, nutritionData, prefData, reviewData] = await Promise.all([
      api<{ entries: CheckIn[] }>("/progress/check-ins"),
      api<{ entries: SessionLog[] }>("/progress/sessions"),
      api<{ entries: NutritionLog[] }>("/progress/nutrition"),
      api<{ preferences: Preferences | null }>("/progress/preferences"),
      api<{ adjustments: (PlateauReview & { kind?: string })[] }>("/plans/adjustments"),
    ]);
    setCheckIns(checkInData.entries);
    setSessions(sessionData.entries);
    setMeals(nutritionData.entries);
    if (prefData.preferences) {
      setPreferences(prefData.preferences);
      localStorage.setItem("fitfreakai-units", prefData.preferences.units);
      window.dispatchEvent(new CustomEvent("fitfreakai-units", { detail: { units: prefData.preferences.units } }));
    }
    setReview(reviewData.adjustments.find((item) => item.kind === "plateau_review") ?? null);
  };

  useEffect(() => {
    refresh().catch((e: Error) => setError(e.message)).finally(() => setLoading(false));
  }, []); // eslint-disable-line

  useEffect(() => {
    const savedUnits = (event: Event) => {
      const detail = (event as CustomEvent<{ units: Units }>).detail;
      if (detail?.units) setPreferences((current) => ({ ...current, units: detail.units }));
    };
    window.addEventListener("fitfreakai-units", savedUnits);
    return () => window.removeEventListener("fitfreakai-units", savedUnits);
  }, []);

  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const today = localDate();
      const reminders = preferences.reminders;
      const due: string[] = [];
      if (reminders.workouts.enabled && reminders.workouts.days.includes(now.getDay()) && isAtReminderTime(reminders.workouts.time, now)) {
        due.push("Your planned workout is coming up.");
      }
      if (reminders.checkIn.enabled && reminders.checkIn.day === now.getDay() && isAtReminderTime(reminders.checkIn.time, now)) {
        due.push("It’s time for your weekly progress check-in.");
      }
      for (const text of due) {
        const key = `fitfreakai-reminder:${today}:${text}`;
        if (localStorage.getItem(key)) continue;
        localStorage.setItem(key, "sent");
        setReminderNotice(text);
        if ("Notification" in window && Notification.permission === "granted") new Notification("FitFreakAI reminder", { body: text });
      }
    };
    const timer = window.setInterval(checkReminders, 30_000);
    checkReminders();
    return () => window.clearInterval(timer);
  }, [preferences.reminders]);

  const units = preferences.units;
  const latestCheckIn = checkIns[0];
  const sessionsThisWeek = useMemo(() => {
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - 6);
    const recent = sessions.filter((entry) => new Date(`${entry.date}T00:00:00`).getTime() >= cutoff.getTime());
    const unique = new Map<string, SessionLog>();
    for (const item of recent) if (!unique.has(`${item.date}:${item.session}`)) unique.set(`${item.date}:${item.session}`, item);
    return [...unique.values()];
  }, [sessions]);
  const checkInAge = latestCheckIn ? Date.now() - new Date(latestCheckIn.createdAt).getTime() : null;
  const weeklyCompletion = latestCheckIn && checkInAge !== null && checkInAge >= 0 && checkInAge <= 7 * 24 * 60 * 60 * 1000 && latestCheckIn.plannedWorkouts > 0
      ? Math.round((latestCheckIn.completedWorkouts / latestCheckIn.plannedWorkouts) * 100)
      : sessionsThisWeek.length
        ? Math.round((sessionsThisWeek.filter((entry) => entry.status !== "skipped").length / sessionsThisWeek.length) * 100)
      : null;
  const waterToday = meals.filter((entry) => new Date(entry.createdAt).toLocaleDateString() === new Date().toLocaleDateString()).reduce((total, entry) => total + (entry.hydrationMl ?? 0), 0);

  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError(""); setMessage("");
    try { await action(); } catch (e) { setError(e instanceof Error ? e.message : "Could not save your update."); }
    finally { setBusy(false); }
  };

  const saveCheckIn = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await api("/progress/check-ins", { method: "POST", body: {
        plannedWorkouts: Number(week.plannedWorkouts), completedWorkouts: Number(week.completedWorkouts),
        energy: Number(week.energy), sleepHours: Number(week.sleepHours), soreness: Number(week.soreness),
        mood: Number(week.mood), stress: Number(week.stress),
        weightKg: week.weight === "" ? null : units === "metric" ? Number(week.weight) : lbToKg(Number(week.weight)),
        waistCm: week.waist === "" ? null : units === "metric" ? Number(week.waist) : inToCm(Number(week.waist)),
        manageable: week.manageable, scheduleChanged: week.scheduleChanged, equipmentChanged: week.equipmentChanged,
        note: week.note.trim() || undefined,
      } });
      await refresh();
      setMessage("Weekly check-in saved.");
    });
  };

  const saveSession = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await api("/progress/sessions", { method: "POST", body: { session, date: sessionDate, status: sessionStatus, note: sessionNote.trim() || undefined } });
      await refresh();
      setMessage("Workout session saved.");
    });
  };

  const saveMeal = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await api("/progress/nutrition", { method: "POST", body: {
        meal, description: foodDescription, portion,
        hydrationMl: water === "" ? null : Number(water),
        followedPlan,
      } });
      await refresh();
      setFoodDescription("");
      setWater("");
      setMessage("Meal check-in saved.");
    });
  };

  const savePreferences = () => run(async () => {
    const response = await api<{ preferences: Preferences }>("/progress/preferences", { method: "PUT", body: preferences });
    setPreferences(response.preferences);
    localStorage.setItem("fitfreakai-units", response.preferences.units);
    window.dispatchEvent(new CustomEvent("fitfreakai-units", { detail: { units: response.preferences.units } }));
    setMessage("Preferences saved.");
  });

  const enableNotifications = () => run(async () => {
    if (!("Notification" in window)) throw new Error("This browser does not support notifications. In-app reminders work while this page is open.");
    const permission = await Notification.requestPermission();
    if (permission !== "granted") throw new Error("Notification permission was not granted. Reminders will appear in the app while it is open.");
    setMessage("Browser notifications enabled. Reminders run while FitFreakAI is open.");
  });

  const requestPlateauReview = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      const result = await api<{ review: PlateauReview }>("/plans/review", {
        method: "POST",
        body: { ...plateau, note: plateau.note.trim() || undefined },
        headers: { "x-goog-api-key": geminiKey },
      });
      setReview(result.review);
      setGeminiKey("");
      setMessage("Progress review generated and saved.");
    });
  };

  const shareSummary = async () => {
    const lines = [
      "FitFreakAI progress summary",
      `Generated: ${new Date().toLocaleString()}`,
      `Workout completion (last 7 days): ${weeklyCompletion === null ? "Not enough data yet" : `${weeklyCompletion}%`}`,
      `Logged workout sessions: ${sessionsThisWeek.length}`,
      ...checkIns.slice(0, 8).map((entry) => {
        const metrics = preferences.outcomes
          .filter((outcome) => ["energy", "sleep", "mood", "weight", "waist"].includes(outcome))
          .map((outcome) => outcome === "energy" ? `energy ${entry.energy}/5`
            : outcome === "sleep" ? `sleep ${entry.sleepHours}h`
              : outcome === "mood" ? `mood ${entry.mood}/5`
                : outcome === "weight" && entry.weightKg !== null ? `weight ${(units === "metric" ? entry.weightKg : kgToLb(entry.weightKg)).toFixed(1)} ${units === "metric" ? "kg" : "lb"}`
                  : outcome === "waist" && entry.waistCm !== null ? `waist ${(units === "metric" ? entry.waistCm : cmToIn(entry.waistCm)).toFixed(1)} ${units === "metric" ? "cm" : "in"}`
                    : "")
          .filter(Boolean);
        return `${new Date(entry.createdAt).toLocaleDateString()}: ${[...metrics, `plan manageable: ${entry.manageable}`].join(", ")}`;
      }),
    ];
    const text = lines.join("\n");
    if (navigator.share) await navigator.share({ title: "My fitness progress summary", text });
    else {
      const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      const link = Object.assign(document.createElement("a"), { href: url, download: "fitfreakai-progress-summary.txt" });
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  const toggleOutcome = (outcome: string) => setPreferences((current) => ({
    ...current,
    outcomes: current.outcomes.includes(outcome)
      ? current.outcomes.length <= 1 ? current.outcomes : current.outcomes.filter((item) => item !== outcome)
      : [...current.outcomes, outcome],
  }));

  const toggleWorkoutDay = (day: number) => setPreferences((current) => {
    const days = current.reminders.workouts.days;
    return { ...current, reminders: { ...current.reminders, workouts: { ...current.reminders.workouts, days: days.includes(day) ? days.filter((item) => item !== day) : [...days, day] } } };
  });

  return (
    <section className="mt-8 space-y-5" aria-labelledby="wellbeing-title">
      <div>
        <h2 id="wellbeing-title" className="font-display text-3xl font-extrabold uppercase">Progress & wellbeing</h2>
        <p className="mt-1 text-sm text-muted">{preferences.simpleLanguage ? "See what is working. Change your plan when life changes." : "Track the habits and outcomes that matter to you, then review them before changing your plan."}</p>
      </div>
      {reminderNotice && <p role="status" className="rounded-xl border border-brand/50 bg-brand/10 p-4 text-sm">{reminderNotice}</p>}
      <ErrorNote>{error}</ErrorNote>
      {message && <p role="status" className="text-sm text-lime">{message}</p>}
      {loading ? <p className="text-muted">Loading your progress…</p> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <MetricCard title="Workout consistency" value={weeklyCompletion === null ? "—" : `${weeklyCompletion}%`} detail={sessionsThisWeek.length ? `${sessionsThisWeek.length} sessions logged this week` : "Log sessions to see your trend"} />
            <MetricCard title="Latest check-in" value={latestCheckIn ? `${latestCheckIn.energy}/5 energy` : "Not yet"} detail={latestCheckIn ? `${latestCheckIn.sleepHours} hours sleep · mood ${latestCheckIn.mood}/5` : "A weekly check-in helps spot changes"} />
            <MetricCard title="Hydration logged today" value={waterToday ? `${(waterToday / 1000).toFixed(1)} L` : "—"} detail="Optional meal check-ins; no calorie counting" />
          </div>
          <TrendCards checkIns={checkIns} sessions={sessions} outcomes={preferences.outcomes} units={units} />
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <h3 className="font-display text-2xl font-extrabold uppercase">Weekly check-in</h3>
              <p className="mt-1 text-sm text-muted">Optional: track how the plan fits your life. Weight and waist are never required.</p>
              <form onSubmit={saveCheckIn} className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField label="Workouts planned" type="number" min="0" max="14" value={week.plannedWorkouts} onChange={(e) => setWeek({ ...week, plannedWorkouts: e.target.value })} />
                  <TextField label="Workouts completed" type="number" min="0" max="14" value={week.completedWorkouts} onChange={(e) => setWeek({ ...week, completedWorkouts: e.target.value })} />
                  <TextField label="Average sleep (hours)" type="number" min="0" max="24" step="0.5" value={week.sleepHours} onChange={(e) => setWeek({ ...week, sleepHours: e.target.value })} />
                  <OptionalScale label="Energy" value={week.energy} onChange={(value) => setWeek({ ...week, energy: value })} />
                  <OptionalScale label="Soreness (1 low, 5 high)" value={week.soreness} onChange={(value) => setWeek({ ...week, soreness: value })} />
                  <OptionalScale label="Mood" value={week.mood} onChange={(value) => setWeek({ ...week, mood: value })} />
                  <OptionalScale label="Stress (1 low, 5 high)" value={week.stress} onChange={(value) => setWeek({ ...week, stress: value })} />
                  <label className="block text-sm font-medium">Was the plan manageable?
                    <select value={week.manageable} onChange={(e) => setWeek({ ...week, manageable: e.target.value as typeof week.manageable })} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-white">
                      <option value="yes">Yes</option><option value="somewhat">Somewhat</option><option value="no">No</option>
                    </select>
                  </label>
                  <TextField label={`Weight (${units === "metric" ? "kg" : "lb"}, optional)`} type="number" min="1" step="0.1" value={week.weight} onChange={(e) => setWeek({ ...week, weight: e.target.value })} />
                  <TextField label={`Waist (${units === "metric" ? "cm" : "in"}, optional)`} type="number" min="1" step="0.1" value={week.waist} onChange={(e) => setWeek({ ...week, waist: e.target.value })} />
                </div>
                <CheckRow label="My schedule changed this week" checked={week.scheduleChanged} onChange={(checked) => setWeek({ ...week, scheduleChanged: checked })} />
                <CheckRow label="My available equipment changed" checked={week.equipmentChanged} onChange={(checked) => setWeek({ ...week, equipmentChanged: checked })} />
                <label className="block text-sm font-medium">Anything else affecting progress?
                  <textarea maxLength={500} rows={2} value={week.note} onChange={(e) => setWeek({ ...week, note: e.target.value })} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-white" />
                </label>
                <Button type="submit" busy={busy}>Save weekly check-in</Button>
              </form>
            </Card>
            <Card>
              <h3 className="font-display text-2xl font-extrabold uppercase">Workout adherence</h3>
              <p className="mt-1 text-sm text-muted">Record whether you completed, modified, or skipped a planned session.</p>
              <form onSubmit={saveSession} className="mt-4 space-y-3">
                <label className="block text-sm font-medium">Planned session
                  <select value={session} onChange={(e) => setSession(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-white">
                    {plan.training.sessions.map((item, index) => <option key={`${item.day}-${index}`} value={`${item.day}: ${item.focus}`}>{item.day}: {item.focus}</option>)}
                  </select>
                </label>
                <TextField label="Workout date" type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
                <label className="block text-sm font-medium">Result
                  <select value={sessionStatus} onChange={(e) => setSessionStatus(e.target.value as SessionLog["status"])} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-white">
                    <option value="completed">Completed</option><option value="modified">Modified</option><option value="skipped">Skipped</option>
                  </select>
                </label>
                <TextField label="Note (optional)" maxLength={300} value={sessionNote} onChange={(e) => setSessionNote(e.target.value)} placeholder="For example, shortened the session" />
                <Button type="submit" busy={busy}>Save session result</Button>
              </form>
              <p className="mt-4 text-xs text-muted">Consistency means showing up in a way that works for you; modified sessions count as participation.</p>
            </Card>
          </div>
          <Card>
            <h3 className="font-display text-2xl font-extrabold uppercase">Meal & hydration check-in</h3>
            <p className="mt-1 text-sm text-muted">Record what you ate and a rough portion if useful. No calories or food judgment.</p>
            <form onSubmit={saveMeal} className="mt-4 grid gap-3 sm:grid-cols-2">
              <TextField label="Meal" value={meal} onChange={(e) => setMeal(e.target.value)} placeholder="Breakfast, lunch, snack…" required />
              <TextField label="Food or drink" value={foodDescription} onChange={(e) => setFoodDescription(e.target.value)} placeholder="e.g. dal, rice and seasonal vegetables" required />
              <label className="block text-sm font-medium">Approximate portion
                <select value={portion} onChange={(e) => setPortion(e.target.value as NutritionLog["portion"])} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-white">
                  <option value="small">Smaller than usual</option><option value="usual">Usual portion</option><option value="large">Larger than usual</option><option value="unknown">Not sure</option>
                </select>
              </label>
              <TextField label="Water with this meal (ml, optional)" type="number" min="0" max="10000" value={water} onChange={(e) => setWater(e.target.value)} />
              <label className="block text-sm font-medium">How did it fit your plan?
                <select value={followedPlan} onChange={(e) => setFollowedPlan(e.target.value as NutritionLog["followedPlan"])} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-white">
                  <option value="yes">As planned</option><option value="modified">Modified</option><option value="no">Different from plan</option>
                </select>
              </label>
              <div className="sm:col-span-2"><Button type="submit" busy={busy}>Save meal check-in</Button></div>
            </form>
            {meals.length > 0 && <p className="mt-3 text-xs text-muted">{meals.length} meal check-ins saved · hydration today: {waterToday ? `${(waterToday / 1000).toFixed(1)} L` : "not logged"}</p>}
          </Card>
          <Card>
            <h3 className="font-display text-2xl font-extrabold uppercase">Review a plateau or schedule change</h3>
            <p className="mt-1 text-sm text-muted">Before proposing changes, this review considers adherence, sleep, stress, workload and available equipment. It may ask for more information if there isn’t enough evidence.</p>
            <form onSubmit={requestPlateauReview} className="mt-4 space-y-3">
              <TextField label="What feels stalled or difficult?" required value={plateau.mainConcern} onChange={(e) => setPlateau({ ...plateau, mainConcern: e.target.value })} maxLength={300} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Choice label="How much of the plan did you follow?" value={plateau.adherence} options={[["most", "Most"], ["some", "Some"], ["few", "A little"]]} onChange={(value) => setPlateau({ ...plateau, adherence: value as typeof plateau.adherence })} />
                <Choice label="Sleep lately" value={plateau.sleepChanged} options={[["better", "Better"], ["same", "About the same"], ["worse", "Worse"]]} onChange={(value) => setPlateau({ ...plateau, sleepChanged: value as typeof plateau.sleepChanged })} />
                <Choice label="Stress lately" value={plateau.stressChanged} options={[["lower", "Lower"], ["same", "About the same"], ["higher", "Higher"]]} onChange={(value) => setPlateau({ ...plateau, stressChanged: value as typeof plateau.stressChanged })} />
              </div>
              <CheckRow label="My schedule changed" checked={plateau.scheduleChanged} onChange={(checked) => setPlateau({ ...plateau, scheduleChanged: checked })} />
              <CheckRow label="My available equipment changed" checked={plateau.equipmentChanged} onChange={(checked) => setPlateau({ ...plateau, equipmentChanged: checked })} />
              <TextField label="Extra context (optional)" maxLength={500} value={plateau.note} onChange={(e) => setPlateau({ ...plateau, note: e.target.value })} />
              <TextField label="Google Gemini API key" type="password" autoComplete="off" required value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} hint="The key is used for this request only and is not stored." />
              <Button type="submit" busy={busy}>Review my progress</Button>
            </form>
            {review && <PlateauReviewCard review={review} />}
          </Card>
          <Card>
            <h3 className="font-display text-2xl font-extrabold uppercase">Your preferences & reminders</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">Units
                <select value={units} onChange={(e) => setPreferences({ ...preferences, units: e.target.value as Units })} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-white">
                  <option value="metric">Metric (kg, cm)</option><option value="imperial">Imperial (lb, in)</option>
                </select>
              </label>
              <CheckRow label="Use simpler wording where available" checked={preferences.simpleLanguage} onChange={(checked) => setPreferences({ ...preferences, simpleLanguage: checked })} />
            </div>
            <fieldset className="mt-4">
              <legend className="text-sm font-semibold">Choose the outcomes you want to follow</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {OUTCOMES.map(([value, label]) => <CheckRow key={value} label={label} checked={preferences.outcomes.includes(value)} onChange={() => toggleOutcome(value)} />)}
              </div>
            </fieldset>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 rounded-xl bg-surface-2 p-4">
                <CheckRow label="Workout reminder" checked={preferences.reminders.workouts.enabled} onChange={(enabled) => setPreferences({ ...preferences, reminders: { ...preferences.reminders, workouts: { ...preferences.reminders.workouts, enabled } } })} />
                <TextField label="Reminder time" type="time" value={preferences.reminders.workouts.time} onChange={(e) => setPreferences({ ...preferences, reminders: { ...preferences.reminders, workouts: { ...preferences.reminders.workouts, time: e.target.value } } })} />
                <div className="flex flex-wrap gap-2">{DAYS.map((day, index) => <CheckRow key={day} label={day.slice(0, 3)} checked={preferences.reminders.workouts.days.includes(index)} onChange={() => toggleWorkoutDay(index)} />)}</div>
              </div>
              <div className="space-y-2 rounded-xl bg-surface-2 p-4">
                <CheckRow label="Weekly check-in reminder" checked={preferences.reminders.checkIn.enabled} onChange={(enabled) => setPreferences({ ...preferences, reminders: { ...preferences.reminders, checkIn: { ...preferences.reminders.checkIn, enabled } } })} />
                <label className="block text-sm font-medium">Day
                  <select value={preferences.reminders.checkIn.day} onChange={(e) => setPreferences({ ...preferences, reminders: { ...preferences.reminders, checkIn: { ...preferences.reminders.checkIn, day: Number(e.target.value) } } })} className="mt-1 w-full rounded-xl border border-line bg-base px-3 py-2 text-white">
                    {DAYS.map((day, index) => <option key={day} value={index}>{day}</option>)}
                  </select>
                </label>
                <TextField label="Reminder time" type="time" value={preferences.reminders.checkIn.time} onChange={(e) => setPreferences({ ...preferences, reminders: { ...preferences.reminders, checkIn: { ...preferences.reminders.checkIn, time: e.target.value } } })} />
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">In-app reminders and browser notifications run only while this page is open. This version does not send background push notifications.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button busy={busy} onClick={savePreferences}>Save preferences</Button>
              <Button variant="ghost" busy={busy} onClick={enableNotifications}>Enable browser notifications</Button>
              <Button variant="ghost" onClick={() => void shareSummary().catch((e: Error) => setError(e.message))}>Share progress summary</Button>
            </div>
          </Card>
          <Card>
            <h3 className="font-display text-2xl font-extrabold uppercase">Exercise progressions</h3>
            <p className="mt-1 text-sm text-muted">Use a version you can do with controlled form and no pain. Progress only when the current variation feels manageable.</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Pull-ups", "Wall/foot-assisted pull-up → band-assisted pull-up → slow negative → full pull-up. Record the assistance method and assistance weight if known."],
                ["Heavy weights", "Reduce the load or use a lighter implement → practise the same movement with control → gradually increase only when all planned reps feel manageable."],
                ["Push-ups", "Wall push-up → hands-elevated push-up → knee push-up → floor push-up."],
                ["Squats", "Sit-to-stand → bodyweight squat to a comfortable depth → add a light load only when controlled."],
              ].map(([name, text]) => <li key={name} className="rounded-xl bg-surface-2 p-4"><p className="font-semibold">{name}</p><p className="mt-1 text-sm text-muted">{text}</p></li>)}
            </ul>
            <p className="mt-3 text-xs text-muted">These are general examples, not diagnosis or treatment. Stop and get qualified advice if you feel pain, dizziness, chest discomfort, or unusual shortness of breath.</p>
          </Card>
          <Card>
            <h3 className="font-display text-2xl font-extrabold uppercase">Progress summary for a professional</h3>
            <p className="mt-1 text-sm text-muted">Creates a short summary of your workout consistency and recent self-reported wellbeing. You choose whether to share it; it is not sent anywhere automatically.</p>
            <Button variant="ghost" className="mt-3" onClick={() => void shareSummary().catch((e: Error) => setError(e.message))}>Share or download summary</Button>
          </Card>
        </>
      )}
    </section>
  );
}

function MetricCard({ title, value, detail }: { title: string; value: string; detail: string }) {
  return <Card className="p-4"><p className="text-xs text-muted">{title}</p><p className="mt-1 font-display text-2xl font-bold">{value}</p><p className="mt-1 text-xs text-muted">{detail}</p></Card>;
}

function TrendCards({ checkIns, sessions, outcomes, units }: { checkIns: CheckIn[]; sessions: SessionLog[]; outcomes: string[]; units: Units }) {
  const checkInsByWeek = new Map<string, CheckIn>();
  for (const entry of checkIns) {
    const weekStart = new Date(entry.createdAt);
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const key = weekStart.toISOString().slice(0, 10);
    if (!checkInsByWeek.has(key)) checkInsByWeek.set(key, entry);
  }
  const metrics = [...checkInsByWeek.values()].slice(0, 8).reverse();
  const sessionsByWeek = new Map<string, { planned: number; completed: number }>();
  const uniqueSessions = new Map<string, SessionLog>();
  for (const item of sessions) if (!uniqueSessions.has(`${item.date}:${item.session}`)) uniqueSessions.set(`${item.date}:${item.session}`, item);
  for (const item of uniqueSessions.values()) {
    const date = new Date(`${item.date}T00:00:00`);
    date.setDate(date.getDate() - date.getDay());
    const key = date.toLocaleDateString();
    const aggregate = sessionsByWeek.get(key) ?? { planned: 0, completed: 0 };
    aggregate.planned += 1;
    if (item.status !== "skipped") aggregate.completed += 1;
    sessionsByWeek.set(key, aggregate);
  }
  const series: Record<string, { title: string; value: (entry: CheckIn) => number | null; max: number; suffix: string }> = {
    energy: { title: "Energy", value: (entry) => entry.energy, max: 5, suffix: "/5" },
    sleep: { title: "Sleep", value: (entry) => entry.sleepHours, max: 12, suffix: " h" },
    mood: { title: "Mood", value: (entry) => entry.mood, max: 5, suffix: "/5" },
    weight: { title: `Weight (${units === "metric" ? "kg" : "lb"})`, value: (entry) => entry.weightKg === null ? null : units === "metric" ? entry.weightKg : kgToLb(entry.weightKg), max: 150, suffix: units === "metric" ? " kg" : " lb" },
    waist: { title: `Waist (${units === "metric" ? "cm" : "in"})`, value: (entry) => entry.waistCm === null ? null : units === "metric" ? entry.waistCm : cmToIn(entry.waistCm), max: 150, suffix: units === "metric" ? " cm" : " in" },
  };
  const available = outcomes.filter((item) => series[item] || item === "consistency");
  return (
    <Card>
      <h3 className="font-display text-2xl font-extrabold uppercase">Your selected trends</h3>
      {available.length === 0 ? <p className="mt-2 text-sm text-muted">Choose outcomes in preferences to see trends.</p> : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {available.map((key) => {
            if (key === "consistency") return (
              <div key={key} className="rounded-xl bg-surface-2 p-4">
                <h4 className="font-semibold">Workout consistency</h4>
                <div className="mt-3 flex h-28 items-end gap-2">
                  {[...sessionsByWeek.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-8).map(([week, data]) => {
                    const percent = data.planned ? data.completed / data.planned : 0;
                    return <div key={week} role="img" aria-label={`Week of ${week}: ${Math.round(percent * 100)}% participation`} title={`${week}: ${Math.round(percent * 100)}%`} className="flex-1 rounded-t bg-brand" style={{ height: `${Math.max(6, percent * 100)}%` }} />;
                  })}
                  {sessionsByWeek.size === 0 && <p className="self-center text-xs text-muted">Log sessions to see your trend.</p>}
                </div>
                <p className="mt-2 text-xs text-muted">Completed or modified sessions count as participation.</p>
              </div>
            );
            const metric = series[key];
            if (!metric) return null;
            return (
              <div key={key} className="rounded-xl bg-surface-2 p-4">
                <h4 className="font-semibold">{metric.title}</h4>
                <div className="mt-3 flex h-28 items-end gap-2">
                  {metrics.map((entry) => {
                    const value = metric.value(entry);
                    return <div key={entry.id} role="img" aria-label={`${new Date(entry.createdAt).toLocaleDateString()}: ${value === null ? "not recorded" : `${value.toFixed(1)}${metric.suffix}`}`} title={`${new Date(entry.createdAt).toLocaleDateString()}: ${value === null ? "not recorded" : `${value.toFixed(1)}${metric.suffix}`}`} className={`flex-1 rounded-t ${value === null ? "bg-line" : "bg-amber"}`} style={{ height: value === null ? "6%" : `${Math.max(6, Math.min(100, (value / metric.max) * 100))}%` }} />;
                  })}
                  {metrics.length === 0 && <p className="self-center text-xs text-muted">Weekly check-ins will build your trend.</p>}
                </div>
                {metrics.length > 0 && <p className="mt-2 text-xs text-muted">Oldest on left · latest on right. Optional measures are shown only when entered.</p>}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

function OptionalScale({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="block text-sm font-medium">{label}
    <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-white">
      {[1, 2, 3, 4, 5].map((number) => <option key={number} value={number}>{number}</option>)}
    </select>
  </label>;
}

function CheckRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-brand" />{label}</label>;
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (value: string) => void }) {
  return <label className="block text-sm font-medium">{label}
    <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-white">
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

function PlateauReviewCard({ review }: { review: PlateauReview }) {
  return <div className="mt-5 rounded-xl border border-brand/40 p-4">
    <h4 className="font-semibold">Progress review</h4>
    <p className="mt-2 text-sm">{review.summary}</p>
    <ul className="mt-3 space-y-3">{review.observations.map((item, index) => <li key={index} className="rounded-lg bg-surface-2 p-3 text-sm"><p className="font-semibold">{item.factor}</p><p className="mt-1 text-muted">{item.whatItMayMean}</p><p className="mt-1">Try: {item.tryNext}</p></li>)}</ul>
    {review.questions.length > 0 && <><h5 className="mt-4 font-semibold">Questions to consider</h5><ul className="mt-2 list-disc pl-5 text-sm text-muted">{review.questions.map((question, index) => <li key={index}>{question}</li>)}</ul></>}
    <ul className="mt-3 list-disc pl-5 text-xs text-muted">{review.safetyNotes.map((note, index) => <li key={index}>{note}</li>)}</ul>
  </div>;
}
