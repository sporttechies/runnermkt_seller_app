"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { vendorApi, type CustomJob } from "@/lib/api";
import { ErrorNote, Modal, Notice, areaCls, dangerBtn, errMsg, ghostBtn, inputCls, primaryBtn } from "@/components/modal";
import { CustomBadge } from "@/components/custom-status";
import { formatDateTime, formatMoney } from "@/lib/format";

export default function CustomJobPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [j, setJ] = useState<CustomJob | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const [price, setPrice] = useState(""); const [days, setDays] = useState(""); const [qnote, setQnote] = useState("");

  const load = useCallback(() => vendorApi.customRequest(id).then((r) => { setJ(r); setError(""); }).catch((e) => setError(errMsg(e))), [id]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (j?.quote) { setPrice(String(j.quote.priceCents / 100)); setDays(String(j.quote.days)); } else if (j) setDays(String(j.estimatedDays)); }, [j?.id, j?.quote?.priceCents, j?.quote?.days]); // eslint-disable-line react-hooks/exhaustive-deps

  async function sendQuote(e: FormEvent) {
    e.preventDefault();
    const shillings = Number(price.replace(/,/g, ""));
    if (!Number.isFinite(shillings) || shillings < 1) { setActionError("Enter your price for making it, in shillings."); return; }
    setBusy(true); setActionError(""); setNotice("");
    try { await vendorApi.customRequestAct(id, { action: "quote", priceCents: Math.round(shillings * 100), days: Number(days) || 1, note: qnote.trim() || undefined }); setNotice("Your price was sent to RunnerMKT. We will confirm it with the customer and tell you when to start."); setQnote(""); await load(); } catch (x) { setActionError(errMsg(x)); }
    setBusy(false);
  }

  async function act(action: "start" | "ready", done: string) {
    setBusy(true); setActionError(""); setNotice("");
    try { await vendorApi.customRequestAct(id, { action }); setNotice(done); await load(); } catch (e) { setActionError(errMsg(e)); }
    setBusy(false);
  }
  async function decline(e: FormEvent) {
    e.preventDefault();
    if (!reason.trim()) { setActionError("Tell us why you can't make this piece."); return; }
    setBusy(true); setActionError("");
    try { await vendorApi.customRequestAct(id, { action: "decline", note: reason.trim() }); router.replace("/custom"); } catch (x) { setActionError(errMsg(x)); setBusy(false); }
  }

  if (error) return <div className="space-y-4"><ErrorNote message={error} /><Link href="/custom" className="text-sm font-semibold text-[#007cc2] hover:underline">Back to custom pieces</Link></div>;
  if (!j) return <p className="py-6 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>;

  return (
    <div className="space-y-5">
      <Link href="/custom" className="text-sm font-semibold text-[#007cc2] hover:underline">← Custom pieces</Link>
      <Notice message={notice} />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">{j.number}</h2><CustomBadge status={j.status} /></div>
          <div>
            <h3 className="text-sm font-semibold text-slate-500">The design</h3>
            <p className="mt-1 whitespace-pre-wrap break-words text-[15px]">{j.brief}</p>
            {!j.briefIsTranslated && <p className="mt-2 text-xs text-slate-500">This is the customer&apos;s own words and may not be English.</p>}
          </div>
          {j.imageUrl && (
            <a href={j.imageUrl} target="_blank" rel="noreferrer" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={j.imageUrl} alt="Reference picture from the customer" className="max-h-[420px] w-full rounded-xl border border-slate-200 object-contain" />
              <span className="mt-1 block text-xs text-[#007cc2]">Open full size</span>
            </a>
          )}
        </section>
        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <dl className="space-y-2">
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Item</dt><dd className="font-semibold">{j.itemLabel}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Quantity</dt><dd className="font-semibold">{j.quantity}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Days to make</dt><dd className="font-semibold">{j.estimatedDays}</dd></div>
              {j.quote && <div className="flex justify-between gap-3"><dt className="text-slate-500">Your price</dt><dd className="font-semibold">{formatMoney(j.quote.priceCents, "KES")} · {j.quote.days} days</dd></div>}
              {j.assignedAt && <div className="flex justify-between gap-3"><dt className="text-slate-500">Sent to you</dt><dd className="font-semibold">{formatDateTime(j.assignedAt)}</dd></div>}
            </dl>
            {j.note && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-slate-600"><span className="font-semibold">Note from RunnerMKT: </span>{j.note}</p>}
          </section>
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <ErrorNote message={actionError} />
            {(j.status === "with_seller" || j.status === "quoted") && (<>
              <form onSubmit={sendQuote} className="space-y-3">
                <p className="font-semibold">{j.status === "quoted" ? "Your price was sent. You can change it until RunnerMKT confirms." : "How much for making it?"}</p>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block font-semibold">Your price (KES)<input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" required placeholder="e.g. 800" className={inputCls} /></label>
                  <label className="block font-semibold">Days needed<input value={days} onChange={(e) => setDays(e.target.value)} inputMode="numeric" required className={inputCls} /></label>
                </div>
                <label className="block font-semibold">Note <span className="font-normal text-slate-400">(optional)</span><textarea value={qnote} onChange={(e) => setQnote(e.target.value)} rows={2} maxLength={500} className={areaCls} placeholder="Anything RunnerMKT should know about the price" /></label>
                <button disabled={busy} className={`${primaryBtn} w-full`}>{busy ? "Sending…" : j.status === "quoted" ? "Update my price" : "Send my price"}</button>
                <p className="text-slate-500">Quote what you need for the work. RunnerMKT adds its own part and confirms the final price with the customer.</p>
              </form>
              <button disabled={busy} onClick={() => { setReason(""); setActionError(""); setDeclining(true); }} className={`${dangerBtn} w-full`}>I can&apos;t make this</button>
            </>)}
            {j.status === "confirmed" && (<>
              <p className="rounded-xl bg-[#eaf5ee] p-3 text-[#1c673e]">RunnerMKT confirmed the price with the customer. You can start now.</p>
              <button disabled={busy} onClick={() => act("start", "Marked as being made. The customer has been told.")} className={`${primaryBtn} w-full`}>Accept and start making</button>
              <button disabled={busy} onClick={() => { setReason(""); setActionError(""); setDeclining(true); }} className={`${dangerBtn} w-full`}>I can&apos;t make this</button>
            </>)}
            {j.status === "in_progress" && (<>
              <button disabled={busy} onClick={() => act("ready", "Marked ready. RunnerMKT has been told to collect it.")} className={`${primaryBtn} w-full`}>Mark ready</button>
              <p className="text-slate-500">Bring the finished piece to RunnerMKT. We handle delivery.</p>
            </>)}
            {j.status === "ready" && <p className="text-slate-600">Marked ready. Bring the finished piece to RunnerMKT; we handle delivery.</p>}
            {j.status === "completed" && <p className="text-slate-600">This piece has been delivered. Thank you.</p>}
          </section>
        </aside>
      </div>
      {declining && (
        <Modal title="I can't make this" onClose={() => setDeclining(false)}>
          <form onSubmit={decline} className="space-y-4">
            <p className="text-sm text-slate-600">Tell us why, so we can find another maker.</p>
            <ErrorNote message={actionError} />
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={4} required className={areaCls} placeholder="For example: I'm out of the right beads this week." />
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setDeclining(false)} className={ghostBtn}>Cancel</button><button disabled={busy} className={dangerBtn}>{busy ? "Sending…" : "Decline"}</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
