import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "./api";

export interface User { id: string; email: string | null; phone: string | null; name: string | null; emailVerified: boolean; onboardingStep: number; onboardingDone: boolean }
interface Ctx { user: User | null; loading: boolean; setUser: (u: User | null) => void; refresh: () => Promise<void>; logout: () => Promise<void> }

const AuthCtx = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try { setUser((await api<{ user: User }>("/auth/me")).user); } catch { setUser(null); }
  }, []);
  useEffect(() => { refresh().finally(() => setLoading(false)); }, [refresh]);
  const logout = async () => { await api("/auth/logout", { method: "POST", body: {} }).catch(() => {}); setUser(null); };
  return <AuthCtx.Provider value={{ user, loading, setUser, refresh, logout }}>{children}</AuthCtx.Provider>;
}
