import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { Button, Card, ErrorNote, TextField } from "../../components/ui";

export default function Account() {
  const { user, setUser } = useAuth(); const nav = useNavigate();
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(""); const [password, setPassword] = useState("");

  const exportData = async () => {
    const d = await api("/profile/export");
    const url = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: "fitfreakai-export.json" }).click(); URL.revokeObjectURL(url);
  };
  const del = async () => {
    setErr("");
    try { await api("/profile/delete-account", { body: { confirm, password: password || undefined } }); setUser(null); nav("/"); }
    catch (e: any) { setErr(e.message); }
  };
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <h1 className="font-display text-5xl font-extrabold uppercase">Account</h1>
      <Card>
        <p className="text-sm text-muted">Signed in as</p><p className="font-semibold">{user?.email ?? user?.phone}</p>
        {user?.email && !user.emailVerified && <Button variant="ghost" className="mt-3" onClick={async () => { await api("/auth/resend-verification", { body: {} }); setMsg("Verification email sent."); }}>Resend verification email</Button>}
        {msg && <p className="mt-2 text-sm text-lime">{msg}</p>}
      </Card>
      <Card>
        <h2 className="font-display text-2xl font-extrabold uppercase">Your data</h2>
        <p className="mt-1 text-sm text-muted">Download everything we hold about you (your right to data portability).</p>
        <Button variant="ghost" className="mt-3" onClick={exportData}>Download my data (JSON)</Button>
      </Card>
      <Card className="border-red-500/40">
        <h2 className="font-display text-2xl font-extrabold uppercase text-red-400">Delete account</h2>
        <p className="mt-1 text-sm text-muted">Permanently deletes your profile, answers and photos. This cannot be undone.</p>
        <div className="mt-4 space-y-3">
          <ErrorNote>{err}</ErrorNote>
          <TextField label='Type "DELETE" to confirm' value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {user?.email && <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />}
          <Button variant="danger" disabled={confirm !== "DELETE"} onClick={del}>Delete my account</Button>
        </div>
      </Card>
    </div>
  );
}
