import { useEffect, useRef, useState } from "react";
import type { Exercise } from "../data/exercises";
import { HEAD_R, musclePath, muscleActivation, sample, solve, torsoPath, type V } from "../lib/skeleton";

// Three colours only: orange = primary muscles, amber = secondary muscles, grey = body.
export const COLORS = { primary: "#ff4d1c", secondary: "#ffb020", body: "#3b3b43", bodyEdge: "#6b6b75", far: "#2a2a30" };

const line = (a: V, b: V) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
const chain = (...p: V[]) => p.map((v, i) => `${i ? "L" : "M"}${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join(" ");

function Limb({ d, w, fill = COLORS.body, edge = COLORS.bodyEdge }: { d: string; w: number; fill?: string; edge?: string }) {
  return (
    <>
      <path d={d} stroke={edge} strokeWidth={w + 2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

export default function ExerciseFigure({ exercise, time, className, uid }: { exercise: Exercise; time: number; className?: string; uid: string }) {
  const s = sample(exercise.frames, time);
  const sk = solve(s.pose);
  const glow = `glow-${uid}`;

  return (
    <svg viewBox="0 0 360 240" className={className} role="img" aria-label={`${exercise.name} animation`}>
      <defs>
        <filter id={glow} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <line x1="8" y1="211" x2="352" y2="211" stroke="#2a2a2d" strokeWidth="2" strokeLinecap="round" />

      {/* far limbs */}
      <Limb d={chain(sk.hip, sk.knee2, sk.ankle2, sk.toe2)} w={11} fill={COLORS.far} edge="#3a3a42" />
      <Limb d={chain(sk.shoulder, sk.elbow2, sk.wrist2)} w={8} fill={COLORS.far} edge="#3a3a42" />

      {/* torso */}
      <Limb d={torsoPath(sk)} w={24} />
      {/* near leg + arm */}
      <Limb d={line(sk.hip, sk.knee)} w={17} />
      <Limb d={line(sk.knee, sk.ankle)} w={12} />
      <Limb d={line(sk.ankle, sk.toe)} w={7} />
      <Limb d={line(sk.shoulder, sk.elbow)} w={11} />
      <Limb d={line(sk.elbow, sk.wrist)} w={9} />

      {/* highlighted muscles */}
      <g filter={`url(#${glow})`}>
        {exercise.muscles.map((mu) => {
          const a = muscleActivation(mu, s, exercise.frames);
          return (
            <path
              key={mu.name + mu.seg + mu.from}
              d={musclePath(sk, mu)}
              stroke={mu.level === 1 ? COLORS.primary : COLORS.secondary}
              strokeWidth={mu.w * (0.92 + 0.14 * a)}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity={0.18 + 0.82 * a}
            />
          );
        })}
      </g>

      {/* head */}
      <circle cx={sk.headC[0]} cy={sk.headC[1]} r={HEAD_R} fill={COLORS.body} stroke={COLORS.bodyEdge} strokeWidth="2" />

      {/* equipment */}
      {exercise.prop === "dumbbell" && (
        <g>
          <rect x={sk.wrist[0] - 9} y={sk.wrist[1] - 4} width="18" height="8" rx="3" fill="#d4d4d8" opacity=".9" />
          <circle cx={sk.wrist[0]} cy={sk.wrist[1]} r="6" fill="#a1a1aa" />
        </g>
      )}
      {exercise.prop === "barbell" && (
        <g>
          <circle cx={sk.wrist[0]} cy={sk.wrist[1]} r="16" fill="none" stroke="#a1a1aa" strokeWidth="5" />
          <circle cx={sk.wrist[0]} cy={sk.wrist[1]} r="4" fill="#d4d4d8" />
        </g>
      )}
    </svg>
  );
}

/** requestAnimationFrame clock, throttled to ~40fps. Returns elapsed seconds. */
export function useClock(playing: boolean, speed = 1) {
  const [t, setT] = useState(0);
  const last = useRef<number | null>(null);
  const lastSet = useRef(0);
  useEffect(() => {
    if (!playing) { last.current = null; return; }
    let raf = 0;
    const loop = (now: number) => {
      if (last.current !== null && now - lastSet.current > 24) {
        const dt = (now - last.current) / 1000;
        lastSet.current = now;
        last.current = now;
        setT((x) => x + Math.min(dt, 0.1) * speed);
      } else if (last.current === null) {
        last.current = now;
        lastSet.current = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);
  return [t, setT] as const;
}

export const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
