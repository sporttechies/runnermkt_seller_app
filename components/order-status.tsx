import type { OrderStatus } from "@/lib/api";

export const ORDER_LABEL: Record<OrderStatus, string> = { pending: "New", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
const TONE: Record<OrderStatus, string> = { pending: "bg-[#fff4dc] text-[#a36a00]", confirmed: "bg-sky-50 text-sky-700", shipped: "bg-indigo-50 text-indigo-700", delivered: "bg-[#e6f4ec] text-[#17633e]", cancelled: "bg-slate-100 text-slate-600" };

export function OrderBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[status]}`}>{ORDER_LABEL[status]}</span>;
}
