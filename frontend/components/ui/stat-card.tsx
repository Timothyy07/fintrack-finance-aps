import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string;
  icon: LucideIcon;
  hint: string;
  accent?: boolean;
};

export function StatCard({ label, value, icon: Icon, hint, accent = false }: StatCardProps) {
  return (
    <article className="surface min-w-0 p-4 transition-colors hover:border-[#33343b] sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-fog sm:text-[12px]">{label}</span>
        <Icon size={15} className={accent ? "text-copper" : "text-ash"} strokeWidth={1.6} />
      </div>
      <p className="mt-5 break-words text-[clamp(20px,2vw,28px)] font-medium tracking-[-.045em] text-white">{value}</p>
      <p className="mt-2 line-clamp-1 text-[10px] text-ash">{hint}</p>
    </article>
  );
}
