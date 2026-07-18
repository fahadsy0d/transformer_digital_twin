import { COLORS } from "../lib/colors";
import type { Trend } from "../types";

const GLYPH: Record<Trend, string> = {
  up: "▲",
  down: "▼",
  flat: "–",
};

const TREND_LABEL: Record<Trend, string> = {
  up: "rising",
  down: "falling",
  flat: "steady",
};

/**
 * Direction only - deliberately not status-colored. The three saturated
 * hues on this page are reserved for thermal state, not for "is this
 * number going up," so the arrow stays in the neutral palette.
 */
export function TrendArrow({ trend }: { trend: Trend }) {
  return (
    <span
      className="font-mono text-base leading-none"
      style={{ color: COLORS.muted }}
      role="img"
      aria-label={TREND_LABEL[trend]}
    >
      {GLYPH[trend]}
    </span>
  );
}
