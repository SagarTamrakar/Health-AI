import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import Footer from "./Footer";

const STATS = [
  { value: 12, suffix: "+", label: "sports covered" },
  { value: 8, suffix: "", label: "Indian languages planned" },
  { value: 100, suffix: "%", label: "your own AI keys" },
  { value: 14, suffix: "", label: "wellness modules" },
];

const STEPS = [
  { t: "Tell us about you", d: "A guided questionnaire: body, goals, routine, habits, food taste and region." },
  { t: "Get your plan", d: "Workouts and a diet built from foods you actually eat, checked by safety rules." },
  { t: "Track & adapt", d: "Log workouts and meals. Tell the coach what changed and approve a new plan." },
  { t: "See your future self", d: "Optional illustrative projections at milestones, tied to your consistency." },
];

const FEATURES = [
  { i: "🍛", t: "AI diet, Indian-first", d: "Regional cuisines, veg / non-veg / Jain / vegan, fasting days and your budget." },
  { i: "🏋️", t: "Every way to train", d: "Gym, calisthenics, yoga, martial arts, mobility, home or gym." },
  { i: "📈", t: "Tracking & adherence", d: "Streaks, consistency scores and weekly reviews that show what is working." },
  { i: "🧠", t: "Adaptive coach", d: "Injury, travel, a new schedule? Describe it; approve the updated plan." },
  { i: "🪞", t: "Physique projection", d: "Optional, watermarked, illustrative previews. Never a promise of results." },
  { i: "⌚", t: "Wearables", d: "Connect your watch or band for sleep, steps, heart rate and recovery." },
  { i: "👥", t: "Community", d: "Share progress on your terms: private by default, kind by design." },
  { i: "🩺", t: "Find a pro", d: "Verified doctors, dietitians and coaches, matched to your goals." },
  { i: "🏏", t: "Sports performance", d: "Sport-specific training, match-day fuelling and recovery." },
  { i: "🛒", t: "Health store", d: "Gear and products relevant to your plan, with clear labelling." },
  { i: "🔒", t: "Discreet wellness", d: "An optional, private, adults-only section for intimate health education." },
];

const TRUST = [
  ["Your key, your cost", "Bring your own AI provider key. We never bill you for AI usage."],
  ["Encrypted", "Keys and health data are encrypted; keys are never shown again after saving."],
  ["India data residency", "Health data and photos are stored in India by default."],
  ["Export or delete", "Download your data or delete your account and photos any time."],
];

const PLANS = [
  { n: "Free", p: "₹0", f: ["Questionnaire & profile", "1 AI plan (your own key)", "Basic tracking", "Community (when live)"], hl: false },
  { n: "Pro", p: "₹ — /month", f: ["Everything in Free", "Adaptive coach & weekly reviews", "Wearables & recovery insights", "Physique projections", "Sports module"], hl: true },
];

const FAQ = [
  ["Do I have to pay for the AI?", "No. You connect your own key from a supported AI provider, so AI usage is billed by that provider directly to you."],
  ["Is this medical advice?", "No. FitFreakAI offers general fitness and wellness guidance. It does not diagnose or treat conditions. Please consult a doctor, especially if you have a medical condition."],
  ["Are the physique images real predictions?", "No. They are illustrative AI-generated projections, watermarked as such. Real results vary."],
  ["Who can see my photos and data?", "Only you, by default. Photos are stored privately, and nothing is shared unless you choose to post it."],
  ["Is the intimate-wellness section visible to everyone?", "No. It is optional, hidden by default, adults-only, and kept out of marketing and analytics."],
  ["Who can use the app?", "Adults aged 18 and over."],
];

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay }}
    >
      {children}
    </motion.div>
  );
}

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, value, { duration: 1.4, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, value]);
  return <span ref={ref}>{n}{suffix}</span>;
}

function Section({ id, title, kicker, children }: { id?: string; title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-7xl px-4 py-16 sm:py-24" aria-labelledby={id ? `${id}-h` : undefined}>
      <Reveal>
        {kicker && <p className="text-sm font-semibold uppercase tracking-widest text-amber">{kicker}</p>}
        <h2 id={id ? `${id}-h` : undefined} className="mt-1 font-display text-4xl font-extrabold uppercase leading-none sm:text-6xl">{title}</h2>
      </Reveal>
      <div className="mt-10">{children}</div>
    </section>
  );
}

function BeforeAfter() {
  const [pos, setPos] = useState(50);
  const Figure = ({ lean }: { lean: boolean }) => (
    <svg viewBox="0 0 200 300" className="h-full w-full" aria-hidden="true">
      <circle cx="100" cy="50" r="24" fill="currentColor" />
      <path d={lean ? "M60 90 Q100 80 140 90 L128 170 L116 290 H84 L72 170 Z" : "M48 90 Q100 78 152 90 L146 190 L124 290 H76 L54 190 Z"} fill="currentColor" />
    </svg>
  );
  return (
    <div className="mx-auto max-w-md">
      <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-surface-2 to-surface">
        <div className="absolute inset-0 p-8 text-muted/60"><Figure lean={false} /></div>
        <div className="absolute inset-0 p-8 text-brand" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}><Figure lean /></div>
        <div className="absolute inset-y-0 w-0.5 bg-white/80" style={{ left: `${pos}%` }} aria-hidden="true" />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold">Before</span>
        <span className="absolute right-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-black">After</span>
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-[11px] text-muted">Illustrative only · results vary</span>
      </div>
      <label className="mt-4 block text-sm text-muted" htmlFor="ba">Drag to compare</label>
      <input id="ba" type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="w-full accent-brand" />
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto max-w-3xl divide-y divide-line rounded-2xl border border-line bg-surface">
      {FAQ.map(([q, a], i) => (
        <div key={q}>
          <h3>
            <button id={`faq-b-${i}`} aria-expanded={open === i} aria-controls={`faq-p-${i}`} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
              {q}
              <span aria-hidden="true" className={`text-brand transition-transform ${open === i ? "rotate-45" : ""}`}>+</span>
            </button>
          </h3>
          <div id={`faq-p-${i}`} role="region" aria-labelledby={`faq-b-${i}`} hidden={open !== i} className="px-5 pb-4 text-sm leading-relaxed text-muted">{a}</div>
        </div>
      ))}
    </div>
  );
}

function Waitlist() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (email) setDone(true); }} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
      <label htmlFor="wl-email" className="sr-only">Email address</label>
      <input id="wl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="min-w-0 flex-1 rounded-full border border-line bg-surface px-5 py-3 text-sm placeholder:text-muted" />
      <button type="submit" className="btn-brand">Join waitlist</button>
      <p role="status" className="sr-only">{done ? "Thanks, you're on the list." : ""}</p>
      {done && <p aria-hidden="true" className="text-center text-sm text-lime sm:basis-full">Thanks! You're on the list.</p>}
    </form>
  );
}

export default function Landing() {
  const reduce = useReducedMotion();
  return (
    <div className="overflow-x-hidden">
      <main>
        {/* HERO */}
        <section className="relative isolate" aria-labelledby="hero-h">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <motion.div animate={reduce ? undefined : { scale: [1, 1.15, 1] }} transition={{ duration: 9, repeat: Infinity }} className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-brand/25 blur-[120px]" />
            <div className="absolute -right-32 top-40 h-80 w-80 rounded-full bg-amber/10 blur-[110px]" />
          </div>
          <div className="mx-auto flex min-h-[88vh] max-w-5xl flex-col items-center justify-center px-4 py-16 text-center">
            <motion.p initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="rounded-full border border-line bg-surface px-4 py-1 text-xs font-semibold uppercase tracking-widest text-amber">AI fitness &amp; nutrition · Made for India</motion.p>
            <motion.h1 id="hero-h" initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="mt-6 font-display text-6xl font-extrabold uppercase leading-[0.9] sm:text-8xl lg:text-9xl">
              Train smarter.<br /><span className="bg-gradient-to-r from-brand to-amber bg-clip-text text-transparent">Eat like home.</span><br />Become unstoppable.
            </motion.h1>
            <motion.p initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6 max-w-2xl text-lg text-muted">
              Workouts and diet plans built around your body, your routine and the food you grew up on. Tracked, adapted and explained.
            </motion.p>
            <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/signup" className="btn-brand text-center text-lg">Start free</Link>
              <a href="#how" className="rounded-full border border-line px-6 py-3 text-center font-semibold hover:border-brand">See how it works</a>
            </motion.div>
          </div>
        </section>

        {/* STATS */}
        <section aria-label="Highlights" className="border-y border-line bg-surface">
          <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 text-center md:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-5xl font-extrabold text-brand sm:text-6xl"><Counter value={s.value} suffix={s.suffix} /></dd>
                <p className="mt-1 text-sm text-muted" aria-hidden="true">{s.label}</p>
              </div>
            ))}
          </dl>
        </section>

        <Section id="how" kicker="How it works" title="Four steps. One stronger you.">
          <ol className="grid gap-5 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.t}>
                <Reveal delay={i * 0.08} className="h-full rounded-2xl border border-line bg-surface p-6">
                  <span className="font-display text-6xl font-extrabold text-brand/40">0{i + 1}</span>
                  <h3 className="mt-2 text-xl font-bold">{s.t}</h3>
                  <p className="mt-2 text-sm text-muted">{s.d}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="features" kicker="Everything in one place" title="Built for fitness freaks">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <li key={f.t}>
                <Reveal delay={(i % 3) * 0.06} className="group h-full rounded-2xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:border-brand hover:shadow-[0_0_30px_rgba(255,77,28,.2)]">
                  <span className="text-3xl" aria-hidden="true">{f.i}</span>
                  <h3 className="mt-3 text-lg font-bold">{f.t}</h3>
                  <p className="mt-1 text-sm text-muted">{f.d}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Section>

        <Section kicker="Visualise the journey" title="See your future self">
          <Reveal><BeforeAfter /></Reveal>
          <p className="mx-auto mt-4 max-w-md text-center text-xs text-muted">Simplified illustration of the feature. Real projections are optional, watermarked as AI-generated, and never a guarantee.</p>
        </Section>

        <Section id="trust" kicker="Privacy first" title="Your data stays yours">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map(([t, d], i) => (
              <li key={t}>
                <Reveal delay={i * 0.06} className="h-full rounded-2xl border border-line bg-gradient-to-b from-surface-2 to-surface p-6">
                  <h3 className="font-bold text-lime">{t}</h3>
                  <p className="mt-2 text-sm text-muted">{d}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="pricing" kicker="Pricing (indicative)" title="Start free. Go Pro when ready.">
          <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-2">
            {PLANS.map((p) => (
              <Reveal key={p.n} className={`rounded-3xl border p-7 ${p.hl ? "border-brand bg-surface shadow-[0_0_40px_rgba(255,77,28,.2)]" : "border-line bg-surface"}`}>
                <h3 className="font-display text-3xl font-extrabold uppercase">{p.n}</h3>
                <p className="mt-1 text-2xl font-bold text-brand">{p.p}</p>
                <ul className="mt-4 space-y-2 text-sm text-muted">
                  {p.f.map((x) => <li key={x}><span className="text-lime" aria-hidden="true">✓ </span>{x}</li>)}
                </ul>
                <Link to="/signup" className={`mt-6 block text-center ${p.hl ? "btn-brand" : "rounded-full border border-line px-6 py-3 font-semibold hover:border-brand"}`}>{p.hl ? "Get Pro" : "Start free"}</Link>
              </Reveal>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-muted">Prices are placeholders and will be announced before launch. AI usage is billed by your own AI provider.</p>
        </Section>

        <Section id="faq" kicker="Questions" title="FAQ"><Faq /></Section>

        <section className="px-4 pb-20" aria-labelledby="cta-h">
          <Reveal className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br from-brand to-amber p-px">
            <div className="rounded-3xl bg-base px-6 py-14 text-center">
              <h2 id="cta-h" className="font-display text-5xl font-extrabold uppercase sm:text-6xl">Your best shape starts today</h2>
              <p className="mx-auto mt-3 max-w-md text-muted">Create your free account, or join the waitlist for launch news.</p>
              <Link to="/signup" className="btn-brand mt-6 inline-block text-lg">Create free account</Link>
              <Waitlist />
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </div>
  );
}
