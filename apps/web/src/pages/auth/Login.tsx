import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { Button, Card, ErrorNote, Page, TextField } from "../../components/ui";

export default function Login() {
  const [mode, setMode] = useState<"email" | "phone">("email");
  const nav = useNavigate();
  const from = (useLocation().state as any)?.from ?? "/app";
  const { setUser } = useAuth();
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  // email
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  // phone
  const [phone, setPhone] = useState(""); const [code, setCode] = useState(""); const [sent, setSent] = useState(false);
  const [needsProfile, setNeedsProfile] = useState(false); const [name, setName] = useState(""); const [dob, setDob] = useState(""); const [accept, setAccept] = useState(false);

  const run = async (fn: () => Promise<void>) => { setErr(""); setBusy(true); try { await fn(); } catch (e: any) { setErr(e.message); } finally { setBusy(false); } };

  const loginEmail = (e: FormEvent) => { e.preventDefault(); run(async () => { setUser((await api("/auth/login", { body: { email, password } })).user); nav(from); }); };
  const requestOtp = (e: FormEvent) => { e.preventDefault(); run(async () => { await api("/auth/otp/request", { body: { phone } }); setSent(true); }); };
  const verifyOtp = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      const r = await api("/auth/otp/verify", { body: { phone, code, ...(needsProfile ? { name, dob, acceptTerms: accept } : {}) } });
      if (r.needsProfile) { setNeedsProfile(true); return; }
      setUser(r.user); nav(from);
    });
  };

  return (
    <Page>
      <h1 className="font-display text-5xl font-extrabold uppercase">Welcome <span className="text-brand">back</span></h1>
      <Card className="mt-6">
        <div role="tablist" className="mb-6 grid grid-cols-2 rounded-full bg-surface-2 p-1 text-sm font-semibold">
          {(["email", "phone"] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setErr(""); }}
              className={`rounded-full py-2 ${mode === m ? "bg-brand text-black" : "text-muted"}`}>{m === "email" ? "Email" : "Mobile OTP"}</button>
          ))}
        </div>
        <div className="space-y-4">
          <ErrorNote>{err}</ErrorNote>
          {mode === "email" ? (
            <form onSubmit={loginEmail} className="space-y-4">
              <TextField label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              <TextField label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              <div className="text-right text-sm"><Link to="/forgot-password" className="text-amber underline">Forgot password?</Link></div>
              <Button busy={busy} className="w-full">Log in</Button>
            </form>
          ) : !sent ? (
            <form onSubmit={requestOtp} className="space-y-4">
              <TextField label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" required value={phone} onChange={(e) => setPhone(e.target.value)} hint="We'll text you a 6-digit code (+91)." />
              <Button busy={busy} className="w-full">Send code</Button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="space-y-4">
              <TextField label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
              {needsProfile && (<>
                <p className="text-sm text-muted">New here? Tell us a little to create your account.</p>
                <TextField label="Your name" required value={name} onChange={(e) => setName(e.target.value)} />
                <TextField label="Date of birth" type="date" required value={dob} onChange={(e) => setDob(e.target.value)} hint="You must be 18 or older." />
                <label className="flex items-start gap-2 text-sm"><input type="checkbox" required checked={accept} onChange={(e) => setAccept(e.target.checked)} className="mt-1 accent-brand" />
                  <span>I accept the <Link className="text-amber underline" target="_blank" to="/legal/terms">Terms</Link> and <Link className="text-amber underline" target="_blank" to="/legal/privacy">Privacy Policy</Link>.</span></label>
              </>)}
              <Button busy={busy} className="w-full">{needsProfile ? "Create account" : "Verify & log in"}</Button>
              <button type="button" className="w-full text-sm text-muted underline" onClick={() => { setSent(false); setCode(""); setNeedsProfile(false); }}>Use a different number</button>
            </form>
          )}
        </div>
      </Card>
      <p className="mt-6 text-center text-sm text-muted">New to FitFreakAI? <Link to="/signup" className="text-amber underline">Create an account</Link></p>
    </Page>
  );
}
