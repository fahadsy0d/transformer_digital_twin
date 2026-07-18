import { COLORS } from "../lib/colors";
import { formatSecondsAgo } from "../lib/format";

export function StaleBanner({ msSinceUpdate }: { msSinceUpdate: number | null }) {
  return (
    <div
      className="flex items-center gap-3 rounded-lg px-4 py-2.5"
      style={{ backgroundColor: "rgba(229, 72, 77, 0.1)", border: `1px solid ${COLORS.critical}` }}
      role="alert"
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: COLORS.critical }}
        aria-hidden="true"
      />
      <p className="font-mono text-xs" style={{ color: COLORS.critical }}>
        Feed is stale {"—"} last reading received {formatSecondsAgo(msSinceUpdate)}. Values
        below are the last known state, not live.
      </p>
    </div>
  );
}
