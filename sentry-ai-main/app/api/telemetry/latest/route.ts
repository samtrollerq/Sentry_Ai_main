import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { sentryDataLogs } from "@/db/schema";

export const runtime = "nodejs";

export async function GET() {
  try {
    const db = getDb();
    const [latest] = await db
      .select()
      .from(sentryDataLogs)
      .orderBy(desc(sentryDataLogs.ingestedAt))
      .limit(1);

    return NextResponse.json({ data: latest ?? null });
  } catch (error) {
    console.error("Failed to fetch latest telemetry:", error);
    return NextResponse.json(
      { error: "Failed to fetch latest telemetry" },
      { status: 500 },
    );
  }
}
