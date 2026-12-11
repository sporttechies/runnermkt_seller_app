"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { vendorApi, type ReturnRow, type ReturnStatus } from "@/lib/api";
import { ErrorNote, errMsg } from "@/components/modal";
import { RETURN_LABEL, ReturnBadge } from "@/components/return-status";
import { formatDateTime, formatMoney } from "@/lib/format";

const TABS: (ReturnStatus | "")[] = ["", "requested", "approved", "received", "refunded", "rejected"];

function List() {
  const router = useRouter();
  const status = useSearchParams().get("status") || "";
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<ReturnRow[] | null>(null);
  const [pages, setPages] = useState(1);
  const [error, setError] = useState("");
  useEffect(() => { setPage(1); }, [status]);
  useEffect(() => {
    let live = true;
    vendorApi.returns(status, page).then((r) => { if (live) { setRows(r.data); setPages(r.pages); setError(""); } }).catch((e) => live && setError(errMsg(e)));
    return () => { live = false; };
  }, [status, page]);
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">Customers can ask to return items after delivery. Approve or decline each request, mark the items as received, then refund the customer yourself. Your commission on refunded items is given back.</p>
      <div role="tablist" aria-label="Return status" className="app-scroll flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t || "all"} role="tab" aria-selected={status === t} onClick={() => router.replace(t ? `/returns?status=${t}` : "/returns")}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${status === t ? "bg-[#007cc2] text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{t ? RETURN_LABEL[t] : "All"}</button>
        ))}
      </div>
      <ErrorNote message={error} />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="app-scroll overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Reason</th><th className="px-4 py-3">Refund</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(rows ?? []).map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3"><Link href={`/returns/${r.id}`} className="font-semibold text-[#007cc2] hover:underline">{r.orderNumber}</Link><span className="block text-xs text-slate-500">{formatDateTime(r.createdAt)}</span></td>
                  <td className="px-4 py-3">{r.customerName}</td>
                  <td className="px-4 py-3">{r.reasonLabel}</td>
                  <td className="px-4 py-3 font-semibold">{formatMoney(r.refundCents, r.currency)}</td>
                  <td className="px-4 py-3"><ReturnBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows && rows.length === 0 && <p className="py-12 text-center text-sm text-slate-500">No returns here. Requests will appear when a customer asks to return something.</p>}
        {!rows && <p className="py-6 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>}
      </div>
      {pages > 1 && <div className="flex justify-end gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="rounded-lg border border-slate-200 bg-white p-2 disabled:opacity-40"><ChevronLeft className="size-4" /></button><button disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="rounded-lg border border-slate-200 bg-white p-2 disabled:opacity-40"><ChevronRight className="size-4" /></button></div>}
    </div>
  );
}
export default function ReturnsPage() { return <Suspense><List /></Suspense>; }
