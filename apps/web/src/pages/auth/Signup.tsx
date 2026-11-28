import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { Button, Card, ErrorNote, Page, TextField } from "../../components/ui";

export default function Signup() {
  const nav = useNavigate(); const { setUser } = useAuth();
  const [f, setF] = useState({ name: "", email: "", password: "", dob: "" });
  const [accept, setAccept] = useState(false);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [pending, setPending] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const r = await api("/auth/signup", { body: { ...f, acceptTerms: accept } });
      if (r.pending) setPending(true); else { setUser(r.user); nav("/app/onboarding"); }
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  if (pending) return <Page><Card><h1 className="font-display text-4xl font-extrabold uppercase">Check your email</h1><p className="mt-3 text-muted">If this email can be registered, we've sent instructions to it. If you already have an account, <Link to="/login" className="text-amber underline">log in</Link>.</p></Card></Page>;

  return (
    <Page>
      <h1 className="font-display text-5xl font-extrabold uppercase">Start your <span className="text-brand">transformation</span></h1>
      <Card className="mt-6">
        <form onSubmit={submit} className="space-y-4">
          <ErrorNote>{err}</ErrorNote>
          <TextField label="Name" autoComplete="name" required value={f.name} onChange={set("name")} />
          <TextField label="Email" type="email" autoComplete="email" required value={f.email} onChange={set("email")} />
          <TextField label="Password" type="password" autoComplete="new-password" required minLength={10} value={f.password} onChange={set("password")} hint="At least 10 characters with letters and a number." />
          <TextField label="Date of birth" type="date" required value={f.dob} onChange={set("dob")} hint="FitFreakAI is for adults (18+)." />
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" required checked={accept} onChange={(e) => setAccept(e.target.checked)} className="mt-1 accent-brand" />
            <span>I am 18 or older and accept the <Link className="text-amber underline" target="_blank" to="/legal/terms">Terms</Link> and <Link className="text-amber underline" target="_blank" to="/legal/privacy">Privacy Policy</Link>.</span></label>
          <Button busy={busy} className="w-full">Create account</Button>
        </form>
      </Card>
      <p className="mt-6 text-center text-sm text-muted">Already a member? <Link to="/login" className="text-amber underline">Log in</Link> · or use your <Link to="/login" className="text-amber underline">mobile number</Link></p>
    </Page>
  );
}
