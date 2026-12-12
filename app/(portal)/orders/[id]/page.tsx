"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { vendorApi, type OrderAction, type OrderDetail } from "@/lib/api";
import { ErrorNote, Modal, Notice, dangerBtn, errMsg, ghostBtn, inputCls, primaryBtn } from "@/components/modal";
import { ORDER_LABEL } from "@/components/order-status";
import { useSession } from "@/components/session";
import { OrderBadge } from "@/components/order-status";
import { formatDateTime, formatMoney } from "@/lib/format";

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const [o, setO] = useState<OrderDetail | null>(null);
  const [error, setError] = useState("");
  const { summary, refresh } = useSession();
  const [dialog, setDialog] = useState<"cancel" | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const canAct = summary.seller.status === "approved";

  async function run(b: OrderAction, done: string) {
    setBusy(true); setActionError(""); setNotice("");
    try { setO(await vendorApi.orderAction(id, b)); setDialog(null); setNotice(done); await refresh(); }
    catch (e) { setActionError(errMsg(e)); }
    setBusy(false);
  }
  useEffect(() => { vendorApi.order(id).then(setO).catch((e) => setError(errMsg(e))); }, [id]);

  if (error) return <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><p className="font-semibold">{error}</p><Link href="/orders" className="mt-3 inline-block font-semibold text-[#007cc2] hover:underline">Back to orders</Link></div>;
  if (!o) return <p className="py-10 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><Link href="/orders" className="text-sm font-semibold text-[#007cc2] hover:underline">← All orders</Link><h2 className="mt-1 text-2xl font-extrabold tracking-tight">Order {o.number}</h2><p className="text-sm text-slate-500">Placed {formatDateTime(o.createdAt)}</p></div>
        <OrderBadge status={o.status} />
      </div>
      {o.status === "cancelled" && <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">Cancelled by the {o.cancelledBy === "customer" ? "customer" : o.cancelledBy === "admin" ? "RunnerMKT team" : "seller"}{o.cancelReason ? `: ${o.cancelReason}` : "."} The stock was put back.</p>}
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-100">
            {o.items.map((i) => (
              <li key={i.id} className="flex gap-4 p-4">
                <span className="size-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {i.imageUrl
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={i.imageUrl} alt="" className="size-full object-contain" />
                    : null}
                </span>
                <div className="min-w-0 flex-1"><p className="font-semibold">{i.name}</p><p className="text-sm text-slate-500">{i.label}{i.sku && ` · ${i.sku}`}</p><p className="text-sm text-slate-500">{formatMoney(i.unitPriceCents, o.currency)} × {i.quantity}</p></div>
                <p className="font-semibold">{formatMoney(i.lineTotalCents, o.currency)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-1.5 border-t border-slate-100 bg-slate-50 p-4 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Items</dt><dd>{formatMoney(o.subtotalCents, o.currency)}</dd></div>
            {o.discountCents > 0 && <div className="flex justify-between"><dt className="text-slate-500">Coupon {o.couponCode} <span className="text-xs">(paid by RunnerMKT)</span></dt><dd>-{formatMoney(o.discountCents, o.currency)}</dd></div>}
            <div className="flex justify-between text-base font-extrabold"><dt>{o.paymentStatus === "paid" ? "Paid to RunnerMKT" : o.paymentMethod === "cod" ? "Customer pays RunnerMKT on delivery" : "Customer will pay RunnerMKT"}</dt><dd>{formatMoney(o.totalCents, o.currency)}</dd></div>
          </dl>
        </section>
        <aside className="space-y-5">
          {o.status === "confirmed" && (
            <section className="rounded-2xl border-2 border-[#007cc2] bg-white p-5 text-sm">
              <h3 className="font-bold">Drop off</h3>
              <p className="mt-2 text-slate-700">Bring these items to RunnerMKT. We pack and deliver them to the customer.</p>
              {o.dropOff && <p className="mt-2 font-semibold">{o.dropOff.name}{o.dropOff.description && <span className="block font-normal text-slate-600">{o.dropOff.description}</span>}</p>}
              <p className="mt-2 text-xs text-slate-500">Quote order {o.number} when you hand them over.</p>
            </section>
          )}
          {o.note && <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm"><p className="rounded-lg bg-[#fff9e8] p-3 text-[#7a5200]"><span className="font-semibold">Note:</span> {o.note}</p></section>}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <h3 className="font-bold">What to do next</h3>
            <Notice message={notice} />
            {!canAct && o.status !== "delivered" && o.status !== "cancelled" && <p className="mt-2 text-slate-500">Your account isn&apos;t active right now, so orders can&apos;t be changed.</p>}
            {canAct && o.status === "pending" && o.paymentMethod !== "cod" && o.paymentStatus === "unpaid" && <p className="mt-2 rounded-lg bg-[#fff4dc] p-3 text-[#a36a00]">The customer hasn&apos;t paid RunnerMKT yet. You can confirm this order as soon as the payment arrives, and we&apos;ll email you.</p>}
            {canAct && o.status === "pending" && (o.paymentMethod === "cod" || o.paymentStatus === "paid") && <><p className="mt-2 text-slate-600">Check you have the items, then confirm. The customer is emailed.</p><div className="mt-3 flex flex-wrap gap-2"><button disabled={busy} onClick={() => run({ action: "confirm" }, "Order confirmed.")} className={primaryBtn}>Confirm order</button><button disabled={busy} onClick={() => { setActionError(""); setDialog("cancel"); }} className={dangerBtn}>Can&apos;t fulfil</button></div></>}
            {canAct && o.status === "confirmed" && <><p className="mt-2 text-slate-600">Bring the items to RunnerMKT (see the Drop off box). We&apos;ll mark them as received.</p><div className="mt-3"><button disabled={busy} onClick={() => { setActionError(""); setDialog("cancel"); }} className={dangerBtn}>Cancel order</button></div></>}
            {(o.status === "received" || o.status === "packed") && <p className="mt-2 text-slate-600">RunnerMKT has your items and is getting them ready for the customer. Nothing to do.</p>}
            {o.status === "out_for_delivery" && <p className="mt-2 text-slate-600">RunnerMKT is on its way to the customer. Nothing to do.</p>}
            {o.status === "delivered" && <p className="mt-2 text-slate-600">Delivered. RunnerMKT owes you <span className="font-semibold">{formatMoney(o.subtotalCents - (o.commissionCents ?? 0), o.currency)}</span>: the items less {formatMoney(o.commissionCents ?? 0, o.currency)} commission ({o.commissionBps / 100}%).</p>}
            {o.status === "cancelled" && <p className="mt-2 text-slate-500">Nothing more to do.</p>}
            {!dialog && <div className="mt-2"><ErrorNote message={actionError} /></div>}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <h3 className="font-bold">History</h3>
            <ol className="mt-3 space-y-3 border-l-2 border-slate-100 pl-4">
              {o.timeline.map((e, i) => <li key={i} className="relative"><span className="absolute -left-[22px] top-1.5 size-2.5 rounded-full bg-[#007cc2]" /><p className="font-semibold">{e.status === "pending" ? "Order placed" : ORDER_LABEL[e.status]}</p><p className="text-xs text-slate-500">{formatDateTime(e.at)}{e.note ? ` · ${e.note}` : ""}</p></li>)}
            </ol>
          </section>
        </aside>
      </div>
      {dialog === "cancel" && <CancelDialog busy={busy} error={actionError} onClose={() => setDialog(null)} onSubmit={(reason) => run({ action: "cancel", reason }, "Order cancelled. The items went back into stock.")} />}
    </div>
  );
}

function CancelDialog({ busy, error, onClose, onSubmit }: { busy: boolean; error: string; onClose: () => void; onSubmit: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  return (
    <Modal title="Cancel this order?" onClose={onClose}>
      <p className="text-sm text-slate-600">The items go back into your stock and the customer is emailed with your reason.</p>
      <label className="mt-3 block text-sm font-semibold">Reason for the customer<input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="e.g. That size is out of stock" className={inputCls} /></label>
      <div className="mt-3"><ErrorNote message={error} /></div>
      <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={onClose} className={ghostBtn}>Keep order</button><button type="button" disabled={busy || reason.trim().length < 3} onClick={() => onSubmit(reason.trim())} className={dangerBtn}>{busy ? "Cancelling…" : "Cancel order"}</button></div>
    </Modal>
  );
}
