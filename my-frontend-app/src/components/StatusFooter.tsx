import { formatClockTime, formatSecondsAgo } from "../lib/format";
import type { ConnectionState } from "../types";
import { ConnectionIndicator } from "./ConnectionIndicator";

interface StatusFooterProps {
  connection: ConnectionState;
  lastTimestamp: string | undefined;
  msSinceUpdate: number | null;
}

export function StatusFooter({ connection, lastTimestamp, msSinceUpdate }: StatusFooterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-divider pt-3 font-mono text-xs text-muted">
      <span>
        last updated: <span className="text-ink">{formatClockTime(lastTimestamp)}</span>
        {connection !== "loading" && (
          <span className="ml-2 text-muted">({formatSecondsAgo(msSinceUpdate)})</span>
        )}
      </span>
      <ConnectionIndicator state={connection} />
    </div>
  );
}
