import {
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const sentryDataLogs = pgTable("sentry_data_logs", {
  id:            serial("id").primaryKey(),
  recordedAt:    timestamp("recorded_at", { mode: "string" }).notNull(),
  user:          text("user").notNull(),

  // Hardware state
  state:         integer("state").notNull(),
  stateName:     text("state_name").notNull(),

  // Vitals
  bpm:           integer("bpm").notNull(),
  bodyTemp:      doublePrecision("body_temp").notNull(),

  // Gases
  h2s:           doublePrecision("h2s").notNull(),
  co:            doublePrecision("co").notNull(),
  lpgPpm:        doublePrecision("lpg_ppm").notNull(),
  lpgPctLel:     doublePrecision("lpg_pct_lel").notNull(),
  o2:            doublePrecision("o2").notNull(),

  // Environment
  ambTemp:       doublePrecision("amb_temp").notNull(),
  humidity:      integer("humidity").notNull(),

  // Location
  lat:           doublePrecision("lat").notNull(),
  lon:           doublePrecision("lon").notNull(),

  // Gas alarm (firmware-computed)
  gasAlarm:      integer("gas_alarm").notNull(),
  gasAlarmName:  text("gas_alarm_name").notNull(),

  // LSTM trajectory output (nullable during buffer warm-up)
  lpgClass:      integer("lpg_class"),
  lpgClassName:  text("lpg_class_name"),
  lpgConfidence: doublePrecision("lpg_confidence"),

  // Signal strength
  rssi:          integer("rssi").notNull(),

  ingestedAt:    timestamp("ingested_at", { withTimezone: true })
                   .defaultNow()
                   .notNull(),
});

export type SentryDataLog = typeof sentryDataLogs.$inferSelect;
export type NewSentryDataLog = typeof sentryDataLogs.$inferInsert;
