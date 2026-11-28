// Tiny 2-D side-view skeleton: poses are described by key points (hip, hand and foot targets)
// and limbs are solved with two-bone inverse kinematics, so planted hands/feet never slide.

export type V = [number, number];

export interface Pose {
  label: string;      // coaching phase shown under the figure
  hip: V;
  torso: number;      // degrees, direction hip -> neck. 0 = down, 90 = right, 180 = up (figure faces right)
  arch?: number;      // spine curve in px; + bulges toward the back, - toward the front
  head?: number;      // head angle relative to the torso direction
  wrist: V;
  ankle: V;
  foot?: number;      // foot direction (90 = flat, pointing forward)
  wrist2?: V;         // far-side limbs (default: a few px behind the near ones)
  ankle2?: V;
  foot2?: number;
  act?: number;       // 0..1 overall muscle effort at this key pose
  dur?: number;       // seconds to travel to the next key pose
}

export type Seg = "torso" | "thigh" | "shin" | "uarm" | "farm";

export interface Muscle {
  name: string;
  level: 1 | 2;       // 1 = primary mover, 2 = secondary / stabiliser
  seg: Seg;
  from: number;       // 0..1 along the segment
  to: number;
  o: number;          // px offset: + toward the front of the body, - toward the back
  w: number;          // stroke width
  weights?: number[]; // optional effort per key pose (overrides Pose.act)
}

export const LEN = { torso: 58, thigh: 44, shin: 44, uarm: 32, farm: 30, foot: 14, neck: 17 };
export const HEAD_R = 10;

const rad = (d: number) => (d * Math.PI) / 180;
export const dir = (deg: number): V => [Math.sin(rad(deg)), Math.cos(rad(deg))];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Two-bone IK. side = +1 bends the joint toward the front of the body (knees), -1 toward the back (elbows). */
function ik(root: V, target: V, l1: number, l2: number, side: number): V {
  const delta = sub(target, root);
  const dist = Math.hypot(delta[0], delta[1]) || 1e-6;
  const d = Math.min(Math.max(dist, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.01);
  const u = mul(delta, 1 / dist);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const mid = add(root, mul(u, a));
  return add(mid, mul([u[1], -u[0]], side * h));
}

export interface Skeleton {
  hip: V; ctrl: V; neck: V; shoulder: V; headC: V;
  elbow: V; wrist: V; knee: V; ankle: V; toe: V;
  elbow2: V; wrist2: V; knee2: V; ankle2: V; toe2: V;
}

export function solve(p: Pose): Skeleton {
  const arch = p.arch ?? 0;
  const dTorso = dir(p.torso);
  const neck = add(p.hip, mul(dTorso, LEN.torso));
  const back: V = [dTorso[1], -dTorso[0]]; // unit normal toward the back of the torso
  const mid = lerpV(p.hip, neck, 0.5);
  const ctrl = add(mid, mul(back, 2 * arch)); // quadratic control point; the curve peaks at `arch` px
  const bez = (t: number): V => {
    const k = 1 - t;
    return [k * k * p.hip[0] + 2 * k * t * ctrl[0] + t * t * neck[0], k * k * p.hip[1] + 2 * k * t * ctrl[1] + t * t * neck[1]];
  };
  const shoulder = bez(0.9);
  const headC = add(neck, mul(dir(p.torso + (p.head ?? 0)), LEN.neck));
  const wrist2 = p.wrist2 ?? add(p.wrist, [-8, 0]);
  const ankle2 = p.ankle2 ?? add(p.ankle, [-8, 0]);
  const foot = p.foot ?? 90;
  const foot2 = p.foot2 ?? foot;
  return {
    hip: p.hip, ctrl, neck, shoulder, headC,
    elbow: ik(shoulder, p.wrist, LEN.uarm, LEN.farm, -1), wrist: p.wrist,
    knee: ik(p.hip, p.ankle, LEN.thigh, LEN.shin, 1), ankle: p.ankle,
    toe: add(p.ankle, mul(dir(foot), LEN.foot)),
    elbow2: ik(shoulder, wrist2, LEN.uarm, LEN.farm, -1), wrist2,
    knee2: ik(p.hip, ankle2, LEN.thigh, LEN.shin, 1), ankle2,
    toe2: add(ankle2, mul(dir(foot2), LEN.foot)),
  };
}

export function torsoPoint(sk: Skeleton, t: number): V {
  const k = 1 - t;
  return [k * k * sk.hip[0] + 2 * k * t * sk.ctrl[0] + t * t * sk.neck[0], k * k * sk.hip[1] + 2 * k * t * sk.ctrl[1] + t * t * sk.neck[1]];
}

/** Point `t` along a segment, pushed `o` px toward the front (+) / back (-) of the body. */
export function segPoint(sk: Skeleton, seg: Seg, t: number, o: number): V {
  if (seg === "torso") {
    const e = 0.01;
    const a = torsoPoint(sk, Math.max(0, t - e)), b = torsoPoint(sk, Math.min(1, t + e));
    const d = sub(b, a), n = Math.hypot(d[0], d[1]) || 1;
    const front: V = [-d[1] / n, d[0] / n]; // torso front = opposite of "back"
    return add(torsoPoint(sk, t), mul(front, o));
  }
  const [s, e]: [V, V] =
    seg === "thigh" ? [sk.hip, sk.knee] : seg === "shin" ? [sk.knee, sk.ankle] : seg === "uarm" ? [sk.shoulder, sk.elbow] : [sk.elbow, sk.wrist];
  const d = sub(e, s), n = Math.hypot(d[0], d[1]) || 1;
  const front: V = [d[1] / n, -d[0] / n];
  return add(lerpV(s, e, t), mul(front, o));
}

export function musclePath(sk: Skeleton, m: Muscle): string {
  const steps = 6;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const [x, y] = segPoint(sk, m.seg, lerp(m.from, m.to, i / steps), m.o);
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export function torsoPath(sk: Skeleton): string {
  return `M${sk.hip[0].toFixed(1)} ${sk.hip[1].toFixed(1)} Q${sk.ctrl[0].toFixed(1)} ${sk.ctrl[1].toFixed(1)} ${sk.neck[0].toFixed(1)} ${sk.neck[1].toFixed(1)}`;
}

// ---- timeline -------------------------------------------------------------

const smooth = (x: number) => x * x * (3 - 2 * x);
/** Ease with a short hold at each key pose so the end positions read clearly. */
const ease = (s: number) => smooth(Math.min(Math.max((s - 0.12) / 0.76, 0), 1));

export function cycleLength(frames: Pose[]) {
  return frames.reduce((n, f) => n + (f.dur ?? 1.5), 0);
}

/** Time at which the highest-effort key pose is reached (used for static / reduced-motion display). */
export function peakTime(frames: Pose[]) {
  let best = 0, t = 0, at = 0;
  frames.forEach((f, i) => {
    if ((f.act ?? 0) > best) { best = f.act ?? 0; at = t; }
    t += frames[i].dur ?? 1.5;
  });
  return at;
}

export interface Sample { pose: Pose; i: number; j: number; e: number; label: string }

export function sample(frames: Pose[], time: number): Sample {
  const total = cycleLength(frames);
  let tm = ((time % total) + total) % total;
  let i = 0;
  while (tm >= (frames[i].dur ?? 1.5) && i < frames.length - 1) { tm -= frames[i].dur ?? 1.5; i++; }
  const j = (i + 1) % frames.length;
  const e = ease(tm / (frames[i].dur ?? 1.5));
  const a = frames[i], b = frames[j];
  const opt = (x?: V, y?: V): V | undefined => (x && y ? lerpV(x, y, e) : x ?? y);
  const pose: Pose = {
    label: a.label,
    hip: lerpV(a.hip, b.hip, e),
    torso: lerp(a.torso, b.torso, e),
    arch: lerp(a.arch ?? 0, b.arch ?? 0, e),
    head: lerp(a.head ?? 0, b.head ?? 0, e),
    wrist: lerpV(a.wrist, b.wrist, e),
    ankle: lerpV(a.ankle, b.ankle, e),
    foot: lerp(a.foot ?? 90, b.foot ?? 90, e),
    wrist2: opt(a.wrist2, b.wrist2),
    ankle2: opt(a.ankle2, b.ankle2),
    foot2: lerp(a.foot2 ?? a.foot ?? 90, b.foot2 ?? b.foot ?? 90, e),
    act: lerp(a.act ?? 0.5, b.act ?? 0.5, e),
  };
  return { pose, i, j, e, label: e < 0.5 ? a.label : b.label };
}

export function muscleActivation(m: Muscle, s: Sample, frames: Pose[]): number {
  if (m.weights && m.weights.length === frames.length) return lerp(m.weights[s.i], m.weights[s.j], s.e);
  return s.pose.act ?? 0.5;
}
