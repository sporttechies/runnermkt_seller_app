"use client";

import { FormEvent, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { vendorApi, type Product, type Variant, type VariantInput } from "@/lib/api";
import { formatMoney, fromCents, toCents } from "@/lib/format";
import { ErrorNote, Modal, errMsg, ghostBtn, inputCls, primaryBtn } from "@/components/modal";
import { StockBadge } from "@/components/status";

export function VariantsPanel({ product, disabled, onChange }: { product: Product; disabled: boolean; onChange: (p: Product) => void }) {
  const [editing, setEditing] = useState<Variant | "new" | null>(null);
  const [error, setError] = useState("");

  async function remove(v: Variant) {
    if (!confirm(`Remove “${v.label}”?`)) return;
    setError("");
    try { onChange(await vendorApi.deleteVariant(product.id, v.id)); } catch (e) { setError(errMsg(e)); }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold">Options, prices and stock</h2>
        {!disabled && <button type="button" onClick={() => setEditing("new")} className={`${ghostBtn} inline-flex items-center gap-2`}><Plus className="size-4" />Add option</button>}
      </div>
      <p className="text-xs text-slate-500">An option is one version customers can buy, such as a size and colour (“Black / M”). Each has its own price and stock.</p>
      <ErrorNote message={error} />
      {product.variants.length === 0 ? <p className="rounded-xl bg-slate-50 py-8 text-center text-sm text-slate-500">No options yet. Add at least one to submit.</p> : (
        <div className="app-scroll overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs font-semibold uppercase tracking-wide text-slate-500"><tr><th className="py-2">Option</th><th className="py-2">Price</th><th className="py-2">Stock</th><th className="py-2" /></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {product.variants.map((v) => (
                <tr key={v.id} className={v.active ? "" : "opacity-60"}>
                  <td className="py-2.5"><span className="block font-semibold">{v.label}{!v.active && <span className="ml-2 text-xs font-normal text-slate-500">(off)</span>}</span>{v.sku && <span className="text-xs text-slate-500">SKU {v.sku}</span>}</td>
                  <td className="py-2.5">{formatMoney(v.priceCents, product.currency)}{v.compareAtCents && <span className="ml-1.5 text-xs text-slate-400 line-through">{formatMoney(v.compareAtCents, product.currency)}</span>}</td>
                  <td className="py-2.5"><StockBadge stock={v.stock} low={v.lowStock} tracked={v.trackStock} /></td>
                  <td className="py-2.5 text-right">
                    {!disabled && (
                      <span className="inline-flex gap-1">
                        <button type="button" onClick={() => setEditing(v)} aria-label={`Edit ${v.label}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-50"><Pencil className="size-4" /></button>
                        <button type="button" onClick={() => remove(v)} aria-label={`Remove ${v.label}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="size-4" /></button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <VariantModal product={product} variant={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={(p) => { onChange(p); setEditing(null); }} />}
    </section>
  );
}

function VariantModal({ product, variant, onClose, onSaved }: { product: Product; variant: Variant | null; onClose: () => void; onSaved: (p: Product) => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [track, setTrack] = useState(variant?.trackStock ?? true);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const price = toCents(String(f.get("price")));
    const compare = toCents(String(f.get("compare")));
    if (!price) return setError("Enter a price above zero.");
    const body: VariantInput = {
      label: String(f.get("label") || "").trim(), sku: String(f.get("sku") || "").trim() || null, priceCents: price, compareAtCents: compare || null,
      stock: track ? Math.max(0, Math.floor(Number(f.get("stock") || 0))) : variant?.stock ?? 0, trackStock: track, lowStockThreshold: Math.max(0, Math.floor(Number(f.get("low") || 5))), active: f.get("active") === "on",
    };
    setBusy(true); setError("");
    try { onSaved(variant ? await vendorApi.updateVariant(product.id, variant.id, body) : await vendorApi.addVariant(product.id, body)); } catch (err) { setError(errMsg(err)); setBusy(false); }
  }
  return (
    <Modal title={variant ? "Edit option" : "Add option"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">Name<input name="label" required maxLength={80} defaultValue={variant?.label} placeholder="Black / M" className={inputCls} /></label>
        <div className="grid grid-cols-2 gap-4">
          <label className="block text-sm font-semibold">Price ({product.currency})<input name="price" inputMode="decimal" required defaultValue={fromCents(variant?.priceCents)} className={inputCls} /></label>
          <label className="block text-sm font-semibold">Was price <span className="font-normal text-slate-400">(optional)</span><input name="compare" inputMode="decimal" defaultValue={fromCents(variant?.compareAtCents)} className={inputCls} /></label>
        </div>
        <label className="block text-sm font-semibold">SKU <span className="font-normal text-slate-400">(your own code, optional)</span><input name="sku" maxLength={40} defaultValue={variant?.sku ?? ""} className={inputCls} /></label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4 accent-[#007cc2]" checked={track} onChange={(e) => setTrack(e.target.checked)} />Count stock for this option</label>
        {track && (
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm font-semibold">In stock<input name="stock" type="number" min={0} step={1} defaultValue={variant?.stock ?? 0} className={inputCls} /></label>
            <label className="block text-sm font-semibold">Warn me at<input name="low" type="number" min={0} step={1} defaultValue={variant?.lowStockThreshold ?? 5} className={inputCls} /></label>
          </div>
        )}
        <label className="flex items-center gap-2 text-sm font-semibold"><input name="active" type="checkbox" defaultChecked={variant?.active ?? true} className="size-4 accent-[#007cc2]" />Available to buy</label>
        <ErrorNote message={error} />
        <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className={ghostBtn}>Cancel</button><button disabled={busy} className={primaryBtn}>{busy ? "Saving…" : "Save option"}</button></div>
      </form>
    </Modal>
  );
}
