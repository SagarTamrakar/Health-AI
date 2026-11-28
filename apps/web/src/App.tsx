import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import Landing from "./pages/marketing/Landing";
import LegalPage from "./pages/legal/LegalPage";
import Docs from "./pages/Docs";
import DocView from "./pages/DocView";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import { ForgotPassword, ResetPassword, VerifyEmail } from "./pages/auth/Recovery";
import Dashboard from "./pages/app/Dashboard";
import Onboarding from "./pages/app/Onboarding";
import Account from "./pages/app/Account";

function Header() {
  const { user, logout } = useAuth(); const nav = useNavigate();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-base/85 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3" aria-label="Main">
        <Link to={user ? "/app" : "/"} className="font-display text-2xl font-extrabold uppercase tracking-wide">FitFreak<span className="text-brand">AI</span></Link>
        <div className="flex items-center gap-4 text-sm font-medium text-muted">
          <NavLink to="/docs" className="hover:text-white">Docs</NavLink>
          {user ? (<>
            <NavLink to="/app/account" className="hover:text-white">Account</NavLink>
            <button onClick={async () => { await logout(); nav("/"); }} className="hover:text-white">Log out</button>
          </>) : (<>
            <NavLink to="/login" className="hover:text-white">Log in</NavLink>
            <Link to="/signup" className="btn-brand !px-4 !py-2 text-sm">Join free</Link>
          </>)}
        </div>
      </nav>
    </header>
  );
}

function Protected() {
  const { user, loading } = useAuth(); const loc = useLocation();
  if (loading) return <p className="p-10 text-center text-muted">Loading…</p>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  return <Outlet />;
}

function GuestOnly() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/app" replace /> : <Outlet />;
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen">
        <Header />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/legal/:slug" element={<LegalPage />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/:slug" element={<DocView />} />
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route element={<Protected />}>
            <Route path="/app" element={<Dashboard />} />
            <Route path="/app/onboarding" element={<Onboarding />} />
            <Route path="/app/account" element={<Account />} />
          </Route>
          <Route path="*" element={<p className="p-10 text-center text-muted">Page not found.</p>} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
