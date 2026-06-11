/**
 * System state codes match the clip-on v9 firmware enum.
 *   0 NORMAL
 *   1 FREE_FALL       — sustained free-fall detected, awaiting impact
 *   2 MONITORING      — impact registered, 10 s recovery window in progress
 *   3 SOS             — worker manually activated (long-press 2 s)
 *   4 FALL_CONFIRMED  — autonomous escalation, no motion after impact
 */
export type SystemStateCode = 0 | 1 | 2 | 3 | 4;

export type SystemStateTone =
  | "normal"
  | "freefall"
  | "monitoring"
  | "sos"
  | "fall"
  | "unknown";

const STATE_LABELS: Record<SystemStateCode, string> = {
  0: "NORMAL",
  1: "FREE-FALL",
  2: "MONITORING",
  3: "SOS",
  4: "FALL CONFIRMED — NO MOTION",
};

export function getSystemStateLabel(state: number): string {
  switch (state) {
    case 0: return STATE_LABELS[0];
    case 1: return STATE_LABELS[1];
    case 2: return STATE_LABELS[2];
    case 3: return STATE_LABELS[3];
    case 4: return STATE_LABELS[4];
    default: return `UNKNOWN (${state})`;
  }
}

export function getSystemStateTone(state: number): SystemStateTone {
  switch (state) {
    case 0: return "normal";
    case 1: return "freefall";
    case 2: return "monitoring";
    case 3: return "sos";
    case 4: return "fall";
    default: return "unknown";
  }
}

export const SYSTEM_STATE_TONE_STYLES: Record<
  SystemStateTone,
  { badge: string; card: string; dot: string }
> = {
  normal: {
    badge:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    card: "border-emerald-200 dark:border-emerald-900",
    dot: "bg-emerald-500",
  },
  freefall: {
    badge:
      "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
    card: "border-amber-200 dark:border-amber-900",
    dot: "bg-amber-500",
  },
  monitoring: {
    badge:
      "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-300",
    card: "border-orange-200 dark:border-orange-900",
    dot: "bg-orange-500",
  },
  sos: {
    badge: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
    card: "border-red-300 dark:border-red-900",
    dot: "bg-red-500 animate-pulse",
  },
  fall: {
    badge:
      "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
    card: "border-rose-300 dark:border-rose-900",
    dot: "bg-rose-500 animate-pulse",
  },
  unknown: {
    badge: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    card: "border-zinc-200 dark:border-zinc-800",
    dot: "bg-zinc-400",
  },
};

/**
 * LPG trajectory class labels — produced by the on-Pi LSTM forecaster.
 *   0 Safe     — concentration below 1800 ppm and not heading there in 10 min
 *   1 Caution  — concentration will cross 1800 ppm within 10 min
 *   2 Warning  — concentration in [1800, 3600) and will cross 3600 within 5 min
 *   3 Danger   — concentration at or above 3600 ppm now
 */
export type LpgClassCode = 0 | 1 | 2 | 3;

export const LPG_CLASS_LABELS: Record<LpgClassCode, string> = {
  0: "Safe",
  1: "Caution",
  2: "Warning",
  3: "Danger",
};

export type LpgClassTone = "safe" | "caution" | "warning" | "danger" | "unknown";

export function getLpgClassTone(cls: number | null): LpgClassTone {
  switch (cls) {
    case 0: return "safe";
    case 1: return "caution";
    case 2: return "warning";
    case 3: return "danger";
    default: return "unknown";
  }
}

export const LPG_CLASS_TONE_STYLES: Record<
  LpgClassTone,
  { badge: string; card: string }
> = {
  safe: {
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    card:  "border-emerald-200 dark:border-emerald-900",
  },
  caution: {
    badge: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
    card:  "border-yellow-200 dark:border-yellow-900",
  },
  warning: {
    badge: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
    card:  "border-orange-200 dark:border-orange-900",
  },
  danger: {
    badge: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
    card:  "border-red-300 dark:border-red-900",
  },
  unknown: {
    badge: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    card:  "border-zinc-200 dark:border-zinc-800",
  },
};

/**
 * Gas alarm level — clip-on firmware computes this from threshold logic on
 * CO, H2S, LPG, and O2. Used to render the live banner on the dashboard.
 */
export type GasAlarmCode = 0 | 1 | 2;

export const GAS_ALARM_LABELS: Record<GasAlarmCode, string> = {
  0: "NORMAL",
  1: "ADVISORY",
  2: "DANGER",
};
