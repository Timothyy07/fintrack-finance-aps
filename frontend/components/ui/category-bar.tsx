import { formatIDR } from "@/lib/format";

export function CategoryBar({ label, value, total }: { label: string; value: number; total: number }) {
  const percent = total > 0 ? (value / total) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="truncate text-[11px] text-bone">{label}</span>
        <span className="shrink-0 text-[11px] text-mist">{formatIDR(value)}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-graphite">
        <div className="h-full rounded-full bg-gradient-to-r from-[#ae9357] to-[#fff0cc] transition-all duration-500" style={{ width: `${Math.min(100, percent)}%` }} />
      </div>
      <p className="mt-1 text-right text-[9px] text-ash">{Math.round(percent)}% dari pengeluaran</p>
    </div>
  );
}
