"use client";

import { ReactNode, createContext, useCallback, useContext, useEffect, useState } from "react";
import { getToken, signOut, vendorApi, type Summary } from "@/lib/api";

type Ctx = { summary: Summary; emailVerified: boolean; refresh: () => Promise<void> };
const SessionCtx = createContext<Ctx | null>(null);
export const useSession = () => {
  const c = useContext(SessionCtx);
  if (!c) throw new Error("useSession outside SessionProvider");
  return c;
};

/** Renders children only for a signed-in seller; otherwise sends the visitor to /login. Also keeps the seller's status fresh. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const refresh = useCallback(async () => {
    try {
      setSummary(await vendorApi.summary());
    } catch (e) {
      const status = (e as { status?: number })?.status;
      if (status === 401 || status === 403) signOut();
    }
  }, []);
  useEffect(() => {
    if (!getToken()) { window.location.replace("/login"); return; }
    refresh();
  }, [refresh]);
  if (!summary) return <div className="grid min-h-dvh place-items-center text-sm text-slate-500" aria-busy="true">Loading…</div>;
  return <SessionCtx.Provider value={{ summary, emailVerified: summary.emailVerified, refresh }}>{children}</SessionCtx.Provider>;
}
