import type { Muscle, Pose, Seg } from "../lib/skeleton";

export type Category = "Strength" | "Calisthenics" | "Yoga" | "Core & Cardio";
export const CATEGORIES: Category[] = ["Strength", "Calisthenics", "Yoga", "Core & Cardio"];

export interface Exercise {
  id: string;
  name: string;
  category: Category;
  level: "Beginner" | "Intermediate";
  equipment: string;
  summary: string;
  steps: string[];
  frames: Pose[];
  muscles: Muscle[];
  prop?: "dumbbell" | "barbell";
}

const m = (name: string, level: 1 | 2, seg: Seg, from: number, to: number, o: number, w: number, weights?: number[]): Muscle =>
  ({ name, level, seg, from, to, o, w, weights });

// Shared poses
const plankUp = { hip: [140, 168] as [number, number], torso: 114, wrist: [192, 208] as [number, number], ankle: [60, 204] as [number, number], foot: 64 };

export const EXERCISES: Exercise[] = [
  {
    id: "push-up", name: "Push-Up", category: "Calisthenics", level: "Beginner", equipment: "None",
    summary: "The classic upper-body push. Builds chest, shoulders and triceps while your core holds a straight plank.",
    steps: ["Hands under shoulders, body in one straight line from head to heels.", "Lower your chest until elbows are about 45° from your ribs.", "Press the floor away and fully straighten your arms.", "Keep hips level — don't sag or pike."],
    frames: [
      { label: "Press up — arms straight", ...plankUp, act: 0.3 },
      { label: "Lower chest to the floor", hip: [147, 192], torso: 98, wrist: [192, 208], ankle: [60, 204], foot: 64, act: 1 },
    ],
    muscles: [
      m("Chest (pectorals)", 1, "torso", 0.55, 0.95, 4, 19),
      m("Triceps", 1, "uarm", 0.15, 0.95, -2, 10),
      m("Front shoulders (deltoids)", 2, "uarm", 0, 0.4, 0, 12),
      m("Core (abs)", 2, "torso", 0.08, 0.5, 4, 17),
    ],
  },
  {
    id: "bodyweight-squat", name: "Bodyweight Squat", category: "Calisthenics", level: "Beginner", equipment: "None",
    summary: "The foundation of lower-body training. Works the thighs and glutes and teaches a safe hip hinge.",
    steps: ["Feet shoulder-width apart, chest proud.", "Sit your hips back and down, knees tracking over toes.", "Go as deep as you can with heels flat.", "Drive through the whole foot to stand tall and squeeze your glutes."],
    frames: [
      { label: "Stand tall", hip: [180, 120], torso: 180, wrist: [238, 72], ankle: [180, 206], act: 0.25 },
      { label: "Sit back and down", hip: [146, 160], torso: 145, wrist: [236, 118], ankle: [180, 206], act: 1 },
    ],
    muscles: [
      m("Quadriceps", 1, "thigh", 0.3, 1, 4, 15),
      m("Glutes", 1, "thigh", 0, 0.3, -4, 18),
      m("Hamstrings", 2, "thigh", 0.3, 0.95, -4, 11),
      m("Calves", 2, "shin", 0.1, 0.7, -3, 9),
    ],
  },
  {
    id: "forward-lunge", name: "Split Lunge", category: "Strength", level: "Beginner", equipment: "None / dumbbells",
    summary: "A single-leg builder that improves balance and fixes left–right strength gaps.",
    steps: ["Take a long step into a split stance, torso upright.", "Lower straight down until both knees are near 90°.", "Keep the front knee over the ankle.", "Push through the front heel to rise."],
    frames: [
      { label: "Tall split stance", hip: [172, 126], torso: 180, wrist: [176, 133], ankle: [205, 206], ankle2: [128, 200], foot2: 64, act: 0.25 },
      { label: "Lower straight down", hip: [172, 160], torso: 180, wrist: [176, 166], ankle: [205, 206], ankle2: [110, 196], foot2: 64, act: 1 },
    ],
    muscles: [
      m("Quadriceps", 1, "thigh", 0.3, 1, 4, 15),
      m("Glutes", 1, "thigh", 0, 0.3, -4, 18),
      m("Hamstrings", 2, "thigh", 0.3, 0.95, -4, 11),
      m("Calves", 2, "shin", 0.1, 0.7, -3, 9),
    ],
  },
  {
    id: "romanian-deadlift", name: "Romanian Deadlift", category: "Strength", level: "Intermediate", equipment: "Barbell",
    summary: "The best hip-hinge for hamstrings and glutes. Teaches you to lift with the hips, not the lower back.",
    steps: ["Hold the bar at hip height, soft knees.", "Push your hips back, keeping the bar close to your legs.", "Lower until you feel a deep hamstring stretch, back flat.", "Squeeze your glutes to stand back up."],
    prop: "barbell",
    frames: [
      { label: "Stand tall, bar at hips", hip: [180, 120], torso: 180, wrist: [188, 130], ankle: [180, 206], act: 0.3 },
      { label: "Hinge — hips back, back flat", hip: [140, 130], torso: 110, wrist: [190, 168], ankle: [180, 206], act: 1 },
    ],
    muscles: [
      m("Hamstrings", 1, "thigh", 0.25, 1, -4, 14),
      m("Glutes", 1, "thigh", 0, 0.3, -4, 18),
      m("Lower back (erectors)", 2, "torso", 0.05, 0.85, -4, 15),
      m("Forearms (grip)", 2, "farm", 0.1, 1, 0, 8),
    ],
  },
  {
    id: "biceps-curl", name: "Dumbbell Biceps Curl", category: "Strength", level: "Beginner", equipment: "Dumbbells",
    summary: "Isolates the front of the upper arm. Keep the elbows pinned and the swing out of it.",
    steps: ["Stand tall, dumbbells at your sides, palms forward.", "Curl up by bending only at the elbow.", "Squeeze at the top for a beat.", "Lower slowly — the way down counts too."],
    prop: "dumbbell",
    frames: [
      { label: "Arms long", hip: [180, 120], torso: 180, wrist: [184, 129], ankle: [180, 206], act: 0.25 },
      { label: "Curl up, elbow pinned", hip: [180, 120], torso: 180, wrist: [206, 86], ankle: [180, 206], act: 1 },
    ],
    muscles: [
      m("Biceps", 1, "uarm", 0.1, 0.95, 3, 11),
      m("Forearms", 2, "farm", 0.05, 0.95, 2, 9),
    ],
  },
  {
    id: "overhead-press", name: "Overhead Press", category: "Strength", level: "Intermediate", equipment: "Dumbbells",
    summary: "Builds strong, wide shoulders and a stable upper back. A true full-upper-body strength test.",
    steps: ["Dumbbells at shoulder height, ribs down, glutes tight.", "Press straight up until arms are locked out over your ears.", "Don't lean back — brace your core.", "Lower under control to your shoulders."],
    prop: "dumbbell",
    frames: [
      { label: "Weights at shoulders", hip: [180, 120], torso: 180, wrist: [186, 50], ankle: [180, 206], act: 0.3 },
      { label: "Press overhead", hip: [180, 120], torso: 180, wrist: [183, 10], ankle: [180, 206], act: 1 },
    ],
    muscles: [
      m("Shoulders (deltoids)", 1, "uarm", 0, 0.55, 0, 15),
      m("Triceps", 1, "uarm", 0.3, 1, -3, 10),
      m("Upper traps", 2, "torso", 0.8, 1, -4, 14),
      m("Core (abs)", 2, "torso", 0.1, 0.6, 4, 17),
    ],
  },
  {
    id: "glute-bridge", name: "Glute Bridge", category: "Strength", level: "Beginner", equipment: "None",
    summary: "A gentle, back-friendly way to wake up and strengthen your glutes after long sitting.",
    steps: ["Lie on your back, knees bent, feet flat.", "Press through your heels and lift your hips.", "Make a straight line from shoulders to knees; squeeze glutes.", "Lower slowly without arching your lower back."],
    frames: [
      { label: "Lie flat, knees bent", hip: [150, 198], torso: -90, head: 0, wrist: [155, 203], ankle: [205, 204], act: 0.2 },
      { label: "Drive hips up", hip: [138, 156], torso: -43.6, head: -46, wrist: [155, 203], ankle: [205, 204], act: 1 },
    ],
    muscles: [
      m("Glutes", 1, "thigh", 0, 0.35, -4, 19),
      m("Hamstrings", 2, "thigh", 0.3, 1, -4, 12),
      m("Core (abs)", 2, "torso", 0.05, 0.6, 4, 16),
    ],
  },
  {
    id: "sit-up", name: "Crunch / Sit-Up", category: "Core & Cardio", level: "Beginner", equipment: "None",
    summary: "Classic abdominal curl. Exhale as you rise and keep your neck relaxed.",
    steps: ["Lie back, knees bent, arms crossed over your chest.", "Exhale and curl your ribs toward your hips.", "Pause at the top and feel the abs squeeze.", "Lower with control — don't flop."],
    frames: [
      { label: "Lie back", hip: [160, 198], torso: -90, wrist: [125, 184], ankle: [205, 204], act: 0.2 },
      { label: "Curl up and forward", hip: [160, 198], torso: -195, arch: -6, head: 10, wrist: [186, 134], ankle: [205, 204], act: 1 },
    ],
    muscles: [
      m("Abs (rectus abdominis)", 1, "torso", 0.05, 0.9, 4, 17),
      m("Hip flexors", 2, "thigh", 0, 0.35, 4, 13),
    ],
  },
  {
    id: "mountain-climber", name: "Mountain Climber", category: "Core & Cardio", level: "Intermediate", equipment: "None",
    summary: "A fast plank-based cardio move that fires the core, shoulders and hip flexors together.",
    steps: ["Start in a high plank, shoulders over wrists.", "Drive one knee toward your chest.", "Switch legs quickly while hips stay low.", "Breathe steadily; keep your core braced."],
    frames: [
      { label: "High plank", ...plankUp, ankle2: [60, 204], act: 0.4, dur: 0.7 },
      { label: "Drive the knee in", hip: [140, 168], torso: 114, wrist: [192, 208], ankle: [148, 197], foot: 60, ankle2: [60, 204], foot2: 64, act: 1, dur: 0.7 },
    ],
    muscles: [
      m("Core (abs)", 1, "torso", 0.08, 0.55, 4, 17),
      m("Hip flexors / quads", 1, "thigh", 0.1, 0.9, 4, 14),
      m("Shoulders", 2, "uarm", 0, 0.45, 0, 12),
      m("Chest", 2, "torso", 0.6, 0.95, 4, 15),
    ],
  },
  {
    id: "cat-cow", name: "Cat–Cow Flow", category: "Yoga", level: "Beginner", equipment: "Mat",
    summary: "A gentle spinal wave that warms up the back, relieves stiffness and links breath with movement.",
    steps: ["Start on hands and knees, wrists under shoulders, knees under hips.", "Inhale: drop the belly, lift the chest and tailbone (Cow).", "Exhale: round the spine toward the ceiling, chin to chest (Cat).", "Flow slowly with your breath for 8–10 rounds."],
    frames: [
      { label: "Inhale — Cow (lift the chest)", hip: [116, 160], torso: 108, arch: -14, head: 35, wrist: [172, 208], ankle: [74, 204], wrist2: [166, 208], ankle2: [68, 204], act: 1, dur: 2.2 },
      { label: "Exhale — Cat (round the spine)", hip: [116, 160], torso: 96, arch: 20, head: -55, wrist: [172, 208], ankle: [74, 204], wrist2: [166, 208], ankle2: [68, 204], act: 1, dur: 2.2 },
    ],
    muscles: [
      m("Spine extensors (back)", 1, "torso", 0.1, 0.95, -4, 15, [1, 0.2]),
      m("Abs", 1, "torso", 0.1, 0.9, 4, 15, [0.2, 1]),
      m("Shoulders", 2, "uarm", 0, 0.5, 0, 11, [0.6, 0.6]),
    ],
  },
  {
    id: "cobra", name: "Cobra Pose (Bhujangasana)", category: "Yoga", level: "Beginner", equipment: "Mat",
    summary: "A gentle backbend that strengthens the spine, opens the chest and stretches the abdomen.",
    steps: ["Lie face down, palms beside your chest, legs together.", "Inhale and press into your hands to lift your chest.", "Keep elbows slightly bent, shoulders away from ears.", "Hold 15–30 seconds, then exhale down."],
    frames: [
      { label: "Lie face down", hip: [118, 196], torso: 90, head: 0, wrist: [156, 203], ankle: [32, 198], foot: -90, act: 0.2, dur: 2 },
      { label: "Inhale — lift the chest", hip: [118, 196], torso: 130, arch: -14, head: 25, wrist: [156, 203], ankle: [32, 198], foot: -90, act: 1, dur: 2 },
    ],
    muscles: [
      m("Spine extensors (back)", 1, "torso", 0.1, 0.95, -4, 15),
      m("Glutes", 2, "thigh", 0, 0.35, -4, 16),
      m("Triceps / shoulders", 2, "uarm", 0, 0.9, -2, 10),
      m("Abs (stretch)", 2, "torso", 0.1, 0.8, 4, 14),
    ],
  },
  {
    id: "plank-to-dog", name: "Plank to Downward Dog", category: "Yoga", level: "Intermediate", equipment: "Mat",
    summary: "A classic vinyasa transition. Strengthens shoulders and core, then lengthens hamstrings and calves.",
    steps: ["Begin in a strong plank, core engaged.", "Exhale and lift your hips up and back.", "Press the floor away, heels reaching down, head between arms.", "Inhale to flow back into plank."],
    frames: [
      { label: "Plank — core on", ...plankUp, ankle2: [52, 204], act: 1, dur: 2 },
      { label: "Downward Dog — hips high", hip: [130, 128], torso: 62.7, head: -30, wrist: [205, 208], ankle: [84, 204], foot: 80, ankle2: [76, 204], act: 1, dur: 2 },
    ],
    muscles: [
      m("Core (abs)", 1, "torso", 0.08, 0.55, 4, 16, [1, 0.3]),
      m("Shoulders", 1, "uarm", 0, 0.6, 0, 12, [0.8, 1]),
      m("Hamstrings (stretch)", 2, "thigh", 0.3, 1, -4, 11, [0.2, 1]),
      m("Calves (stretch)", 2, "shin", 0.1, 0.8, -3, 9, [0.2, 1]),
    ],
  },
];

export const getExercise = (id: string | undefined) => EXERCISES.find((e) => e.id === id);

export const musclesByLevel = (ex: Exercise, level: 1 | 2) => [...new Set(ex.muscles.filter((x) => x.level === level).map((x) => x.name))];
