import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getExercise, musclesByLevel } from "../data/exercises";
import ExerciseFigure, { COLORS, prefersReducedMotion, useClock } from "../components/ExerciseFigure";
import { sample } from "../lib/skeleton";
import { Legend } from "./Exercises";

export default function ExerciseDetail() {
  const { id } = useParams();
  const ex = getExercise(id);
  const [playing, setPlaying] = useState(!prefersReducedMotion());
  const [speed, setSpeed] = useState(1);
  const [time] = useClock(playing && !!ex, speed);

  if (!ex) {
    return (
      <main className="p-10 text-center text-muted">
        Exercise not found. <Link to="/exercises" className="text-amber underline">Back to library</Link>
      </main>
    );
  }
  const label = sample(ex.frames, time).label;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/exercises" className="text-sm text-muted hover:text-white">← All exercises</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <section aria-label="Animation">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <ExerciseFigure exercise={ex} uid="detail" time={time} className="w-full rounded-xl bg-base" />
            <p className="mt-3 text-center font-semibold" aria-live="off" style={{ color: COLORS.secondary }}>{label}</p>
            <div className="mt-3 flex items-center justify-center gap-3">
              <button onClick={() => setPlaying((p) => !p)} className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold hover:border-brand">
                {playing ? "Pause" : "Play"}
              </button>
              {[0.5, 1, 1.5].map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  aria-pressed={speed === s}
                  className={`rounded-full border px-3 py-1.5 text-sm ${speed === s ? "border-brand text-brand" : "border-line text-muted hover:text-white"}`}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4"><Legend /></div>
        </section>

        <section>
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">{ex.category} · {ex.level} · {ex.equipment}</p>
          <h1 className="mt-1 font-display text-5xl font-extrabold uppercase">{ex.name}</h1>
          <p className="mt-3 text-[#d4d4d8]">{ex.summary}</p>

          <h2 className="mt-6 font-display text-2xl font-bold uppercase" style={{ color: COLORS.primary }}>Primary muscles</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {musclesByLevel(ex, 1).map((n) => <li key={n} className="rounded-full px-3 py-1 text-sm font-semibold text-base" style={{ background: COLORS.primary }}>{n}</li>)}
          </ul>
          <h2 className="mt-5 font-display text-2xl font-bold uppercase" style={{ color: COLORS.secondary }}>Secondary muscles</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {musclesByLevel(ex, 2).map((n) => <li key={n} className="rounded-full px-3 py-1 text-sm font-semibold text-base" style={{ background: COLORS.secondary }}>{n}</li>)}
          </ul>

          <h2 className="mt-6 font-display text-2xl font-bold uppercase">How to do it</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[#d4d4d8]">
            {ex.steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
          <p className="mt-6 text-xs text-muted">General fitness information, not medical advice. Stop if you feel pain and check with a professional if you have an injury or health condition.</p>
        </section>
      </div>
    </main>
  );
}
