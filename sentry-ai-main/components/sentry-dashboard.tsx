"use client";

import { useEffect, useState } from "react";

import type { SentryDataLog } from "@/db/schema";
import {
  getSystemStateLabel,
  getSystemStateTone,
  SYSTEM_STATE_TONE_STYLES,
  getLpgClassTone,
  LPG_CLASS_TONE_STYLES,
} from "@/lib/system-state";

const POLL_INTERVAL_MS = 5000;

type LatestResponse = {
  data: SentryDataLog | null;
  error?: string;
};

type MetricCard = {
  label: string;
  value: string;
  hint?: string;
  tone?: keyof typeof SYSTEM_STATE_TONE_STYLES;
};

function formatCoord(value: number) {
  return value.toFixed(6);
}

function buildMetricCards(record: SentryDataLog): MetricCard[] {
  return [
    { label: "Heart Rate",   value: record.bpm > 0 ? `${record.bpm} bpm` : "--" },
    { label: "Body Temp",    value: record.bodyTemp > 0 ? `${record.bodyTemp.toFixed(1)}°C` : "--" },
    { label: "Ambient Temp", value: `${record.ambTemp.toFixed(1)}°C` },
    { label: "Humidity",     value: `${record.humidity}%` },
    { label: "H₂S",          value: record.h2s.toFixed(1), hint: "ppm" },
    { label: "CO",           value: record.co.toFixed(1), hint: "ppm" },
    { label: "LPG",          value: record.lpgPpm.toFixed(0), hint: "ppm" },
    { label: "LPG % LEL",    value: record.lpgPctLel.toFixed(1), hint: "% LEL" },
    { label: "O₂",           value: record.o2.toFixed(1), hint: "%" },
    { label: "Latitude",     value: formatCoord(record.lat) },
    { label: "Longitude",    value: formatCoord(record.lon) },
    { label: "RSSI",         value: `${record.rssi}`, hint: "dBm" },
  ];
}

function MetricCardView({ label, value, hint, tone }: MetricCard) {
  const toneStyles = tone ? SYSTEM_STATE_TONE_STYLES[tone] : null;

  return (
    <article
      className={`rounded-xl border bg-white p-4 shadow-sm dark:bg-zinc-950 ${
        toneStyles?.card ?? "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
        {value}
        {hint ? (
          <span className="ml-1 text-sm font-normal text-zinc-500 dark:text-zinc-400">
            {hint}
          </span>
        ) : null}
      </p>
    </article>
  );
}

export function SentryDashboard() {
  const [record, setRecord] = useState<SentryDataLog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastFetchedAt, setLastFetchedAt] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadLatest() {
      try {
        const response = await fetch("/api/telemetry/latest", {
          cache: "no-store",
        });
        const body = (await response.json()) as LatestResponse;

        if (!response.ok) {
          throw new Error(body.error ?? "Failed to load telemetry");
        }

        if (cancelled) return;

        setRecord(body.data);
        setError(null);
        setLastFetchedAt(new Date());
      } catch (fetchError) {
        if (cancelled) return;

        const message =
          fetchError instanceof Error
            ? fetchError.message
            : "Failed to load telemetry";
        setError(message);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    const intervalId = window.setInterval(() => {
      void loadLatest();
    }, POLL_INTERVAL_MS);

    void loadLatest();

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  const cards = record ? buildMetricCards(record) : [];
  const systemStateTone = record ? getSystemStateTone(record.state) : null;
  const systemStateStyles = systemStateTone
    ? SYSTEM_STATE_TONE_STYLES[systemStateTone]
    : null;

  const lpgTone = record ? getLpgClassTone(record.lpgClass) : null;
  const lpgStyles = lpgTone ? LPG_CLASS_TONE_STYLES[lpgTone] : null;

  return (
    <div className="min-h-full bg-zinc-50 px-4 py-8 font-sans dark:bg-black sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              Live feed
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Sentry Dashboard
            </h1>
            {record ? (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <p className="text-lg text-zinc-800 dark:text-zinc-200">
                  <span className="text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Operator
                  </span>{" "}
                  <span className="font-semibold">{record.user}</span>
                </p>
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                  <span className="font-medium text-zinc-500 dark:text-zinc-400">
                    Gas Alarm
                  </span>
                  {record.gasAlarmName}
                </span>
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 ${
                error
                  ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                  : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  error
                    ? "bg-red-500"
                    : loading
                      ? "animate-pulse bg-emerald-400"
                      : "bg-emerald-500"
                }`}
              />
              {error ? "Connection error" : loading ? "Connecting…" : "Live"}
            </span>
            {lastFetchedAt ? (
              <span>
                Last updated{" "}
                <time dateTime={lastFetchedAt.toISOString()}>
                  {lastFetchedAt.toLocaleTimeString()}
                </time>
              </span>
            ) : null}
          </div>
        </header>

        {record && systemStateStyles ? (
          <div
            className={`mb-6 flex flex-col gap-2 rounded-xl border px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${systemStateStyles.card} bg-white dark:bg-zinc-950`}
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                System status
              </p>
              <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                {getSystemStateLabel(record.state)}
              </p>
            </div>
            <span
              className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${systemStateStyles.badge}`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${systemStateStyles.dot}`}
              />
              {getSystemStateLabel(record.state)} · {record.state}
            </span>
          </div>
        ) : null}

        {record && lpgStyles ? (
          <div
            className={`mb-6 rounded-xl border px-5 py-4 ${lpgStyles.card} bg-white dark:bg-zinc-950`}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  LPG Trajectory Forecast
                </p>
                <p className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {record.lpgClassName ?? "Warming up..."}
                </p>
              </div>
              {record.lpgConfidence !== null ? (
                <span
                  className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${lpgStyles.badge}`}
                >
                  Confidence {(record.lpgConfidence * 100).toFixed(0)}%
                </span>
              ) : (
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  Buffer filling
                </span>
              )}
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        ) : null}

        {!error && !loading && !record ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-950">
            <p className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
              No telemetry yet
            </p>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Send data from your Raspberry Pi to{" "}
              <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-900">
                POST /api/telemetry
              </code>{" "}
              and readings will appear here.
            </p>
          </div>
        ) : (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ">
            {cards.map((card) => (
              <MetricCardView key={card.label} {...card} />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
