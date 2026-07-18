import { useEffect, useRef, useState } from "react";
import type { ConnectionState, TransformerReading } from "../types";

const HISTORY_URL = "http://localhost:8000/history";
const POLL_INTERVAL_MS = 1000;
// Backend appends one new row per second under normal operation. Three
// missed cycles is a reasonable buffer against network jitter before we
// tell the operator the feed can't be trusted.
const STALE_AFTER_MS = 3 * POLL_INTERVAL_MS;

interface TransformerFeed {
  history: TransformerReading[];
  latest: TransformerReading | null;
  previous: TransformerReading | null;
  connection: ConnectionState;
  /** null if we've never had a successful fetch. */
  msSinceUpdate: number | null;
}

export function useTransformerFeed(): TransformerFeed {
  const [history, setHistory] = useState<TransformerReading[]>([]);
  const [hasFetchedOnce, setHasFetchedOnce] = useState(false);
  const [fetchFailing, setFetchFailing] = useState(false);
  const [lastFetchOkAt, setLastFetchOkAt] = useState<number | null>(null);
  const [lastDataChangeAt, setLastDataChangeAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Tracks the latest row's own timestamp so we can tell a healthy poll
  // apart from a "backend up but simulation loop stalled" silent failure:
  // both return HTTP 200, but only one is actually producing new data.
  const lastSeenTimestamp = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchHistory = async () => {
      try {
        const response = await fetch(HISTORY_URL);
        if (!response.ok) throw new Error(`Server responded ${response.status}`);
        const data: TransformerReading[] = await response.json();
        if (cancelled) return;

        const nowTs = Date.now();
        setHistory(data);
        setFetchFailing(false);
        setLastFetchOkAt(nowTs);

        const newest = data.length > 0 ? data[data.length - 1].timestamp : null;
        if (newest !== lastSeenTimestamp.current) {
          lastSeenTimestamp.current = newest;
          setLastDataChangeAt(nowTs);
        }
      } catch (err) {
        if (cancelled) return;
        console.error("Error fetching transformer history:", err);
        setFetchFailing(true);
      } finally {
        if (!cancelled) setHasFetchedOnce(true);
      }
    };

    fetchHistory();
    const pollId = setInterval(fetchHistory, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(pollId);
    };
  }, []);

  // Independent 1s clock so staleness can be detected even while fetches
  // keep succeeding with unchanged data (the silent-failure case).
  useEffect(() => {
    const tickId = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tickId);
  }, []);

  const latest = history.length > 0 ? history[history.length - 1] : null;
  const previous = history.length > 1 ? history[history.length - 2] : null;

  const msSinceOk = lastFetchOkAt !== null ? now - lastFetchOkAt : null;
  const msSinceDataChange = lastDataChangeAt !== null ? now - lastDataChangeAt : null;
  const msSinceUpdate =
    lastDataChangeAt !== null ? msSinceDataChange : msSinceOk;

  const isStale =
    fetchFailing ||
    (msSinceOk !== null && msSinceOk > STALE_AFTER_MS) ||
    (msSinceDataChange !== null && msSinceDataChange > STALE_AFTER_MS);

  let connection: ConnectionState;
  if (!hasFetchedOnce) {
    connection = "loading";
  } else if (isStale) {
    connection = "stale";
  } else if (history.length === 0) {
    connection = "empty";
  } else {
    connection = "live";
  }

  return { history, latest, previous, connection, msSinceUpdate };
}
