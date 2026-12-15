type TrendTransaction = { date: string; amount: number; kind: "income" | "expense" };
type Point = { x: number; y: number };

export function getPeriodStartDate(period: string, referenceDate = new Date()) {
  const date = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate(), 12);
  if (period === "1M") date.setDate(date.getDate() - 29);
  else if (period === "3M") date.setDate(date.getDate() - 83);
  else if (period === "6M") {
    const monthStart = new Date(date.getFullYear(), date.getMonth() - 5, 1, 12);
    return `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, "0")}-01`;
  } else {
    const monthStart = new Date(date.getFullYear(), date.getMonth() - 11, 1, 12);
    return `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, "0")}-01`;
  }
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function makeSmoothPath(points: Point[]) {
  if (!points.length) return "";
  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const middleX = (previous.x + current.x) / 2;
    path += ` C ${middleX.toFixed(2)} ${previous.y.toFixed(2)}, ${middleX.toFixed(2)} ${current.y.toFixed(2)}, ${current.x.toFixed(2)} ${current.y.toFixed(2)}`;
  }
  return path;
}

export function LineChart({ period = "1M", compact = false, transactions = [] }: { period?: string; compact?: boolean; transactions?: TrendTransaction[] }) {
  const startDate = getPeriodStartDate(period);
  const now = new Date();
  const start = new Date(`${startDate}T12:00:00`);
  const startOfToday = new Date(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}T12:00:00`);
  const dayMs = 24 * 60 * 60 * 1000;
  const count = period === "1M" ? 30 : period === "3M" ? 12 : period === "6M" ? 6 : 12;
  const mode = period === "1M" ? "day" : period === "3M" ? "week" : "month";
  const buckets = Array.from({ length: count }, () => 0);
  let hasData = false;

  transactions.forEach((transaction) => {
    if (!transaction.date || transaction.date < startDate) return;
    const date = new Date(`${transaction.date}T12:00:00`);
    if (Number.isNaN(date.getTime()) || date > startOfToday) return;
    let index = 0;
    if (mode === "day") index = Math.floor((date.getTime() - start.getTime()) / dayMs);
    else if (mode === "week") index = Math.floor((date.getTime() - start.getTime()) / (7 * dayMs));
    else index = (date.getFullYear() - start.getFullYear()) * 12 + date.getMonth() - start.getMonth();
    if (index < 0 || index >= count) return;
    buckets[index] += transaction.kind === "income" ? transaction.amount : -transaction.amount;
    hasData = true;
  });

  const cumulative = buckets.reduce<number[]>((values, amount) => {
    values.push((values.at(-1) ?? 0) + amount);
    return values;
  }, []);
  const minimum = Math.min(0, ...cumulative);
  const maximum = Math.max(0, ...cumulative);
  const range = maximum - minimum || 1;
  const points: Point[] = cumulative.map((value, index) => ({
    x: (index / Math.max(1, cumulative.length - 1)) * 397,
    y: 126 - ((value - minimum) / range) * 104,
  }));
  const path = makeSmoothPath(points);
  const areaPath = path ? `${path} L 397 148 L 0 148 Z` : "";
  const lastPoint = points.at(-1);

  if (!hasData) {
    return <div className={`flex ${compact ? "h-[104px]" : "h-[188px]"} items-center justify-center rounded-md border border-dashed border-graphite px-4 text-center`}><div><p className="text-[11px] text-mist">Belum ada transaksi pada periode ini</p><p className="mt-1 text-[10px] text-ash">Tambahkan catatan pemasukan atau pengeluaran untuk membentuk grafik.</p></div></div>;
  }

  return (
    <svg viewBox="0 0 400 148" className={`w-full overflow-visible ${compact ? "h-[104px]" : "h-[188px]"}`} role="img" aria-label={`Tren arus bersih berdasarkan transaksi untuk periode ${period}`}>
      <defs>
        <linearGradient id={compact ? "goldLineCompact" : "goldLine"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ae9357" />
          <stop offset="40%" stopColor="#fff0cc" />
          <stop offset="70%" stopColor="#ae9357" />
          <stop offset="100%" stopColor="#bd9d4f" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={compact ? "areaCompact" : "area"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ae9357" stopOpacity=".17" />
          <stop offset="100%" stopColor="#ae9357" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[27, 58, 89, 120].map((y) => <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#1c1d22" strokeDasharray="3 5" />)}
      <path d={areaPath} fill={`url(#${compact ? "areaCompact" : "area"})`} />
      <path d={path} fill="none" stroke={`url(#${compact ? "goldLineCompact" : "goldLine"})`} strokeWidth="2" strokeLinecap="round" className="chart-line" />
      {lastPoint && <circle cx={lastPoint.x} cy={lastPoint.y} r="3.5" fill="#fff0cc" stroke="#ae9357" strokeWidth="2" />}
    </svg>
  );
}
