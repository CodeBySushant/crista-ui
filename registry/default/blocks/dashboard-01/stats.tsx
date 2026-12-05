import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { stats } from "@/components/blocks/dashboard-01/data";

function Sparkline({ series, positive }: { series: number[]; positive: boolean }) {
  const w = 96;
  const h = 32;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const points = series.map((v, i) => {
    const x = (i / (series.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * (h - 4) - 2;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn("h-8 w-24", positive ? "text-success" : "text-primary")} aria-hidden="true">
      <polyline points={`0,${h} ${points.join(" ")} ${w},${h}`} fill="currentColor" fillOpacity="0.1" stroke="none" />
      <polyline points={points.join(" ")} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Stats() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => (
        <Card key={s.label} className="gap-3 px-5 py-4">
          <p className="text-sm text-muted-foreground">{s.label}</p>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-2xl font-semibold tracking-[-0.02em] tabular-nums">{s.value}</p>
              <p className={cn("mt-1 text-xs font-medium tabular-nums", s.up ? "text-success" : "text-primary")}>
                {s.change} <span className="font-normal text-muted-foreground">vs last month</span>
              </p>
            </div>
            <Sparkline series={s.series} positive={s.up} />
          </div>
        </Card>
      ))}
    </div>
  );
}
