import { COLORS } from "../lib/colors";
import { formatClockTime } from "../lib/format";

interface TooltipEntry {
  name?: string;
  value?: number | string;
  unit?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipEntry[];
  precision?: number;
}

export function ChartTooltip({ active, label, payload, precision = 1 }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div
      className="rounded-lg px-3 py-2 font-mono text-xs shadow-lg"
      style={{ backgroundColor: COLORS.panel, border: `1px solid ${COLORS.divider}` }}
    >
      <p className="mb-1 tracking-wide text-muted">{formatClockTime(label)}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="flex items-center justify-between gap-4 text-ink">
          <span className="text-muted">{entry.name}</span>
          <span className="tabular-nums">
            {typeof entry.value === "number" ? entry.value.toFixed(precision) : entry.value}
            {entry.unit ? ` ${entry.unit}` : ""}
          </span>
        </p>
      ))}
    </div>
  );
}
