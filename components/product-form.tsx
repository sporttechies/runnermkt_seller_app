"use client";

import { FormEvent, useEffect, useState } from "react";
import { vendorApi, type Category, type Product, type ProductInput } from "@/lib/api";
import { CURRENCIES } from "@/lib/format";
import { ErrorNote, areaCls, errMsg, inputCls, primaryBtn } from "@/components/modal";

/** The product's details. Used to create a product and to edit it. */
export function ProductForm({ product, disabled = false, submitLabel, onSaved }: { product?: Product; disabled?: boolean; submitLabel: string; onSaved: (p: Product) => void }) {
  const [cats, setCats] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  useEffect(() => { vendorApi.categories().then(setCats).catch(() => {}); }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) || "").trim() || null;
    const body: ProductInput = {
      name: String(f.get("name") || "").trim(), categoryId: categoryId || null, summary: s("summary"), description: s("description"), brand: s("brand"),
      currency: String(f.get("currency") || "KES"),
      tags: String(f.get("tags") || "").split(",").map((t) => t.trim()).filter(Boolean),
    };
    setBusy(true); setError("");
    try {
      onSaved(product ? await vendorApi.updateProduct(product.id, body) : await vendorApi.createProduct(body));
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-bold">Details</h2>
      <fieldset disabled={disabled} className="space-y-4">
        <label className="block text-sm font-semibold">Product name<input name="name" required minLength={2} maxLength={160} defaultValue={product?.name} className={inputCls} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Category
            <select name="categoryId" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputCls}>
              <option value="">Choose a category</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">Brand <span className="font-normal text-slate-400">(optional)</span><input name="brand" maxLength={80} defaultValue={product?.brand ?? ""} className={inputCls} /></label>
          <label className="block text-sm font-semibold">Currency
            <select name="currency" defaultValue={product?.currency ?? "KES"} className={inputCls}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="block text-sm font-semibold">Tags <span className="font-normal text-slate-400">(comma separated)</span><input name="tags" defaultValue={product?.tags.join(", ") ?? ""} placeholder="running, waterproof" className={inputCls} /></label>
        </div>
        <label className="block text-sm font-semibold">Short summary <span className="font-normal text-slate-400">(one line shown in lists)</span><input name="summary" maxLength={300} defaultValue={product?.summary ?? ""} className={inputCls} /></label>
        <label className="block text-sm font-semibold">Description<textarea name="description" rows={6} maxLength={5000} defaultValue={product?.description ?? ""} className={areaCls} /></label>
      </fieldset>
      <ErrorNote message={error} />
      {!disabled && <button disabled={busy} className={primaryBtn}>{busy ? "Saving…" : submitLabel}</button>}
    </form>
  );
}
