import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../lib/api";
import { Button, Card, ErrorNote, Page, TextField } from "../../components/ui";

export function ForgotPassword() {
  const [email, setEmail] = useState(""); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); await api("/auth/forgot", { body: { email } }).catch(() => {}); setDone(true); setBusy(false); };
  return (
    <Page>
      <h1 className="font-display text-5xl font-extrabold uppercase">Reset <span className="text-brand">password</span></h1>
      <Card className="mt-6">
        {done ? <p className="text-muted">If an account exists for that email, a reset link is on its way. It expires in 30 minutes.</p> : (
          <form onSubmit={submit} className="space-y-4">
            <TextField label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button busy={busy} className="w-full">Send reset link</Button>
          </form>
        )}
      </Card>
      <p className="mt-6 text-center text-sm"><Link to="/login" className="text-amber underline">Back to log in</Link></p>
    </Page>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams(); const nav = useNavigate();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [ok, setOk] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { await api("/auth/reset", { body: { token, password } }); setOk(true); setTimeout(() => nav("/login"), 2000); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <Page>
      <h1 className="font-display text-5xl font-extrabold uppercase">New <span className="text-brand">password</span></h1>
      <Card className="mt-6">
        {ok ? <p className="text-lime">Password updated. Redirecting to log in…</p> : (
          <form onSubmit={submit} className="space-y-4">
            <ErrorNote>{err}</ErrorNote>
            <TextField label="New password" type="password" autoComplete="new-password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} hint="At least 10 characters with letters and a number." />
            <Button busy={busy} className="w-full">Update password</Button>
          </form>
        )}
      </Card>
    </Page>
  );
}

export function VerifyEmail() {
  const [params] = useSearchParams(); const [state, setState] = useState<"working" | "ok" | "bad">("working");
  useEffect(() => { api("/auth/verify-email", { body: { token: params.get("token") ?? "" } }).then(() => setState("ok")).catch(() => setState("bad")); }, [params]);
  return (
    <Page><Card>
      {state === "working" && <p className="text-muted">Verifying…</p>}
      {state === "ok" && <><h1 className="font-display text-4xl font-extrabold uppercase text-lime">Email verified</h1><Link to="/app" className="mt-4 inline-block text-amber underline">Continue to the app</Link></>}
      {state === "bad" && <><h1 className="font-display text-4xl font-extrabold uppercase">Link expired</h1><p className="mt-2 text-muted">Log in and request a new verification email from your account page.</p></>}
    </Card></Page>
  );
}
