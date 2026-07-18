import { COLORS } from "../lib/colors";
import type { ConnectionState } from "../types";

const CONFIG: Record<ConnectionState, { label: string; color: string; pulse: boolean }> = {
  loading: { label: "Connecting", color: COLORS.muted, pulse: true },
  live: { label: "Live", color: COLORS.normal, pulse: true },
  empty: { label: "No data", color: COLORS.warning, pulse: false },
  stale: { label: "Stale", color: COLORS.critical, pulse: false },
};

interface ConnectionIndicatorProps {
  state: ConnectionState;
  className?: string;
}

export function ConnectionIndicator({ state, className = "" }: ConnectionIndicatorProps) {
  const cfg = CONFIG[state];
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="relative flex h-2 w-2" aria-hidden="true">
        {cfg.pulse && (
          <span
            className="motion-safe-pulse absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
            style={{ backgroundColor: cfg.color }}
          />
        )}
        <span
          className="relative inline-flex h-2 w-2 rounded-full"
          style={{ backgroundColor: cfg.color }}
        />
      </span>
      <span
        className="font-mono text-[11px] font-medium uppercase tracking-widest"
        style={{ color: cfg.color }}
      >
        {cfg.label}
      </span>
    </span>
  );
}
