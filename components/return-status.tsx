import type { ReturnStatus } from "@/lib/api";

export const RETURN_LABEL: Record<ReturnStatus, string> = { requested: "New request", approved: "Approved", rejected: "Declined", received: "Items received", refunded: "Refunded" };
const TONE: Record<ReturnStatus, string> = { requested: "bg-[#fff4dc] text-[#a36a00]", approved: "bg-sky-50 text-sky-700", rejected: "bg-slate-100 text-slate-600", received: "bg-indigo-50 text-indigo-700", refunded: "bg-[#e6f4ec] text-[#17633e]" };
export const ReturnBadge = ({ status }: { status: ReturnStatus }) => <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[status]}`}>{RETURN_LABEL[status]}</span>;
