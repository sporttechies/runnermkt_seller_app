"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { saveToken, vendorApi } from "@/lib/api";
import { ErrorNote, areaCls, errMsg, inputCls, primaryBtn } from "@/components/modal";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);

  // Sign-ups can be paused from the admin console.
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4100"}/api/public/site-status`)
      .then((r) => r.json()).then((s) => setPaused(s?.registrations?.vendors === false)).catch(() => {});
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) || "").trim() || null;
    setBusy(true);
    setError("");
    try {
      const r = await vendorApi.register({
        businessName: String(f.get("businessName") || "").trim(), contactName: String(f.get("contactName") || "").trim(), email: String(f.get("email") || "").trim(),
        password: String(f.get("password") || ""), phone: s("phone"), description: s("description"), country: s("country"), city: s("city"), address: s("address"),
        websiteUrl: s("websiteUrl"), agreeTerms: true,
      });
      saveToken(r.token);
      window.location.replace("/");
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-4 py-10">
      <form onSubmit={submit} className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo.png" alt="RunnerMKT" className="mb-2 block h-9 w-auto" /><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#17633e]">Seller app</p>
          <h1 className="mt-1 text-2xl font-bold">Apply to sell on RunnerMKT</h1>
          <p className="mt-1 text-sm text-slate-500">Tell us about your business. Our team reviews every application and emails you with a decision.</p>
        </div>
        {paused && <p role="status" className="rounded-xl border border-[#f1dfae] bg-[#fff9e8] px-4 py-3 text-sm font-medium text-[#7a5200]">New seller applications are paused right now. Please check back soon.</p>}
        <label className="block text-sm font-semibold">Business name<input name="businessName" required minLength={2} maxLength={120} className={inputCls} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Your name<input name="contactName" required minLength={2} autoComplete="name" className={inputCls} /></label>
          <label className="block text-sm font-semibold">Phone<input name="phone" autoComplete="tel" className={inputCls} /></label>
          <label className="block text-sm font-semibold">Email<input name="email" type="email" required autoComplete="email" className={inputCls} /></label>
          <label className="block text-sm font-semibold">Password<input name="password" type="password" required minLength={8} autoComplete="new-password" className={inputCls} /></label>
          <label className="block text-sm font-semibold">Country<input name="country" className={inputCls} /></label>
          <label className="block text-sm font-semibold">City<input name="city" className={inputCls} /></label>
        </div>
        <label className="block text-sm font-semibold">Address <span className="font-normal text-slate-400">(optional)</span><input name="address" className={inputCls} /></label>
        <label className="block text-sm font-semibold">Website <span className="font-normal text-slate-400">(optional)</span><input name="websiteUrl" placeholder="https://" className={inputCls} /></label>
        <label className="block text-sm font-semibold">What do you sell?<textarea name="description" rows={4} maxLength={2000} className={areaCls} placeholder="Sports apparel, shoes, equipment, brands, where you ship from…" /></label>
        <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          <input type="checkbox" name="terms" required className="mt-0.5 size-4 shrink-0 rounded border-slate-300" />
          <span>I agree to the seller terms: RunnerMKT collects payment from customers and pays me the sale amount less its commission after the order is delivered. I bring confirmed orders to RunnerMKT for packing and delivery, and keep my stock up to date.</span>
        </label>
        <ErrorNote message={error} />
        <button disabled={busy} className={`${primaryBtn} w-full`}>{busy ? "Sending…" : "Send application"}</button>
        <p className="text-center text-sm text-slate-500">Already applied? <Link href="/login" className="font-semibold text-[#007cc2] hover:underline">Sign in</Link></p>
      </form>
    </main>
  );
}
