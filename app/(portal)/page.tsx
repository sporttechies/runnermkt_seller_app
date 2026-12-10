"use client";

import Link from "next/link";
import { CheckCircle2, Circle, Plus } from "lucide-react";
import { primaryBtn } from "@/components/modal";
import { useSession } from "@/components/session";

export default function OverviewPage() {
  const { summary, emailVerified } = useSession();
  const v = summary.seller;
  const steps = [
    { done: true, label: "Application sent", hint: "Our team reviews every application." },
    { done: emailVerified, label: "Confirm your email", hint: "Use the link we emailed you." },
    { done: !!v.payoutDetails, label: "Add your payout details", hint: "Where we send your earnings: bank account or M-Pesa.", href: "/profile" },
    { done: !!v.description, label: "Describe your business", hint: "Shown on your shop page.", href: "/profile" },
    { done: v.status === "approved", label: "Get approved", hint: v.status === "pending" ? "We'll email you as soon as there's a decision." : "" },
  ];
  const left = steps.filter((s) => !s.done).length;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-600">Welcome, {v.name}. Our commission on your sales is <strong>{v.commissionPercent}%</strong>.</p>
        {v.status === "approved" && <Link href="/products/new" className={`${primaryBtn} inline-flex items-center gap-2`}><Plus className="size-4" />New product</Link>}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: "New orders", value: summary.orders?.pending ?? 0, href: "/orders?status=pending", hint: "Waiting for you", hot: (summary.orders?.pending ?? 0) > 0 },
        { label: "Live products", value: summary.products.published ?? 0, href: "/products?status=published", hint: "Visible in the store" },
          { label: "In review", value: summary.products.pending_review ?? 0, href: "/products?status=pending_review", hint: "Waiting for our team" },
          { label: "Drafts", value: summary.products.draft ?? 0, href: "/products?status=draft", hint: "Not submitted yet" },
          { label: "Low on stock", value: summary.lowStock, href: "/stock", hint: "Restock before they run out", hot: summary.lowStock > 0 },
        ].map((t) => (
          <Link key={t.label} href={t.href} className={`rounded-2xl border bg-white p-5 transition hover:border-[#007cc2]/40 ${t.hot ? "border-[#f1dfae]" : "border-slate-200"}`}>
            <p className="text-sm text-slate-500">{t.label}</p>
            <p className="mt-1 text-3xl font-bold">{t.value}</p>
            <p className="mt-1 text-xs text-slate-400">{t.hint}</p>
          </Link>
        ))}
      </div>

      {(v.status === "pending" || left > 0) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold">Getting started</h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {steps.map((s) => (
              <li key={s.label} className="flex items-start gap-3 py-3 text-sm">
                {s.done ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#1c673e]" /> : <Circle className="mt-0.5 size-5 shrink-0 text-slate-300" />}
                <span className="min-w-0 flex-1">
                  <span className={`block font-semibold ${s.done ? "text-slate-500" : ""}`}>{s.label}</span>
                  {!s.done && s.hint && <span className="text-xs text-slate-500">{s.hint}</span>}
                </span>
                {!s.done && s.href && <Link href={s.href} className="shrink-0 font-semibold text-[#007cc2] hover:underline">Do it now</Link>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        <h2 className="mb-2 font-bold text-[#0a0b0d]">How selling works</h2>
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Add products with their variants, prices, stock and photos. Our team checks each one before it goes live.</li>
          <li>When a customer has paid, the order appears in your app. You send it and add the courier tracking number.</li>
          <li>Once the order is delivered, your earnings (the sale less our commission) become ready, and we pay them out to you.</li>
        </ol>
        <p className="mt-3 text-xs text-slate-500">Orders and earnings arrive in the next updates of the seller app.</p>
      </section>
    </div>
  );
}
