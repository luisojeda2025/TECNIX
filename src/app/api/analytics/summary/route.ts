import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readStoreConfig } from "@/lib/store";
import { computeAnalyticsSummary } from "@/lib/analytics";
import type { AnalyticsRange } from "@/lib/types";

const VALID_RANGES: AnalyticsRange[] = ["DAILY", "WEEKLY", "MONTHLY", "ANNUAL", "ALL"];

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const rawRange = (searchParams.get("range") || "MONTHLY").toUpperCase() as AnalyticsRange;
  const range = VALID_RANGES.includes(rawRange) ? rawRange : "MONTHLY";

  const config = readStoreConfig();
  const summary = computeAnalyticsSummary(config, range);
  return NextResponse.json(summary);
}
