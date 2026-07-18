import { COLORS } from "../lib/colors";
import type { ConnectionState } from "../types";

export function EmptyState({ connection }: { connection: ConnectionState }) {
  const isUnreachable = connection === "stale";
  return (
    <div
      className="flex flex-col items-center justify-center gap-2 rounded-xl px-6 py-16 text-center"
      style={{ backgroundColor: COLORS.panel, border: `1px solid ${COLORS.divider}` }}
    >
      <p
        className="font-mono text-[11px] font-semibold uppercase tracking-widest"
        style={{ color: isUnreachable ? COLORS.critical : COLORS.warning }}
      >
        {isUnreachable ? "No data — feed unreachable" : "No data yet"}
      </p>
      <p className="max-w-sm text-sm text-muted">
        {isUnreachable
          ? "The dashboard can't reach the digital twin backend. Check that the API is running on localhost:8000."
          : "Connected to the digital twin, but no readings have arrived yet. The simulation loop appends one reading per second once it starts."}
      </p>
    </div>
  );
}
