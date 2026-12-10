"use client";

import { FormEvent, useRef, useState } from "react";
import { saveToken, vendorApi } from "@/lib/api";
import { photoToDataUrl } from "@/lib/image";
import { ErrorNote, Notice, areaCls, errMsg, ghostBtn, inputCls, primaryBtn } from "@/components/modal";
import { useSession } from "@/components/session";

export default function ProfilePage() {
  const { summary, refresh } = useSession();
  const v = summary.seller;
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwNotice, setPwNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) || "").trim() || null;
    setBusy(true); setError(""); setNotice("");
    try {
      await vendorApi.updateProfile({
        name: String(f.get("name") || "").trim(), contactName: String(f.get("contactName") || "").trim(), contactPhone: s("contactPhone"), description: s("description"),
        country: s("country"), city: s("city"), address: s("address"), websiteUrl: s("websiteUrl"), payoutDetails: s("payoutDetails"),
      });
      setNotice("Saved."); await refresh();
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  }
  async function logo(files: FileList | null) {
    if (!files?.length) return;
    setError(""); setNotice("");
    try { await vendorApi.updateProfile({ logoDataUrl: await photoToDataUrl(files[0], 800, 0.9) }); setNotice("Logo updated."); await refresh(); } catch (err) { setError(errMsg(err)); }
    if (fileRef.current) fileRef.current.value = "";
  }
  async function removeLogo() {
    setError(""); setNotice("");
    try { await vendorApi.updateProfile({ removeLogo: true }); setNotice("Logo removed."); await refresh(); } catch (err) { setError(errMsg(err)); }
  }
  async function password(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setPwError(""); setPwNotice("");
    try {
      const r = await vendorApi.changePassword(String(f.get("current")), String(f.get("next")));
      saveToken(r.token);
      setPwNotice("Password changed. Your other sessions were signed out.");
      form.reset();
    } catch (err) { setPwError(errMsg(err)); }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Business details</h2>
        <div className="flex items-center gap-4">
          {v.logoUrl
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={v.logoUrl} alt="" className="size-16 rounded-xl border border-slate-200 object-cover" />
            : <span className="grid size-16 place-items-center rounded-xl bg-slate-100 text-xs text-slate-400">No logo</span>}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} className={ghostBtn}>{v.logoUrl ? "Change logo" : "Upload logo"}</button>
            {v.logoUrl && <button type="button" onClick={removeLogo} className={ghostBtn}>Remove</button>}
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => logo(e.target.files)} />
          </div>
        </div>
        <label className="block text-sm font-semibold">Business name<input name="name" required minLength={2} defaultValue={v.name} className={inputCls} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Contact name<input name="contactName" required defaultValue={v.contactName} className={inputCls} /></label>
          <label className="block text-sm font-semibold">Phone<input name="contactPhone" defaultValue={v.contactPhone ?? ""} className={inputCls} /></label>
          <label className="block text-sm font-semibold">Country<input name="country" defaultValue={v.country ?? ""} className={inputCls} /></label>
          <label className="block text-sm font-semibold">City<input name="city" defaultValue={v.city ?? ""} className={inputCls} /></label>
        </div>
        <label className="block text-sm font-semibold">Address<input name="address" defaultValue={v.address ?? ""} className={inputCls} /></label>
        <label className="block text-sm font-semibold">Website<input name="websiteUrl" defaultValue={v.websiteUrl ?? ""} placeholder="https://" className={inputCls} /></label>
        <label className="block text-sm font-semibold">About your business <span className="font-normal text-slate-400">(shown on your shop page)</span><textarea name="description" rows={4} defaultValue={v.description ?? ""} className={areaCls} /></label>
        <label className="block text-sm font-semibold">Payout details <span className="font-normal text-slate-400">(where we should send your earnings: bank account or M-Pesa)</span><textarea name="payoutDetails" rows={3} defaultValue={v.payoutDetails ?? ""} className={areaCls} /></label>
        <p className="text-xs text-slate-500">Sign-in email: {v.contactEmail} · Commission: {v.commissionPercent}%</p>
        <ErrorNote message={error} />
        <Notice message={notice} />
        <button disabled={busy} className={primaryBtn}>{busy ? "Saving…" : "Save"}</button>
      </form>

      <form onSubmit={password} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Change password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Current password<input name="current" type="password" required autoComplete="current-password" className={inputCls} /></label>
          <label className="block text-sm font-semibold">New password<input name="next" type="password" required minLength={8} autoComplete="new-password" className={inputCls} /></label>
        </div>
        <ErrorNote message={pwError} />
        <Notice message={pwNotice} />
        <button className={primaryBtn}>Change password</button>
      </form>
    </div>
  );
}
