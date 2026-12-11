"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { vendorApi, type ReturnAction, type ReturnRow } from "@/lib/api";
import { ErrorNote, Modal, Notice, areaCls, dangerBtn, errMsg, ghostBtn, primaryBtn } from "@/components/modal";
import { ReturnBadge } from "@/components/return-status";
import { useSession } from "@/components/session";
import { formatDateTime, formatMoney } from "@/lib/format";

export default function ReturnPage() {
  const { id } = useParams<{ id: string }>();
  const { summary, refresh } = useSession();
  const [r, setR] = useState<ReturnRow | null>(null);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<"approve" | "reject" | null>(null);
  const [note, setNote] = useState(""); const [restock, setRestock] = useState(true);
  const [busy, setBusy] = useState(false); const [actionError, setActionError] = useState(""); const [notice, setNotice] = useState("");
  const canAct = summary.seller.status === "approved";

  const load = () => vendorApi.returnItem(id).then(setR).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function run(b: ReturnAction, done: string) {
    setBusy(true); setActionError(""); setNotice("");
    try { await vendorApi.returnAction(id, b); await load(); setDialog(null); setNote(""); setNotice(done); await refresh(); }
    catch (e) { setActionError(errMsg(e)); }
    setBusy(false);
  }

  if (error) return <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><p className="font-semibold">{error}</p><Link href="/returns" className="mt-3 inline-block font-semibold text-[#007cc2] hover:underline">Back to returns</Link></div>;
  if (!r) return <p className="py-10 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><Link href="/returns" className="text-sm font-semibold text-[#007cc2] hover:underline">← All returns</Link><h2 className="mt-1 text-2xl font-extrabold tracking-tight">Return for order {r.orderNumber}</h2><p className="text-sm text-slate-500">Asked {formatDateTime(r.createdAt)} by {r.customerName}</p></div>
        <ReturnBadge status={r.status} />
      </div>
      <Notice message={notice} />
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold">Items to return</h3>
        <ul className="mt-2 divide-y divide-slate-100 text-sm">{r.items.map((i) => <li key={i.orderItemId} className="flex justify-between gap-3 py-2.5"><span>{i.name} <span className="text-slate-500">({i.label}) × {i.quantity}</span></span><span className="font-semibold">{formatMoney(i.unitPriceCents * i.quantity, r.currency)}</span></li>)}</ul>
        <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Reason</dt><dd className="font-semibold">{r.reasonLabel}</dd></div>
          {r.details && <div><dt className="text-slate-500">Customer says</dt><dd className="mt-0.5">{r.details}</dd></div>}
          {r.responseNote && <div><dt className="text-slate-500">Your note</dt><dd className="mt-0.5">{r.responseNote}</dd></div>}
          <div className="flex justify-between text-base font-extrabold"><dt>Refund to the customer</dt><dd>{formatMoney(r.refundCents, r.currency)}</dd></div>
        </dl>
        <p className="mt-3 text-xs text-slate-500">You pay the refund to the customer yourself. When you mark it as refunded, the commission on these items is credited back to your earnings.</p>
      </section>
      <ErrorNote message={actionError} />
      {canAct && (
        <section className="flex flex-wrap gap-2">
          {r.status === "requested" && <><button onClick={() => { setDialog("approve"); setActionError(""); }} className={primaryBtn}>Approve return</button><button onClick={() => { setDialog("reject"); setActionError(""); }} className={dangerBtn}>Decline</button></>}
          {r.status === "approved" && <div><p className="mb-2 text-sm text-slate-600">When the customer has handed the items back, mark them as received.</p><label className="mb-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} className="size-4 accent-[#007cc2]" />Put the items back in stock</label><button disabled={busy} onClick={() => run({ action: "receive", restock }, "Marked as received.")} className={primaryBtn}>Items received</button></div>}
          {r.status === "received" && <div><p className="mb-2 text-sm text-slate-600">After you have refunded {formatMoney(r.refundCents, r.currency)} to the customer, mark it as refunded.</p><button disabled={busy} onClick={() => run({ action: "refund" }, "Marked as refunded. Your commission on these items was credited back.")} className={primaryBtn}>Mark as refunded</button></div>}
        </section>
      )}
      {dialog && (
        <Modal title={dialog === "approve" ? "Approve this return?" : "Decline this return?"} onClose={() => setDialog(null)}>
          <p className="text-sm text-slate-600">{dialog === "approve" ? "The customer is told to hand the items back. You can add instructions (where, when, who to contact)." : "Please explain why. The customer will see it."}</p>
          <label className="mt-3 block text-sm font-semibold">{dialog === "approve" ? "Instructions (optional)" : "Reason"}<textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={3} className={areaCls} /></label>
          <div className="mt-3"><ErrorNote message={actionError} /></div>
          <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setDialog(null)} className={ghostBtn}>Back</button>
            <button type="button" disabled={busy} onClick={() => run({ action: dialog, note: note.trim() || null }, dialog === "approve" ? "Return approved." : "Return declined.")} className={dialog === "approve" ? primaryBtn : dangerBtn}>{busy ? "Saving…" : dialog === "approve" ? "Approve" : "Decline"}</button></div>
        </Modal>
      )}
    </div>
  );
}
