/**
 * Canonical color tokens, mirrored from the `@theme` block in `src/index.css`.
 * JS/TSX code (Recharts, inline styles) can't consume Tailwind's CSS
 * variables reliably inside SVG, so status-critical colors live here once
 * and both the stylesheet and the components read from this single intent.
 *
 * NORMAL / WARNING / CRITICAL are the only saturated colors anywhere in the
 * app. They are reserved for thermal status - never used decoratively.
 */
export const COLORS = {
  canvas: "#0F1419",
  panel: "#1B2129",
  divider: "#2A323C",
  muted: "#8B96A5",
  ink: "#F4F6F8",
  normal: "#3DDC84",
  warning: "#F5A623",
  critical: "#E5484D",
} as const;
