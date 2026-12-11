"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { vendorApi, type ReviewRow } from "@/lib/api";
import { ErrorNote, Modal, areaCls, errMsg, ghostBtn, primaryBtn } from "@/components/modal";
import { useSession } from "@/components/session";
import { formatDateTime } from "@/lib/format";

const Stars = ({ n }: { n: number }) => <span className="inline-flex" role="img" aria-label={`${n} out of 5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`size-4 ${i <= n ? "fill-[#f5a623] text-[#f5a623]" : "text-slate-300"}`} />)}</span>;

export default function ReviewsPage() {
  const { summary } = useSession();
  const [rows, setRows] = useState<ReviewRow[] | null>(null);
  const [page, setPage] = useState(1); const [pages, setPages] = useState(1);
  const [error, setError] = useState("");
  const [replying, setReplying] = useState<ReviewRow | null>(null);
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false); const [modalError, setModalError] = useState("");
  const canAct = summary.seller.status === "approved";

  const load = () => vendorApi.reviews(page).then((r) => { setRows(r.data); setPages(r.pages); setError(""); }).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send() {
    if (!replying) return;
    setBusy(true); setModalError("");
    try { await vendorApi.replyReview(replying.id, text.trim()); setReplying(null); setText(""); await load(); } catch (e) { setModalError(errMsg(e)); }
    setBusy(false);
  }
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Reviews come from customers who received your products. Your reply is shown publicly under the review.</p>
      <ErrorNote message={error} />
      {!rows && <p className="py-6 text-center text-sm text-slate-500" aria-busy="true">Loading…</p>}
      {rows && rows.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">No reviews yet.</p>}
      <ul className="space-y-3">
        {(rows ?? []).map((r) => (
          <li key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{r.productName}</span><Stars n={r.rating} /></div>
            {r.title && <p className="mt-1 font-semibold">{r.title}</p>}
            {r.body && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{r.body}</p>}
            <p className="mt-2 text-xs text-slate-500">{r.author} · {formatDateTime(r.createdAt)}{r.status === "hidden" && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 font-semibold">Hidden by RunnerMKT</span>}</p>
            {r.reply ? <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm"><span className="font-semibold">Your reply:</span> {r.reply}</p> : null}
            {canAct && <button onClick={() => { setReplying(r); setText(r.reply ?? ""); setModalError(""); }} className="mt-3 text-sm font-semibold text-[#007cc2] hover:underline">{r.reply ? "Edit reply" : "Reply"}</button>}
          </li>
        ))}
      </ul>
      {pages > 1 && <div className="flex justify-end gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="rounded-lg border border-slate-200 bg-white p-2 disabled:opacity-40"><ChevronLeft className="size-4" /></button><button disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="rounded-lg border border-slate-200 bg-white p-2 disabled:opacity-40"><ChevronRight className="size-4" /></button></div>}
      {replying && (
        <Modal title="Reply to this review" onClose={() => setReplying(null)}>
          <p className="text-sm text-slate-600">Be polite and helpful. Everyone can read your reply.</p>
          <label className="mt-3 block text-sm font-semibold">Your reply<textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={4} className={areaCls} /></label>
          <div className="mt-3"><ErrorNote message={modalError} /></div>
          <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setReplying(null)} className={ghostBtn}>Cancel</button><button type="button" disabled={busy} onClick={send} className={primaryBtn}>{busy ? "Posting…" : "Post reply"}</button></div>
        </Modal>
      )}
    </div>
  );
}
