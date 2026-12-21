"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// Registers the service worker and offers an "Install app" prompt (Android/Chrome)
// or a short "Add to Home Screen" hint (iPhone Safari).
export function Pwa() {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    let dismissed = false;
    try { dismissed = localStorage.getItem("rmkt-install-dismissed") === "1"; } catch {}
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone || dismissed) return;

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
    if (isIos) { setIos(true); setHidden(false); }

    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent); setHidden(false); };
    const onInstalled = () => { setEvt(null); setHidden(true); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  function dismiss() {
    setHidden(true);
    try { localStorage.setItem("rmkt-install-dismissed", "1"); } catch {}
  }

  async function install() {
    if (!evt) return;
    await evt.prompt();
    await evt.userChoice.catch(() => null);
    setEvt(null);
    setHidden(true);
  }

  if (hidden || (!evt && !ios)) return null;
  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <img src="/icons/icon-192.png" alt="" className="h-10 w-10 rounded-lg" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold text-slate-900">Install RunnerMKT Seller</p>
        <p className="text-slate-600">{ios ? "Tap Share, then “Add to Home Screen”." : "Open your store faster from your home screen."}</p>
      </div>
      {!ios && (
        <button onClick={install} className="inline-flex items-center gap-1 rounded-lg bg-[#007cc2] px-3 py-2 text-sm font-semibold text-white">
          <Download className="h-4 w-4" /> Install
        </button>
      )}
      <button onClick={dismiss} aria-label="Dismiss" className="rounded-md p-1 text-slate-400 hover:text-slate-700"><X className="h-4 w-4" /></button>
    </div>
  );
}
