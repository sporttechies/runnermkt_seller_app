"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { vendorApi, type ProductRow, type ProductStatus } from "@/lib/api";
import { ErrorNote, errMsg, primaryBtn } from "@/components/modal";
import { ProductStatusBadge, STATUS_LABELS } from "@/components/status";
import { useSession } from "@/components/session";
import { formatMoney } from "@/lib/format";

const TABS: ProductStatus[] = ["draft", "pending_review", "published", "archived"];

function List() {
  const router = useRouter();
  const params = useSearchParams();
  const { summary } = useSession();
  const status = params.get("status") || "";
  const q = params.get("q") || "";
  const [search, setSearch] = useState(q);
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [counts, setCounts] = useState<Partial<Record<ProductStatus, number>>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadId = useRef(0);

  const setFilter = useCallback((patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    router.replace(`/products${next.toString() ? `?${next}` : ""}`);
  }, [params, router]);
  useEffect(() => setSearch(q), [q]);
  useEffect(() => {
    if (search.trim() === q) return;
    const t = setTimeout(() => setFilter({ q: search.trim() }), 400);
    return () => clearTimeout(t);
  }, [search, q, setFilter]);
  useEffect(() => {
    const id = ++loadId.current;
    setLoading(true);
    vendorApi.products({ status, q })
      .then((r) => { if (id === loadId.current) { setRows(r.data); setCounts(r.counts); setError(""); } })
      .catch((e) => id === loadId.current && setError(errMsg(e)))
      .finally(() => id === loadId.current && setLoading(false));
  }, [status, q]);

  const all = TABS.reduce((n, t) => n + (counts[t] ?? 0), 0);
  const pill = (active: boolean) => `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${active ? "bg-[#007cc2] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="app-scroll flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setFilter({ status: "" })} aria-pressed={status === ""} className={pill(status === "")}>All <span className="opacity-70">{all}</span></button>
          {TABS.map((t) => <button key={t} onClick={() => setFilter({ status: t })} aria-pressed={status === t} className={pill(status === t)}>{STATUS_LABELS[t]} <span className="opacity-70">{counts[t] ?? 0}</span></button>)}
        </div>
        {summary.seller.status === "approved" && <Link href="/products/new" className={`${primaryBtn} inline-flex items-center gap-2`}><Plus className="size-4" />New product</Link>}
      </div>
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" placeholder="Name or brand"
          className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-[#007cc2] focus:ring-4 focus:ring-[#007cc2]/15" />
      </div>
      <ErrorNote message={error} />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((p) => (
          <li key={p.id}>
            <Link href={`/products/${p.id}`} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition hover:border-[#007cc2]/40">
              {p.imageUrl
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={p.imageUrl} alt="" className="size-20 shrink-0 rounded-xl border border-slate-200 bg-white object-contain" />
                : <span className="grid size-20 shrink-0 place-items-center rounded-xl bg-slate-100 text-xs text-slate-400">No photo</span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{p.name}</span>
                <span className="block truncate text-xs text-slate-500">{p.categoryName ?? "No category"} · {p.variantCount} option{p.variantCount === 1 ? "" : "s"}</span>
                <span className="mt-1 block text-sm">{p.priceFromCents ? `From ${formatMoney(p.priceFromCents, p.currency)}` : <span className="text-slate-400">No price yet</span>}</span>
                <span className="mt-1.5 block"><ProductStatusBadge status={p.status} /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!loading && rows.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">{all === 0 ? "You haven't added any products yet." : "No products match."}</p>}
      {loading && <p className="text-center text-sm text-slate-500" aria-busy="true">Loading…</p>}
    </div>
  );
}

export default function ProductsPage() {
  return <Suspense fallback={null}><List /></Suspense>;
}
