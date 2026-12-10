"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { vendorApi, type StockRow } from "@/lib/api";
import { ErrorNote, Notice, errMsg, ghostBtn, inputCls } from "@/components/modal";
import { StockBadge } from "@/components/status";
import { useSession } from "@/components/session";

export default function StockPage() {
  const { summary, refresh } = useSession();
  const [rows, setRows] = useState<StockRow[] | null>(null);
  const [low, setLow] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const canEdit = summary.seller.status === "approved";

  const load = useCallback(() => vendorApi.stock(low).then(setRows).catch((e) => setError(errMsg(e))), [low]);
  useEffect(() => { load(); }, [load]);

  async function save(r: StockRow, mode: "set" | "add", text: string) {
    const quantity = Number(text);
    if (text.trim() === "" || !Number.isInteger(quantity)) return setError("Enter a whole number.");
    setBusy(r.id); setError(""); setNotice("");
    try {
      await vendorApi.adjustStock(r.productId, r.id, { mode, quantity });
      setNotice(`${r.productName} · ${r.label} updated.`);
      await Promise.all([load(), refresh()]);
    } catch (e) { setError(errMsg(e)); } finally { setBusy(""); }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">Keep your counts up to date so customers never order what you don&apos;t have.</p>
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="size-4 accent-[#007cc2]" checked={low} onChange={(e) => setLow(e.target.checked)} />Low or out of stock only</label>
      </div>
      <ErrorNote message={error} />
      <Notice message={notice} />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="app-scroll overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Stock</th>{canEdit && <th className="px-4 py-3">Change</th>}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(rows ?? []).map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3"><Link href={`/products/${r.productId}`} className="block font-semibold text-[#007cc2] hover:underline">{r.productName}</Link><span className="text-xs text-slate-500">{r.label}{r.sku && ` · ${r.sku}`}</span></td>
                  <td className="px-4 py-3"><StockBadge stock={r.stock} low={r.lowStock} tracked={r.trackStock} /></td>
                  {canEdit && (
                    <td className="px-4 py-3">
                      {r.trackStock ? <Adjust busy={busy === r.id} onSave={(mode, v) => save(r, mode, v)} /> : <span className="text-xs text-slate-400">Stock isn&apos;t counted</span>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows && rows.length === 0 && <p className="py-12 text-center text-sm text-slate-500">{low ? "Nothing is running low." : "No products with stock to show yet."}</p>}
        {!rows && <p className="py-6 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>}
      </div>
    </div>
  );
}

function Adjust({ busy, onSave }: { busy: boolean; onSave: (mode: "set" | "add", value: string) => void }) {
  const [v, setV] = useState("");
  const go = (mode: "set" | "add") => { onSave(mode, v); setV(""); };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input value={v} onChange={(e) => setV(e.target.value)} inputMode="numeric" aria-label="Quantity" placeholder="0" className={`${inputCls} !mt-0 !h-9 w-24`} />
      <button disabled={busy} onClick={() => go("add")} className={ghostBtn}>Add / remove</button>
      <button disabled={busy} onClick={() => go("set")} className={ghostBtn}>Set to</button>
    </div>
  );
}
