import { COLORS } from "../lib/colors";
import { METRICS, STATUS_COLOR, STATUS_LABEL, getStatus, type MetricKey } from "../lib/status";
import type { Trend } from "../types";
import { TrendArrow } from "./TrendArrow";

interface StatCardProps {
  metric: MetricKey;
  value: number;
  trend: Trend;
}

export function StatCard({ metric, value, trend }: StatCardProps) {
  const config = METRICS[metric];
  const status = getStatus(metric, value);
  const accent = STATUS_COLOR[status];

  return (
    <div
      className="flex flex-col justify-between rounded-xl bg-panel p-4"
      style={{ borderLeft: `4px solid ${accent}`, borderTop: `1px solid ${COLORS.divider}`, borderRight: `1px solid ${COLORS.divider}`, borderBottom: `1px solid ${COLORS.divider}` }}
    >
      <p className="font-sans text-[11px] font-semibold uppercase tracking-widest text-muted">
        {config.label}
      </p>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-mono text-4xl font-semibold tabular-nums text-ink sm:text-[2.75rem]">
          {value.toFixed(config.precision)}
        </span>
        <span className="font-mono text-sm text-muted">{config.unit}</span>
        <span className="ml-auto">
          <TrendArrow trend={trend} />
        </span>
      </div>

      <p
        className="mt-3 font-mono text-[11px] font-semibold uppercase tracking-widest"
        style={{ color: accent }}
      >
        {STATUS_LABEL[status]}
      </p>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div
      className="motion-safe-shimmer flex animate-pulse flex-col justify-between rounded-xl bg-panel p-4"
      style={{ borderLeft: `4px solid ${COLORS.divider}`, borderTop: `1px solid ${COLORS.divider}`, borderRight: `1px solid ${COLORS.divider}`, borderBottom: `1px solid ${COLORS.divider}` }}
    >
      <div className="h-2.5 w-24 rounded bg-divider" />
      <div className="mt-4 h-10 w-28 rounded bg-divider" />
      <div className="mt-4 h-2.5 w-16 rounded bg-divider" />
    </div>
  );
}
