import type { Trend } from "../types";

export function formatClockTime(iso: string | undefined | null): string {
  if (!iso) return "--:--:--";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--:--:--";
  return date.toLocaleTimeString("en-GB", { hour12: false });
}

export function formatAxisTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-GB", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatSecondsAgo(ms: number | null): string {
  if (ms === null) return "never";
  const seconds = Math.floor(ms / 1000);
  if (seconds < 1) return "just now";
  if (seconds === 1) return "1s ago";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  return minutes === 1 ? "1m ago" : `${minutes}m ago`;
}

/** Small dead-band so noise doesn't flip the trend arrow every tick. */
export function getTrend(current: number, previous: number | undefined, epsilon = 0.05): Trend {
  if (previous === undefined) return "flat";
  const delta = current - previous;
  if (Math.abs(delta) < epsilon) return "flat";
  return delta > 0 ? "up" : "down";
}
