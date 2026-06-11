import { z } from "zod";

/**
 * Telemetry payload schema — matches the Pi gateway sentry_ai.py POST body.
 *
 * The Pi now sends JSON with native numeric types (not strings), with field
 * names aligned to the clip-on v9 firmware LoRa payload. Nullable LSTM fields
 * are sent as null during the 60-second warm-up window before the LPG
 * trajectory buffer fills.
 */
const telemetrySchema = z.object({
  timestamp:       z.string().min(1),
  user:            z.string().min(1),

  // Hardware state (0-4) — see lib/system-state.ts
  state:           z.coerce.number().int().min(0).max(4),
  state_name:      z.string().min(1),

  // Vitals from the wristband via BLE (0 if validity flag clear)
  bpm:             z.coerce.number(),
  body_temp:       z.coerce.number(),

  // Environmental gases
  h2s_ppm:         z.coerce.number(),    // forced to 0 pending certified cylinder
  co_ppm:          z.coerce.number(),    // forced to 0 pending certified cylinder
  lpg_ppm:         z.coerce.number(),
  lpg_pct_lel:     z.coerce.number(),
  o2_pct:          z.coerce.number(),

  // Environment
  amb_temp:        z.coerce.number(),
  humidity:        z.coerce.number().int(),

  // Location
  lat:             z.coerce.number(),
  lon:             z.coerce.number(),

  // Gas alarm level computed on the clip-on (0=NORMAL, 1=ADVISORY, 2=DANGER)
  gas_alarm:       z.coerce.number().int().min(0).max(2),
  gas_alarm_name:  z.string().min(1),

  // LSTM trajectory classification (Pi-computed). Null during buffer warm-up.
  lpg_class:       z.coerce.number().int().min(0).max(3).nullable(),
  lpg_class_name:  z.string().nullable(),
  lpg_confidence:  z.coerce.number().min(0).max(1).nullable(),

  // LoRa signal strength
  rssi:            z.coerce.number().int(),
});

export type TelemetryPayload = z.infer<typeof telemetrySchema>;

export function parseTelemetryBody(body: unknown): TelemetryPayload {
  const result = telemetrySchema.safeParse(body);
  if (!result.success) {
    throw new Error(
      "Invalid telemetry payload. Expected fields: timestamp, user, state, " +
      "state_name, bpm, body_temp, h2s_ppm, co_ppm, lpg_ppm, lpg_pct_lel, " +
      "o2_pct, amb_temp, humidity, lat, lon, gas_alarm, gas_alarm_name, " +
      "lpg_class, lpg_class_name, lpg_confidence, rssi.",
    );
  }
  return result.data;
}

export function telemetryToInsert(payload: TelemetryPayload) {
  return {
    recordedAt:     payload.timestamp,
    user:           payload.user,
    state:          payload.state,
    stateName:      payload.state_name,
    bpm:            payload.bpm,
    bodyTemp:       payload.body_temp,
    h2s:            payload.h2s_ppm,
    co:             payload.co_ppm,
    lpgPpm:         payload.lpg_ppm,
    lpgPctLel:      payload.lpg_pct_lel,
    o2:             payload.o2_pct,
    ambTemp:        payload.amb_temp,
    humidity:       payload.humidity,
    lat:            payload.lat,
    lon:            payload.lon,
    gasAlarm:       payload.gas_alarm,
    gasAlarmName:   payload.gas_alarm_name,
    lpgClass:       payload.lpg_class,
    lpgClassName:   payload.lpg_class_name,
    lpgConfidence:  payload.lpg_confidence,
    rssi:           payload.rssi,
  };
}
