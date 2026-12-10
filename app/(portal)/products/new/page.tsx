"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/components/session";
import { ProductForm } from "@/components/product-form";

export default function NewProductPage() {
  const router = useRouter();
  const { summary } = useSession();
  if (summary.seller.status !== "approved") return <p className="max-w-xl rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">You can add products once your seller account is approved.</p>;
  return (
    <div className="max-w-2xl space-y-4">
      <p className="text-sm text-slate-600">Start with the basics. Next you&apos;ll add photos and options (sizes, colours, prices and stock).</p>
      <ProductForm submitLabel="Create and continue" onSaved={(p) => router.push(`/products/${p.id}`)} />
    </div>
  );
}
