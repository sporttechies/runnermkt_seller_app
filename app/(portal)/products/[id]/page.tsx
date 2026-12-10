"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { vendorApi, type Product } from "@/lib/api";
import { ErrorNote, Notice, dangerBtn, errMsg, ghostBtn, primaryBtn } from "@/components/modal";
import { ProductStatusBadge } from "@/components/status";
import { ProductForm } from "@/components/product-form";
import { ImagesPanel } from "@/components/images-panel";
import { VariantsPanel } from "@/components/variants-panel";
import { useSession } from "@/components/session";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { summary, refresh } = useSession();
  const [p, setP] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { vendorApi.product(id).then(setP).catch((e) => setError(errMsg(e))); }, [id]);
  const changed = useCallback((next: Product, msg = "") => { setP(next); setNotice(msg); setError(""); refresh(); }, [refresh]);

  async function act(action: "submit" | "withdraw" | "hide" | "restore", msg: string) {
    setBusy(true); setError(""); setNotice("");
    try { changed(await vendorApi.transition(id, action), msg); } catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm("Delete this draft for good?")) return;
    setBusy(true);
    try { await vendorApi.deleteProduct(id); await refresh(); router.replace("/products"); } catch (e) { setError(errMsg(e)); setBusy(false); }
  }

  if (!p) return error ? <ErrorNote message={error} /> : <p className="text-sm text-slate-500" aria-busy="true">Loading…</p>;
  const locked = p.status === "pending_review" || summary.seller.status !== "approved";

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#007cc2] hover:underline"><ArrowLeft className="size-4" />All products</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-bold tracking-tight">{p.name}</h2>
        <ProductStatusBadge status={p.status} />
        {p.featured && <span className="rounded-full bg-[#d0ee27] px-2.5 py-1 text-xs font-bold text-[#102331]">Featured</span>}
        {summary.seller.status === "approved" && (
          <div className="ml-auto flex flex-wrap gap-2">
            {p.status === "draft" && <button disabled={busy} onClick={() => act("submit", "Submitted. Our team will review it and email you.")} className={primaryBtn}>Submit for review</button>}
            {p.status === "pending_review" && <button disabled={busy} onClick={() => act("withdraw", "Withdrawn. It's back in your drafts.")} className={ghostBtn}>Withdraw</button>}
            {p.status === "published" && <button disabled={busy} onClick={() => confirm("Hide this product from the store?") && act("hide", "The product is hidden from the store.")} className={ghostBtn}>Hide from store</button>}
            {p.status === "archived" && <button disabled={busy} onClick={() => act("restore", "Restored to drafts. Submit it again when you're ready.")} className={ghostBtn}>Restore as draft</button>}
            {p.status === "draft" && <button disabled={busy} onClick={remove} className={dangerBtn}>Delete</button>}
          </div>
        )}
      </div>
      <ErrorNote message={error} />
      <Notice message={notice} />
      {p.status === "pending_review" && <p role="status" className="rounded-xl border border-[#f1dfae] bg-[#fff9e8] px-4 py-3 text-sm font-medium text-[#7a5200]">This product is with our team for review, so it can&apos;t be edited. Withdraw it if you need to make changes.</p>}
      {p.reviewNote && p.status !== "published" && p.status !== "pending_review" && <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"><strong>Note from our team:</strong> {p.reviewNote}</p>}
      {!summary.imageStorage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">Photo uploads aren&apos;t available right now. Please contact RunnerMKT support.</p>}

      <ProductForm product={p} disabled={locked} submitLabel="Save details" onSaved={(next) => changed(next, "Saved.")} />
      <ImagesPanel product={p} disabled={locked} onChange={(next) => changed(next)} />
      <VariantsPanel product={p} disabled={locked} onChange={(next) => changed(next)} />
    </div>
  );
}
