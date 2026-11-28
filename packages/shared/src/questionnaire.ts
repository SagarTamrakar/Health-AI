import { z } from "zod";

export type FieldType = "text" | "textarea" | "number" | "select" | "multiselect" | "boolean" | "scale";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  unit?: string;
  min?: number;
  max?: number;
  help?: string;
  placeholder?: string;
}

export interface Step {
  id: string;
  title: string;
  why: string;
  optional?: boolean; // sensitive step the user may skip
  special?: "photos" | "review";
  fields: Field[];
}

const o = (...v: string[]) => v.map((x) => ({ value: x, label: x.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) }));
const yn: Field["type"] = "boolean";

export const STEPS: Step[] = [
  {
    id: "basics", title: "The basics", why: "Age, sex and size set your calorie and training baseline.",
    fields: [
      { key: "sexAtBirth", label: "Sex at birth", type: "select", required: true, options: o("male", "female", "intersex", "prefer_not_to_say") },
      { key: "genderIdentity", label: "Gender identity (optional)", type: "text" },
      { key: "heightCm", label: "Height", type: "number", unit: "cm", min: 100, max: 250, required: true },
      { key: "weightKg", label: "Weight", type: "number", unit: "kg", min: 25, max: 300, required: true },
      { key: "country", label: "Country", type: "text", required: true, placeholder: "India" },
      { key: "state", label: "State / region", type: "text", required: true, help: "Used to suggest local foods." },
      { key: "city", label: "City", type: "text" },
      { key: "language", label: "Preferred language", type: "select", required: true, options: o("english", "hindi", "tamil", "telugu", "bengali", "marathi", "gujarati", "kannada", "malayalam", "punjabi") },
    ],
  },
  {
    id: "body", title: "Body composition & type", why: "Helps tailor training volume, nutrition and realistic targets.",
    fields: [
      { key: "bodyFatPct", label: "Body fat % (if known)", type: "number", unit: "%", min: 3, max: 60 },
      { key: "waistCm", label: "Waist", type: "number", unit: "cm", min: 40, max: 200 },
      { key: "hipCm", label: "Hips", type: "number", unit: "cm", min: 50, max: 220 },
      { key: "chestCm", label: "Chest", type: "number", unit: "cm", min: 50, max: 220 },
      { key: "armCm", label: "Upper arm", type: "number", unit: "cm", min: 15, max: 70 },
      { key: "thighCm", label: "Thigh", type: "number", unit: "cm", min: 25, max: 100 },
      { key: "somatotype", label: "Body type (best guess)", type: "select", options: o("ectomorph_lean", "mesomorph_athletic", "endomorph_stocky", "not_sure"), help: "Ecto = lean, struggles to gain. Meso = gains muscle easily. Endo = gains fat easily." },
      { key: "weightDistribution", label: "Where do you carry weight / muscle?", type: "multiselect", options: o("upper_body", "lower_body", "belly", "arms", "legs", "evenly") },
      { key: "postureNotes", label: "Posture or flexibility notes", type: "textarea" },
    ],
  },
  { id: "photos", title: "Body photos", why: "Used privately to estimate your starting point and for optional future-physique previews.", special: "photos", fields: [] },
  {
    id: "goals", title: "Goals & physique", why: "Your goals decide the whole plan.",
    fields: [
      { key: "primaryGoal", label: "Primary goal", type: "select", required: true, options: o("fat_loss", "muscle_gain", "recomposition", "strength", "endurance", "mobility_posture", "sport_performance", "stress_relief", "general_health") },
      { key: "targetWeightKg", label: "Target weight", type: "number", unit: "kg", min: 25, max: 300 },
      { key: "timelineWeeks", label: "Timeline", type: "number", unit: "weeks", min: 4, max: 104, required: true },
      { key: "focusAreas", label: "Priority areas", type: "multiselect", options: o("chest", "back", "shoulders", "arms", "abs", "glutes", "legs", "full_body") },
      { key: "physiqueGoal", label: "The look you want", type: "textarea", placeholder: "e.g. lean and athletic" },
    ],
  },
  {
    id: "strength", title: "Training background", why: "Sets your starting loads and weekly schedule.",
    fields: [
      { key: "experience", label: "Experience level", type: "select", required: true, options: o("beginner", "intermediate", "advanced") },
      { key: "styles", label: "Preferred activities", type: "multiselect", required: true, options: o("gym", "home_workouts", "calisthenics", "yoga", "pilates", "martial_arts", "running", "swimming", "cycling", "dance", "sports") },
      { key: "equipment", label: "Equipment available", type: "multiselect", options: o("full_gym", "dumbbells", "barbell", "resistance_bands", "pullup_bar", "yoga_mat", "none") },
      { key: "daysPerWeek", label: "Days per week", type: "number", min: 1, max: 7, required: true },
      { key: "sessionMinutes", label: "Minutes per session", type: "number", min: 10, max: 180, required: true },
      { key: "squatKg", label: "Squat (best set of 5, kg)", type: "number", min: 0, max: 500 },
      { key: "deadliftKg", label: "Deadlift (kg)", type: "number", min: 0, max: 600 },
      { key: "benchKg", label: "Bench press (kg)", type: "number", min: 0, max: 400 },
      { key: "pushups", label: "Max push-ups", type: "number", min: 0, max: 200 },
      { key: "pullups", label: "Max pull-ups", type: "number", min: 0, max: 100 },
      { key: "plankSec", label: "Plank hold", type: "number", unit: "sec", min: 0, max: 1800 },
    ],
  },
  {
    id: "medical", title: "Medical & physical history", why: "Keeps your plan safe. This is a screening, not a diagnosis.",
    fields: [
      { key: "heartCondition", label: "Has a doctor ever said you have a heart condition or high blood pressure?", type: yn, required: true },
      { key: "chestPain", label: "Do you feel chest pain during activity or rest?", type: yn, required: true },
      { key: "dizziness", label: "Do you lose balance from dizziness or ever lose consciousness?", type: yn, required: true },
      { key: "boneJoint", label: "Any bone or joint problem that exercise could make worse?", type: yn, required: true },
      { key: "bpMeds", label: "Taking medication for blood pressure or a heart condition?", type: yn, required: true },
      { key: "pregnant", label: "Pregnant or within 6 months postpartum?", type: yn },
      { key: "conditions", label: "Conditions (diabetes, thyroid, PCOS, asthma, etc.)", type: "textarea" },
      { key: "injuries", label: "Injuries, surgeries, pain areas", type: "textarea" },
      { key: "medications", label: "Medicines / supplements you take", type: "textarea" },
      { key: "allergies", label: "Allergies", type: "textarea" },
    ],
  },
  {
    id: "mental", title: "Mind, sleep & energy", why: "Stress, sleep and mood shape results as much as training.",
    fields: [
      { key: "mood", label: "Mood lately", type: "scale", min: 1, max: 5, required: true, help: "1 = very low, 5 = great" },
      { key: "stress", label: "Stress level", type: "scale", min: 1, max: 5, required: true },
      { key: "energy", label: "Energy level", type: "scale", min: 1, max: 5, required: true },
      { key: "sleepHours", label: "Average sleep", type: "number", unit: "hours", min: 2, max: 14, required: true },
      { key: "sleepQuality", label: "Sleep quality", type: "scale", min: 1, max: 5 },
      { key: "lowInterest", label: "Past 2 weeks: little interest or pleasure in doing things?", type: "scale", min: 0, max: 3, help: "0 never, 1 several days, 2 more than half, 3 nearly every day" },
      { key: "feelingDown", label: "Past 2 weeks: feeling down or hopeless?", type: "scale", min: 0, max: 3 },
      { key: "edHistory", label: "Have you struggled with disordered eating or body-image distress?", type: yn },
      { key: "pastFailures", label: "What has made past diets or fitness attempts fail?", type: "textarea" },
    ],
  },
  {
    id: "routine", title: "Your routine", why: "A plan only works if it fits your day.",
    fields: [
      { key: "workPattern", label: "Work pattern", type: "select", required: true, options: o("desk_job", "on_your_feet", "shift_work", "student", "homemaker", "work_from_home", "other") },
      { key: "freeSlots", label: "When are you free?", type: "multiselect", options: o("early_morning", "morning", "afternoon", "evening", "night") },
      { key: "commuteMinutes", label: "Daily commute", type: "number", unit: "min", min: 0, max: 300 },
      { key: "travel", label: "Travel often?", type: yn },
      { key: "caregiving", label: "Caregiving duties (kids, elders)?", type: yn },
      { key: "budgetInr", label: "Monthly food + fitness budget", type: "number", unit: "₹", min: 0 },
      { key: "routineChallenges", label: "Biggest routine challenges", type: "textarea" },
    ],
  },
  {
    id: "habits", title: "Habits", why: "Honest answers let us plan around real life, with no judgement.",
    fields: [
      { key: "smoking", label: "Smoking / tobacco", type: "select", options: o("never", "occasionally", "daily") },
      { key: "alcohol", label: "Alcohol", type: "select", options: o("never", "occasionally", "weekly", "daily") },
      { key: "lateNightEating", label: "Late-night eating", type: yn },
      { key: "sugarCravings", label: "Strong sugar cravings", type: yn },
      { key: "emotionalEating", label: "Emotional eating", type: yn },
      { key: "skipMeals", label: "Often skip meals", type: yn },
      { key: "sittingHours", label: "Hours sitting per day", type: "number", unit: "hours", min: 0, max: 20 },
      { key: "waterLitres", label: "Water per day", type: "number", unit: "L", min: 0, max: 10 },
      { key: "habitChallenges", label: "Other habit challenges", type: "textarea" },
    ],
  },
  {
    id: "food", title: "Food profile", why: "Your plan is built from foods you actually eat, with local and seasonal choices.",
    fields: [
      { key: "dietType", label: "Diet type", type: "select", required: true, options: o("vegetarian", "vegan", "eggetarian", "non_vegetarian", "jain", "halal", "pescatarian") },
      { key: "foodAllergies", label: "Food allergies / intolerances", type: "textarea", placeholder: "e.g. lactose, peanuts, gluten" },
      { key: "cuisines", label: "Cuisines you eat", type: "multiselect", options: o("north_indian", "south_indian", "gujarati", "maharashtrian", "bengali", "punjabi", "rajasthani", "kerala", "andhra_telangana", "east_indian", "continental", "chinese") },
      { key: "tastes", label: "Taste preferences", type: "multiselect", options: o("spicy", "mild", "sweet", "tangy", "salty", "bitter_ok") },
      { key: "dislikes", label: "Foods you dislike", type: "textarea" },
      { key: "mealsPerDay", label: "Meals per day", type: "number", min: 1, max: 8, required: true },
      { key: "cookingTime", label: "Cooking time available", type: "select", options: o("under_15_min", "15_30_min", "30_60_min", "over_60_min") },
      { key: "eatingOut", label: "Eating out / ordering in", type: "select", options: o("rarely", "weekly", "several_times_a_week", "daily") },
      { key: "fastingDays", label: "Fasting days / festivals to plan around", type: "text", placeholder: "e.g. Navratri, Ekadashi" },
      { key: "supplements", label: "Supplements used", type: "text" },
    ],
  },
  {
    id: "intimate", title: "Sexual & intimate wellness (optional)", why: "Entirely optional and private. It unlocks a discreet wellness module. Skip if you prefer.", optional: true,
    fields: [
      { key: "interested", label: "I want guidance in this area", type: yn },
      { key: "concerns", label: "What would you like help with?", type: "multiselect", options: o("low_libido", "erectile_function", "stamina", "pelvic_floor", "cycle_related", "pain", "performance_anxiety", "fertility_awareness", "general_wellness") },
      { key: "notes", label: "Anything else (private)", type: "textarea" },
    ],
  },
  { id: "review", title: "Review & consent", why: "Choose exactly how your data may be used. You can change this any time.", special: "review", fields: [] },
];

export const STEP_IDS = STEPS.map((s) => s.id);

export function fieldSchema(f: Field): z.ZodTypeAny {
  const opt = (s: z.ZodTypeAny) => (f.required ? s : s.optional().nullable());
  switch (f.type) {
    case "text": return opt(z.string().trim().max(200).min(f.required ? 1 : 0));
    case "textarea": return opt(z.string().trim().max(2000));
    case "number": return opt(z.number().min(f.min ?? -1e9).max(f.max ?? 1e9));
    case "scale": return opt(z.number().int().min(f.min ?? 1).max(f.max ?? 5));
    case "boolean": return opt(z.boolean());
    case "select": return opt(z.enum((f.options ?? []).map((x) => x.value) as [string, ...string[]]));
    case "multiselect": {
      const e = z.array(z.enum((f.options ?? []).map((x) => x.value) as [string, ...string[]])).max(20);
      return f.required ? e.min(1) : e.optional();
    }
  }
}

export function stepSchema(step: Step) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of step.fields) shape[f.key] = fieldSchema(f);
  return z.object(shape).strict();
}

export const CONSENT_TYPES = ["terms", "privacy", "health_data", "ai_processing", "image_processing", "wearables", "marketing"] as const;
export type ConsentType = (typeof CONSENT_TYPES)[number];
export const REQUIRED_CONSENTS: ConsentType[] = ["terms", "privacy", "health_data"];
export const CONSENT_VERSION = "2026-11-draft";

export const PHOTO_ANGLES = ["front", "back", "left", "right"] as const;

export interface Screening { level: "ok" | "doctor_first" | "support"; messages: string[] }

/** PAR-Q style screening + wellbeing flags. Deterministic, never LLM-based. */
export function screen(answers: Record<string, Record<string, unknown>>): Screening {
  const m = answers.medical ?? {};
  const mental = answers.mental ?? {};
  const messages: string[] = [];
  let level: Screening["level"] = "ok";
  const parq = ["heartCondition", "chestPain", "dizziness", "boneJoint", "bpMeds"].filter((k) => m[k] === true);
  if (parq.length || m.pregnant === true) {
    level = "doctor_first";
    messages.push("Your answers suggest you should check with a doctor before starting an exercise programme. We'll keep your plan gentle until you confirm you've been cleared.");
  }
  const phq = Number(mental.lowInterest ?? 0) + Number(mental.feelingDown ?? 0);
  if (phq >= 3 || mental.edHistory === true) {
    if (level === "ok") level = "support";
    messages.push("You mentioned some things that are worth talking to a professional about. Support is available: Tele-MANAS 14416 (India, free, 24x7). We'll avoid aggressive targets in your plan.");
  }
  return { level, messages };
}

export function isAdult(dob: Date, now = new Date()): boolean {
  const cutoff = new Date(now.getFullYear() - 18, now.getMonth(), now.getDate());
  return dob <= cutoff;
}
