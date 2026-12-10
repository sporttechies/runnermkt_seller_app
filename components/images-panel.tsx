"use client";

import { useRef, useState } from "react";
import { ImagePlus, Star, Trash2 } from "lucide-react";
import { vendorApi, type Product } from "@/lib/api";
import { photoToDataUrl } from "@/lib/image";
import { ErrorNote, errMsg, ghostBtn } from "@/components/modal";

const MAX = 8;

export function ImagesPanel({ product, disabled, onChange }: { product: Product; disabled: boolean; onChange: (p: Product) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function run(label: string, fn: () => Promise<Product>) {
    setBusy(label); setError("");
    try { onChange(await fn()); } catch (e) { setError(errMsg(e)); } finally { setBusy(""); }
  }
  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy("upload"); setError("");
    try {
      let latest = product;
      for (const file of Array.from(files).slice(0, MAX - product.images.length)) latest = await vendorApi.addImage(product.id, await photoToDataUrl(file));
      onChange(latest);
    } catch (e) { setError(errMsg(e)); } finally { setBusy(""); if (fileRef.current) fileRef.current.value = ""; }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold">Photos <span className="font-normal text-slate-400">({product.images.length}/{MAX})</span></h2>
        {!disabled && product.images.length < MAX && (
          <>
            <button type="button" onClick={() => fileRef.current?.click()} disabled={!!busy} className={`${ghostBtn} inline-flex items-center gap-2`}><ImagePlus className="size-4" />{busy === "upload" ? "Uploading…" : "Add photos"}</button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
          </>
        )}
      </div>
      <p className="text-xs text-slate-500">The first photo is the cover shown in the store. Use clear, well-lit pictures on a plain background.</p>
      <ErrorNote message={error} />
      {product.images.length === 0 ? <p className="rounded-xl bg-slate-50 py-8 text-center text-sm text-slate-500">No photos yet. You need at least one to submit.</p> : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {product.images.map((img, i) => (
            <li key={img.id} className="group relative overflow-hidden rounded-xl border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.alt ?? product.name} className="aspect-square w-full bg-white object-contain" />
              {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-[#d0ee27] px-2 py-0.5 text-[10px] font-bold text-[#102331]">Cover</span>}
              {!disabled && (
                <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent p-2">
                  {i !== 0 && <button type="button" disabled={!!busy} onClick={() => run("cover", () => vendorApi.coverImage(product.id, img.id))} aria-label="Make cover photo" className="rounded-lg bg-white/90 p-1.5 text-slate-700 hover:bg-white"><Star className="size-4" /></button>}
                  <button type="button" disabled={!!busy} onClick={() => confirm("Remove this photo?") && run("remove", () => vendorApi.deleteImage(product.id, img.id))} aria-label="Remove photo" className="rounded-lg bg-white/90 p-1.5 text-red-600 hover:bg-white"><Trash2 className="size-4" /></button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
