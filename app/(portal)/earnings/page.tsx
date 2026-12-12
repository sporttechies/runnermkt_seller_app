"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { vendorApi, type Earnings, type LedgerEntry } from "@/lib/api";
import { ErrorNote, errMsg } from "@/components/modal";
import { formatDateTime, formatMoney } from "@/lib/format";

const KIND: Record<LedgerEntry["kind"], string> = { commission: "Commission (older order)", payment_in: "You paid RunnerMKT", payment_out: "RunnerMKT paid you", adjustment: "Adjustment", coupon: "Coupon paid by RunnerMKT", return: "Return adjustment", sale: "Sale (RunnerMKT owes you)" };

export default function EarningsPage() {
  const [page, setPage] = useState(1);
  const [d, setD] = useState<Earnings | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { let live = true; vendorApi.earnings(page).then((r) => live && setD(r)).catch((e) => live && setError(errMsg(e))); return () => { live = false; }; }, [page]);

  if (error) return <ErrorNote message={error} />;
  if (!d) return <p className="py-10 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>;
  const s = d.summary, cur = "KES";
  const owes = s.balanceCents < 0, settled = s.balanceCents === 0;
  return (
    <div className="space-y-6">
      <section className={`rounded-2xl border p-6 ${owes ? "border-[#f1dfae] bg-[#fff9e8]" : "border-slate-200 bg-white"}`}>
        <p className="text-sm text-slate-600">{settled ? "Your account with RunnerMKT" : owes ? "You owe RunnerMKT" : "RunnerMKT owes you"}</p>
        <p className="mt-1 text-4xl font-extrabold tracking-tight">{settled ? "All settled" : formatMoney(Math.abs(s.balanceCents), cur)}</p>
        {owes && <p className="mt-3 max-w-2xl text-sm text-slate-600">This balance is left over from older orders. Please settle it with the RunnerMKT team, who will record it here.</p>}
        {!owes && !settled && <p className="mt-3 max-w-2xl text-sm text-slate-600">RunnerMKT collects the payment from customers and pays you the items less our commission ({d.commissionPercent}%) once each order is delivered. The team records every payout here.</p>}
      </section>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Delivered orders", String(s.deliveredOrders)],
          ["Sales (items)", formatMoney(s.salesCents, cur)],
          ["Commission", formatMoney(s.commissionCents, cur)],
          ["Yours after commission", formatMoney(s.netCents, cur)],
        ].map(([l, v]) => <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">{l}</p><p className="mt-1 text-2xl font-bold">{v}</p></div>)}
      </div>
      {s.openOrders > 0 && <p className="text-sm text-slate-600"><Link href="/orders" className="font-semibold text-[#007cc2] hover:underline">{s.openOrders} order{s.openOrders === 1 ? "" : "s"} in progress</Link> worth {formatMoney(s.openValueCents, cur)} in items. Your share is added when each is delivered.</p>}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <h2 className="border-b border-slate-100 px-5 py-4 font-bold">Account history</h2>
        <div className="app-scroll overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">What</th><th className="px-5 py-3 text-right">Amount</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {d.entries.map((e) => (
                <tr key={e.id}>
                  <td className="px-5 py-3 text-slate-500">{formatDateTime(e.createdAt)}</td>
                  <td className="px-5 py-3"><span className="font-semibold">{KIND[e.kind]}</span>{e.orderNumber && <span className="text-slate-500"> · {e.orderNumber}</span>}{(e.note || e.reference) && <span className="block text-xs text-slate-500">{[e.reference, e.note].filter(Boolean).join(" · ")}</span>}</td>
                  <td className={`px-5 py-3 text-right font-semibold ${e.amountCents < 0 ? "text-red-600" : "text-[#17633e]"}`}>{e.amountCents < 0 ? "-" : "+"}{formatMoney(Math.abs(e.amountCents), cur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {d.entries.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Nothing yet. Entries appear when orders are delivered and when payments are recorded.</p>}
      </section>
      {d.pages > 1 && <div className="flex items-center justify-between text-sm text-slate-500"><span>Page {page} of {d.pages}</span><span className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="rounded-lg border border-slate-200 bg-white p-2 disabled:opacity-40"><ChevronLeft className="size-4" /></button><button disabled={page >= d.pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="rounded-lg border border-slate-200 bg-white p-2 disabled:opacity-40"><ChevronRight className="size-4" /></button></span></div>}
    </div>
  );
}
