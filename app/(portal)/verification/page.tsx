"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BadgeCheck, CheckCircle2, Clock, FileUp, XCircle } from "lucide-react";
import { vendorApi, type VerifyDoc, type Verification } from "@/lib/api";
import { ErrorNote, Notice, errMsg, ghostBtn, primaryBtn } from "@/components/modal";

const HELP: Record<string, string> = {
  business_certificate: "A clear scan or photo of the ORIGINAL certificate of registration (not a photocopy). All four corners and the stamp must be visible.",
  kra_pin: "Your KRA PIN certificate, showing the PIN number and the business or owner name.",
};
const MAX = 5 * 1024 * 1024;

function Card({ doc, onUploaded, onError }: { doc: VerifyDoc; onUploaded: (v: Verification) => void; onError: (m: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const locked = doc.status === "accepted";

  async function pick(file: File | undefined) {
    if (!file) return;
    onError("");
    if (file.size > MAX) return onError("That file is too large. Please keep it under 5 MB.");
    setBusy(true);
    try {
      const dataUrl = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file); });
      onUploaded(await vendorApi.uploadDocument(doc.kind, file.name, dataUrl));
    } catch (e) { onError(errMsg(e)); } finally { setBusy(false); if (input.current) input.current.value = ""; }
  }
  const pill = {
    missing: ["Not uploaded", "bg-slate-100 text-slate-600", FileUp],
    submitted: ["Waiting for review", "bg-[#fff4dc] text-[#a36a00]", Clock],
    accepted: ["Accepted", "bg-[#e5f5ec] text-[#0d7a3d]", CheckCircle2],
    rejected: ["Needs another copy", "bg-red-50 text-red-700", XCircle],
  }[doc.status] as [string, string, typeof Clock];
  const Icon = pill[2];
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">{doc.label}</h3>
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${pill[1]}`}><Icon className="size-3.5" />{pill[0]}</span>
      </div>
      <p className="mt-2 text-sm text-slate-600">{HELP[doc.kind]}</p>
      {doc.filename && <p className="mt-2 text-xs text-slate-500">Uploaded: {doc.filename}</p>}
      {doc.status === "rejected" && doc.note && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"><strong>From our team:</strong> {doc.note}</p>}
      {!locked && (
        <div className="mt-3">
          <input ref={input} type="file" accept="application/pdf,image/png,image/jpeg,image/webp" className="sr-only" id={`f-${doc.kind}`} onChange={(e) => pick(e.target.files?.[0])} />
          <label htmlFor={`f-${doc.kind}`} className={`${doc.status === "missing" || doc.status === "rejected" ? primaryBtn : ghostBtn} inline-flex cursor-pointer items-center gap-2 ${busy ? "pointer-events-none opacity-60" : ""}`}>
            <FileUp className="size-4" />{busy ? "Uploading…" : doc.status === "missing" ? "Choose file" : "Replace file"}
          </label>
          <span className="ml-3 text-xs text-slate-500">PDF, JPG or PNG, up to 5 MB</span>
        </div>
      )}
    </div>
  );
}

export default function VerificationPage() {
  const [v, setV] = useState<Verification | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => vendorApi.verification().then(setV).catch((e) => setError(errMsg(e))), []);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold"><BadgeCheck className="size-6 text-[#1d4ed8]" />Get verified</h2>
        <p className="mt-1 text-sm text-slate-600">Verified sellers get a &quot;Verified seller&quot; badge on every product and on their shop page, so shoppers know they are a real, registered business. Send us the two documents below and our team will check them.</p>
      </div>
      <ErrorNote message={error} />
      {v?.verified && <Notice message="You are a verified seller. The badge shows on your products and shop page." />}
      {!v && !error && <p className="text-sm text-slate-500" aria-busy="true">Loading…</p>}
      {v?.documents.map((d) => <Card key={d.kind} doc={d} onUploaded={setV} onError={setError} />)}
      <p className="text-xs text-slate-500">Your documents are private. Only the RunnerMKT team can see them, and they are never shown to shoppers.</p>
    </div>
  );
}
