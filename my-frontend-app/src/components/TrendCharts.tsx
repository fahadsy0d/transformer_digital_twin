import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COLORS } from "../lib/colors";
import { formatAxisTime } from "../lib/format";
import { METRICS } from "../lib/status";
import type { TransformerReading } from "../types";
import { ChartTooltip } from "./ChartTooltip";

const AXIS_TICK = { fontFamily: "var(--font-mono)", fontSize: 11, fill: COLORS.muted };
const AXIS_WIDTH = 40;

interface TrendChartsProps {
  history: TransformerReading[];
}

export function TrendCharts({ history }: TrendChartsProps) {
  return (
    <div className="flex flex-col">
      <div className="mb-1 flex items-baseline justify-between">
        <p className="font-sans text-[11px] font-semibold uppercase tracking-widest text-muted">
          Thermal History
        </p>
        <ChartLegend />
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={history} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={COLORS.divider} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="timestamp" tick={false} axisLine={{ stroke: COLORS.divider }} tickLine={false} />
          <YAxis
            width={AXIS_WIDTH}
            tick={AXIS_TICK}
            axisLine={{ stroke: COLORS.divider }}
            tickLine={false}
            label={{ value: "°C", position: "insideTopLeft", fill: COLORS.muted, fontSize: 11 }}
          />
          <Tooltip content={<ChartTooltip precision={1} />} cursor={{ stroke: COLORS.divider }} />

          <ReferenceLine y={METRICS.top_oil_temp.warning} stroke={COLORS.warning} strokeDasharray="4 4" strokeOpacity={0.6} />
          <ReferenceLine y={METRICS.hot_spot_temp.critical} stroke={COLORS.critical} strokeDasharray="4 4" strokeOpacity={0.6} />

          <Line
            type="monotone"
            dataKey="top_oil_temp"
            name="Top-Oil"
            unit="°C"
            stroke={COLORS.ink}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="hot_spot_temp"
            name="Hot-Spot"
            unit="°C"
            stroke={COLORS.muted}
            strokeWidth={2}
            strokeDasharray="5 3"
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
     <p className="py-4 font-sans text-[11px] font-semibold uppercase tracking-widest text-muted">
          Load Factor
        </p>
      <ResponsiveContainer width="100%" height={110}>
        <LineChart data={history} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
          <CartesianGrid stroke={COLORS.divider} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="timestamp"
            tick={AXIS_TICK}
            axisLine={{ stroke: COLORS.divider }}
            tickLine={false}
            tickFormatter={formatAxisTime}
            minTickGap={32}
          />
          <YAxis
            width={AXIS_WIDTH}
            tick={AXIS_TICK}
            axisLine={{ stroke: COLORS.divider }}
            tickLine={false}
            domain={[0, "dataMax + 0.2"]}
            label={{ value: "×", position: "insideTopLeft", fill: COLORS.muted, fontSize: 11 }}
          />
          <Tooltip content={<ChartTooltip precision={2} />} cursor={{ stroke: COLORS.divider }} />

          <ReferenceLine
            y={METRICS.load_factor.warning}
            stroke={COLORS.warning}
            strokeDasharray="4 4"
            strokeOpacity={0.6}
          />

          <Line
            type="monotone"
            dataKey="load_factor"
            name="Load Factor"
            unit="× rated"
            stroke={COLORS.ink}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function ChartLegend() {
  return (
    <div className="flex items-center gap-4 font-mono text-[11px] text-muted">
      <LegendItem swatch="solid" label="Top-Oil" />
      <LegendItem swatch="dashed" label="Hot-Spot" />
      <span className="hidden items-center gap-1.5 sm:flex">
        <span className="h-px w-3" style={{ backgroundColor: COLORS.warning, opacity: 0.8 }} />
        threshold
      </span>
    </div>
  );
}

function LegendItem({ swatch, label }: { swatch: "solid" | "dashed"; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <svg width="14" height="8" aria-hidden="true">
        <line
          x1="0"
          y1="4"
          x2="14"
          y2="4"
          stroke={swatch === "solid" ? COLORS.ink : COLORS.muted}
          strokeWidth="2"
          strokeDasharray={swatch === "dashed" ? "4 3" : undefined}
        />
      </svg>
      {label}
    </span>
  );
}
