"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { vendorApi } from "@/lib/api";
import { errMsg, primaryBtn } from "@/components/modal";

// The link works once; don't let React's dev double-run use it up.
const used = new Set<string>();

function Check() {
  const token = useSearchParams().get("token") ?? "";
  const [state, setState] = useState<"working" | "ok" | "bad">(token ? "working" : "bad");
  const [error, setError] = useState(token ? "" : "This link is incomplete.");
  const started = useRef(false);
  useEffect(() => {
    if (!token || started.current || used.has(token)) return;
    started.current = true; used.add(token);
    vendorApi.verifyEmail(token).then(() => setState("ok")).catch((e) => { setError(errMsg(e)); setState("bad"); });
  }, [token]);
  return (
    <div className="w-full max-w-sm space-y-3 rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      {state === "working" && <p role="status" className="text-slate-500">Confirming your email…</p>}
      {state === "ok" && <><h1 className="text-xl font-bold">Email confirmed</h1><p className="text-sm text-slate-500">Thank you. Your email address is confirmed.</p><Link href="/" className={`${primaryBtn} inline-block`}>Go to the seller app</Link></>}
      {state === "bad" && <><h1 className="text-xl font-bold">We couldn&apos;t confirm that link</h1><p role="alert" className="text-sm text-slate-500">{error}</p><Link href="/" className={`${primaryBtn} inline-block`}>Sign in to get a new link</Link></>}
    </div>
  );
}

export default function VerifyEmailPage() {
  return <main className="grid min-h-dvh place-items-center px-4"><Suspense fallback={null}><Check /></Suspense></main>;
}
