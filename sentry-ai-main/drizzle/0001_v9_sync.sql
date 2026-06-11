-- ============================================================================
--  Migration: align database schema with clip-on v9 firmware + Pi LSTM payload
-- ============================================================================
--  This drops the old sentry_data_logs table and recreates it with the new
--  columns matching the v9 payload from sentry_ai.py. Old data is lost.
--
--  Apply once on the Vercel Postgres database:
--    psql $DATABASE_URL -f drizzle/0001_v9_sync.sql
--  Or via drizzle-kit push (recommended for development).
-- ============================================================================

DROP TABLE IF EXISTS "sentry_data_logs";

CREATE TABLE "sentry_data_logs" (
    "id"              serial PRIMARY KEY NOT NULL,
    "recorded_at"     timestamp NOT NULL,
    "user"            text NOT NULL,

    -- Hardware state (0=NORMAL, 1=FREE_FALL, 2=MONITORING, 3=SOS, 4=FALL_CONFIRMED)
    "state"           integer NOT NULL,
    "state_name"      text NOT NULL,

    -- Vitals from wristband via BLE (0 if validity flag clear)
    "bpm"             integer NOT NULL,
    "body_temp"       double precision NOT NULL,

    -- Gases
    "h2s"             double precision NOT NULL,
    "co"              double precision NOT NULL,
    "lpg_ppm"         double precision NOT NULL,
    "lpg_pct_lel"     double precision NOT NULL,
    "o2"              double precision NOT NULL,

    -- Environment
    "amb_temp"        double precision NOT NULL,
    "humidity"        integer NOT NULL,

    -- Location
    "lat"             double precision NOT NULL,
    "lon"             double precision NOT NULL,

    -- Gas alarm computed by clip-on firmware
    "gas_alarm"       integer NOT NULL,
    "gas_alarm_name"  text NOT NULL,

    -- LSTM LPG trajectory output. NULL during the first 60 s of buffer warm-up.
    "lpg_class"       integer,
    "lpg_class_name"  text,
    "lpg_confidence"  double precision,

    -- LoRa signal strength
    "rssi"            integer NOT NULL,

    "ingested_at"     timestamp with time zone DEFAULT now() NOT NULL
);
