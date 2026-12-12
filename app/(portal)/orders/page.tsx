"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { vendorApi, type OrderRow, type OrderStatus } from "@/lib/api";
import { ErrorNote, errMsg } from "@/components/modal";
import { OrderBadge, ORDER_LABEL } from "@/components/order-status";
import { formatDateTime, formatMoney } from "@/lib/format";

const TABS: (OrderStatus | "")[] = ["", "pending", "confirmed", "received", "packed", "out_for_delivery", "delivered", "cancelled"];

function List() {
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get("status") || "";
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<OrderRow[] | null>(null);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => { setPage(1); }, [status]);
  useEffect(() => {
    let live = true;
    vendorApi.orders({ status, page }).then((r) => { if (live) { setRows(r.data); setPages(r.pages); setTotal(r.total); setError(""); } }).catch((e) => live && setError(errMsg(e)));
    return () => { live = false; };
  }, [status, page]);

  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Order status" className="app-scroll flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t || "all"} role="tab" aria-selected={status === t} onClick={() => router.replace(t ? `/orders?status=${t}` : "/orders")}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${status === t ? "bg-[#007cc2] text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{t ? ORDER_LABEL[t] : "All"}</button>
        ))}
      </div>
      <ErrorNote message={error} />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="app-scroll overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Items</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(rows ?? []).map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3"><Link href={`/orders/${o.id}`} className="font-semibold text-[#007cc2] hover:underline">{o.number}</Link><span className="block text-xs text-slate-500">{formatDateTime(o.createdAt)}</span></td>
                  <td className="px-4 py-3">{o.customerName}</td>
                  <td className="px-4 py-3">{o.itemCount}</td>
                  <td className="px-4 py-3 font-semibold">{formatMoney(o.totalCents, o.currency)}</td>
                  <td className="px-4 py-3"><OrderBadge status={o.status} />{o.status === "pending" && o.paymentMethod !== "cod" && o.paymentStatus === "unpaid" && <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">Awaiting payment</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows && rows.length === 0 && <p className="py-12 text-center text-sm text-slate-500">{status ? "No orders with this status." : "No orders yet. They will appear here as soon as a customer buys from you."}</p>}
        {!rows && <p className="py-6 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>}
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-between text-sm text-slate-500"><span>{total} orders · page {page} of {pages}</span>
          <span className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="rounded-lg border border-slate-200 bg-white p-2 disabled:opacity-40"><ChevronLeft className="size-4" /></button><button disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="rounded-lg border border-slate-200 bg-white p-2 disabled:opacity-40"><ChevronRight className="size-4" /></button></span></div>
      )}
    </div>
  );
}
export default function OrdersPage() { return <Suspense><List /></Suspense>; }
