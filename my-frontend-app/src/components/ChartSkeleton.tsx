import { COLORS } from "../lib/colors";

export function ChartSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="mb-1 h-2.5 w-32 animate-pulse rounded bg-divider" />
      <div
        className="motion-safe-shimmer mt-2 h-[220px] animate-pulse rounded-lg"
        style={{ backgroundColor: COLORS.panel, border: `1px solid ${COLORS.divider}` }}
      />
      <div
        className="motion-safe-shimmer mt-2 h-[110px] animate-pulse rounded-lg"
        style={{ backgroundColor: COLORS.panel, border: `1px solid ${COLORS.divider}` }}
      />
    </div>
  );
}
