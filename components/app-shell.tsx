"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gem, LayoutDashboard, LogOut, Menu, Package, RotateCcw, ShoppingBag, Star, Wallet, UserCog, Warehouse, QrCode, X, type LucideIcon, BadgeCheck } from "lucide-react";
import { signOut, vendorApi, type SellerStatus } from "@/lib/api";
import { useSession } from "./session";

const NAV: { label: string; href: string; icon: LucideIcon; title: string }[] = [
  { label: "Overview", href: "/", icon: LayoutDashboard, title: "Overview" },
  { label: "Orders", href: "/orders", icon: ShoppingBag, title: "Orders" },
  { label: "Custom pieces", href: "/custom", icon: Gem, title: "Custom pieces" },
  { label: "Returns", href: "/returns", icon: RotateCcw, title: "Returns" },
  { label: "Reviews", href: "/reviews", icon: Star, title: "Reviews" },
  { label: "Products", href: "/products", icon: Package, title: "Products" },
  { label: "Stock", href: "/stock", icon: Warehouse, title: "Stock" },
  { label: "Earnings", href: "/earnings", icon: Wallet, title: "Earnings" },
  { label: "Get verified", href: "/verification", icon: BadgeCheck, title: "Get verified" },
  { label: "My sticker", href: "/sticker", icon: QrCode, title: "My shop sticker" },
  { label: "My business", href: "/profile", icon: UserCog, title: "My business" },
];
const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { summary, emailVerified, refresh } = useSession();
  const [open, setOpen] = useState(false);
  const v = summary.seller;

  useEffect(() => { refresh(); }, [pathname, refresh]);
  useEffect(() => setOpen(false), [pathname]);

  const title = pathname.startsWith("/orders/") ? "Order" : pathname.startsWith("/returns/") ? "Return" : pathname.startsWith("/custom/") ? "Custom piece" : pathname.startsWith("/products/") ? "Product" : (NAV.find((n) => isActive(pathname, n.href))?.title ?? "Seller app");
  const badge = (href: string) => (href === "/stock" ? summary.lowStock : href === "/orders" ? summary.orders?.pending ?? 0 : href === "/returns" ? summary.openReturns ?? 0 : 0);

  return (
    <div className="min-h-dvh bg-[#f7f9fb] text-[#0a0b0d]">
      <div onClick={() => setOpen(false)} aria-hidden="true" className={`fixed inset-0 z-40 bg-[#0a0b0d]/40 transition-opacity lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[250px] max-w-[85vw] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${open ? "translate-x-0 shadow-2xl" : "-translate-x-full"}`}>
        <div className="flex h-[72px] items-center justify-between border-b border-slate-100 px-6">
          <Link href="/" className="leading-tight">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="RunnerMKT" className="block h-7 w-auto" />
            <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#17633e]">Seller app</span>
          </Link>
          <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 lg:hidden" aria-label="Close menu"><X className="size-5" /></button>
        </div>
        <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          {NAV.map(({ label, href, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? "bg-[#e8f4fb] text-[#007cc2]" : "text-slate-600 hover:bg-slate-50"}`}>
                <Icon className="size-[18px]" />{label}
                {badge(href) > 0 && <span className="ml-auto rounded-full bg-[#fff4dc] px-2 py-0.5 text-[10px] font-bold text-[#a36a00]">{badge(href)}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <p className="truncate px-3 text-sm font-semibold">{v.name}</p>
          <p className="truncate px-3 text-xs text-slate-400">{v.contactEmail}</p>
          <button onClick={signOut} className="mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"><LogOut className="size-4" />Sign out</button>
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-30 flex h-[72px] items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8 lg:left-[250px]">
        <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-50 lg:hidden" aria-label="Open menu"><Menu className="size-5" /></button>
        <h1 className="truncate text-lg font-bold tracking-tight sm:text-xl">{title}</h1>
      </header>

      <main className="px-4 pb-16 pt-[96px] sm:px-8 lg:pl-[282px]">
        {!emailVerified && <VerifyBanner email={v.contactEmail} />}
        {v.status !== "approved" && <StatusBanner status={v.status} note={v.reviewNote} />}
        {children}
      </main>
    </div>
  );
}

function StatusBanner({ status, note }: { status: SellerStatus; note: string | null }) {
  const text = {
    pending: "Your application is being reviewed. We'll email you as soon as there's a decision. You can complete your business details meanwhile.",
    rejected: "Your application wasn't approved.",
    suspended: "Your seller account is paused. Your products are hidden and you can't make changes until we reinstate it.",
    approved: "",
  }[status];
  return (
    <div role="status" className={`mb-6 rounded-2xl border px-5 py-4 text-sm ${status === "pending" ? "border-[#f1dfae] bg-[#fff9e8] text-[#7a5200]" : "border-red-200 bg-red-50 text-red-800"}`}>
      <p className="font-semibold">{text}</p>
      {note && status !== "pending" && <p className="mt-1">{note}</p>}
    </div>
  );
}

function VerifyBanner({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function resend() {
    setState("sending");
    try { await vendorApi.resendVerification(); setState("sent"); } catch (e) { setState("error"); setMsg(e instanceof Error ? e.message : "Couldn't send"); }
  }
  return (
    <div role="status" className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-[#f1dfae] bg-[#fff9e8] px-5 py-4 text-sm text-[#7a5200]">
      <p className="font-semibold">Please confirm your email address ({email}). You can&apos;t submit products for review until you do.</p>
      {state === "sent" ? <strong>Sent. Check your inbox.</strong> : state === "error" ? <strong>{msg}</strong>
        : <button onClick={resend} disabled={state === "sending"} className="font-bold underline disabled:opacity-60">{state === "sending" ? "Sending…" : "Send the email again"}</button>}
    </div>
  );
}
