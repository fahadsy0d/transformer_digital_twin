import { COLORS } from "./colors";
import type { Status } from "../types";

export type MetricKey = "top_oil_temp" | "hot_spot_temp" | "load_factor";

interface MetricConfig {
  label: string;
  unit: string;
  /** Decimal places for the big readout number. */
  precision: number;
  warning: number;
  critical: number;
}

/**
 * Thresholds follow IEC 60076-7 guidance for oil-immersed distribution and
 * power transformers under normal cyclic loading:
 *  - top-oil temperature:  105 degC is the accepted ceiling for normal
 *    cyclic loading; 90 degC is used here as an early-warning band.
 *  - hot-spot temperature: 98 degC is the rated hot-spot temperature for
 *    normal insulation life; 120 degC is the normal cyclic loading limit.
 *  - load factor: 1.0 p.u. is nameplate rating; sustained loading above
 *    that moves into IEC's planned/emergency loading territory.
 * These are illustrative defaults for this dashboard, not a substitute for
 * a unit-specific loading study.
 */
export const METRICS: Record<MetricKey, MetricConfig> = {
  top_oil_temp: {
    label: "Top-Oil Temp",
    unit: "°C",
    precision: 0,
    warning: 90,
    critical: 105,
  },
  hot_spot_temp: {
    label: "Hot-Spot Temp",
    unit: "°C",
    precision: 0,
    warning: 98,
    critical: 120,
  },
  load_factor: {
    label: "Load Factor",
    unit: "× rated",
    precision: 2,
    warning: 1.0,
    critical: 1.5,
  },
};

export function getStatus(metric: MetricKey, value: number): Status {
  const { warning, critical } = METRICS[metric];
  if (value >= critical) return "critical";
  if (value >= warning) return "warning";
  return "normal";
}

export const STATUS_COLOR: Record<Status, string> = {
  normal: COLORS.normal,
  warning: COLORS.warning,
  critical: COLORS.critical,
};

export const STATUS_LABEL: Record<Status, string> = {
  normal: "Normal",
  warning: "Warning",
  critical: "Critical",
};
