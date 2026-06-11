CREATE TABLE "sentry_data_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"recorded_at" timestamp NOT NULL,
	"user" text NOT NULL,
	"state" integer NOT NULL,
	"bpm" integer NOT NULL,
	"temp" double precision NOT NULL,
	"h2s" double precision NOT NULL,
	"co" double precision NOT NULL,
	"ch4" double precision NOT NULL,
	"o2" double precision NOT NULL,
	"lat" double precision NOT NULL,
	"lon" double precision NOT NULL,
	"amb_temp" double precision NOT NULL,
	"ai_status" text NOT NULL,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL
);
