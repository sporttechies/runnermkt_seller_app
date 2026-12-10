"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { vendorApi, type OrderDetail } from "@/lib/api";
import { errMsg } from "@/components/modal";
import { OrderBadge } from "@/components/order-status";
import { formatDateTime, formatMoney } from "@/lib/format";

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const [o, setO] = useState<OrderDetail | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { vendorApi.order(id).then(setO).catch((e) => setError(errMsg(e))); }, [id]);

  if (error) return <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><p className="font-semibold">{error}</p><Link href="/orders" className="mt-3 inline-block font-semibold text-[#007cc2] hover:underline">Back to orders</Link></div>;
  if (!o) return <p className="py-10 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>;
  const a = o.shipTo;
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
            <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd>{o.shippingCents ? formatMoney(o.shippingCents, o.currency) : "Free"}</dd></div>
            <div className="flex justify-between text-base font-extrabold"><dt>Collect on delivery</dt><dd>{formatMoney(o.totalCents, o.currency)}</dd></div>
          </dl>
        </section>
        <aside className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <h3 className="font-bold">Deliver to</h3>
            <p className="mt-2 text-slate-700">{a.recipient}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{[a.city, a.region, a.postalCode].filter(Boolean).join(", ")}<br />{a.country}</p>
            <p className="mt-2"><a href={`tel:${a.phone}`} className="font-semibold text-[#007cc2] hover:underline">{a.phone}</a></p>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <h3 className="font-bold">Customer</h3>
            <p className="mt-2 text-slate-700">{o.customer.name}<br /><a href={`tel:${o.customer.phone}`} className="font-semibold text-[#007cc2] hover:underline">{o.customer.phone}</a></p>
            {o.note && <p className="mt-3 rounded-lg bg-[#fff9e8] p-3 text-[#7a5200]"><span className="font-semibold">Note:</span> {o.note}</p>}
          </section>
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Confirming, shipping and marking orders delivered arrives in the next update.</p>
        </aside>
      </div>
    </div>
  );
}
