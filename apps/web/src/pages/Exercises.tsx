import { useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES, EXERCISES, musclesByLevel, type Category } from "../data/exercises";
import ExerciseFigure, { COLORS, prefersReducedMotion, useClock } from "../components/ExerciseFigure";
import { peakTime } from "../lib/skeleton";

export function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted" aria-label="Colour key">
      <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full" style={{ background: COLORS.primary }} />Primary muscles</li>
      <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full" style={{ background: COLORS.secondary }} />Secondary / stabilisers</li>
      <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full" style={{ background: COLORS.bodyEdge }} />Rest of body</li>
    </ul>
  );
}

export default function Exercises() {
  const [cat, setCat] = useState<Category | "All">("All");
  const reduced = prefersReducedMotion();
  const [time] = useClock(!reduced);
  const list = EXERCISES.filter((e) => cat === "All" || e.category === cat);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-5xl font-extrabold uppercase sm:text-6xl">
        Exercise <span className="text-brand">Library</span>
      </h1>
      <p className="mt-3 max-w-2xl text-muted">Watch each move in motion and see exactly which muscles are working. Glowing zones show the muscles doing the work.</p>
      <div className="mt-4"><Legend /></div>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by type">
        {(["All", ...CATEGORIES] as const).map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${cat === c ? "border-brand bg-brand text-base" : "border-line text-muted hover:text-white"}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((ex) => (
          <Link key={ex.id} to={`/exercises/${ex.id}`} className="group rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-1 hover:border-brand">
            <ExerciseFigure exercise={ex} uid={`c-${ex.id}`} time={reduced ? peakTime(ex.frames) : time} className="w-full rounded-xl bg-base" />
            <div className="mt-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">{ex.name}</h2>
              <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-xs text-muted">{ex.category}</span>
            </div>
            <p className="mt-1 text-sm text-muted">
              <span style={{ color: COLORS.primary }}>●</span> {musclesByLevel(ex, 1).join(", ")}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
