import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../lib/auth";
import { Card } from "../../components/ui";

const SOON = ["AI diet plan", "AI workout plan", "Daily tracking", "AI coach", "Physique preview", "Wearables", "Community", "Find a pro", "Sports", "Store"];

export default function Dashboard() {
  const { user } = useAuth();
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
        <Card className="mt-6 border-lime/40">
          <h2 className="font-display text-3xl font-extrabold uppercase text-lime">Profile complete</h2>
          <p className="mt-1 text-muted">Plan generation arrives in the next build phase. Your answers are saved securely and you can edit them any time.</p>
          <Link to="/app/onboarding" className="mt-3 inline-block text-sm text-amber underline">Review or edit answers</Link>
        </Card>
      )}
      <h2 className="mt-10 font-display text-2xl font-extrabold uppercase">Coming up</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {SOON.map((s, i) => <motion.div key={s} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-xl border border-line bg-surface p-4 text-sm text-muted">{s}<span className="mt-1 block text-xs text-amber">Soon</span></motion.div>)}
      </div>
    </div>
  );
}
