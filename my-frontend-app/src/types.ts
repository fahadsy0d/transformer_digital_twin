export interface TransformerReading {
  timestamp: string;
  top_oil_temp: number;
  hot_spot_temp: number;
  load_factor: number;
}

/**
 * loading      - first request hasn't resolved yet
 * empty        - backend reachable, but no history rows exist yet
 * live         - fresh data arriving on schedule
 * stale        - backend unreachable, or reachable but no longer advancing
 *                (covers both "polling failing" and "failing silently")
 */
export type ConnectionState = "loading" | "empty" | "live" | "stale";

export type Status = "normal" | "warning" | "critical";

export type Trend = "up" | "down" | "flat";
