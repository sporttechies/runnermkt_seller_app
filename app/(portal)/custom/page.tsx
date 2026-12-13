"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { vendorApi, type CustomJob } from "@/lib/api";
import { ErrorNote, errMsg } from "@/components/modal";
import { CustomBadge } from "@/components/custom-status";
import { formatDateTime } from "@/lib/format";

export default function CustomPage() {
  const [rows, setRows] = useState<CustomJob[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    vendorApi.customRequests().then((r) => live && setRows(r)).catch((e) => live && setError(errMsg(e)));
    return () => { live = false; };
  }, []);

  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-slate-600">Custom pieces RunnerMKT has asked you to make. Bring each finished piece to RunnerMKT; we handle delivery.</p>
      <ErrorNote message={error} />
      {!rows && !error && <p className="py-6 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>}
      {rows && rows.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">No custom pieces yet. When RunnerMKT sends you a custom request it will show up here.</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {(rows ?? []).map((j) => (
          <Link key={j.id} href={`/custom/${j.id}`} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#007cc2]">
            {j.imageUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={j.imageUrl} alt="" className="size-16 shrink-0 rounded-xl object-cover" />}
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold text-[#007cc2]">{j.number}</span><CustomBadge status={j.status} /></span>
              <span className="mt-1 block text-sm font-semibold">{j.itemLabel} × {j.quantity}</span>
              <span className="mt-1 line-clamp-2 break-words text-sm text-slate-600">{j.brief}</span>
              <span className="mt-2 block text-xs text-slate-500">Ready in {j.estimatedDays} day{j.estimatedDays === 1 ? "" : "s"}{j.assignedAt ? ` · sent ${formatDateTime(j.assignedAt)}` : ""}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
