import type { CustomJobStatus } from "@/lib/api";

export const CUSTOM_LABEL: Record<CustomJobStatus, string> = { with_seller: "Send your price", quoted: "Price sent", confirmed: "Go ahead", in_progress: "Making", ready: "Ready for RunnerMKT", completed: "Done" };
const STYLE: Record<CustomJobStatus, string> = { with_seller: "bg-[#fff4dc] text-[#a36a00]", quoted: "bg-[#f3e8ff] text-[#7e22ce]", confirmed: "bg-[#eaf5ee] text-[#1c673e]", in_progress: "bg-[#e6f3fb] text-[#006ba8]", ready: "bg-[#eaf5ee] text-[#1c673e]", completed: "bg-slate-100 text-slate-600" };
export function CustomBadge({ status }: { status: CustomJobStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STYLE[status]}`}>{CUSTOM_LABEL[status]}</span>;
}
