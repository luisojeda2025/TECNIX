import { NextResponse } from "next/server";
import { APP_NAME, APP_VERSION, ORIGIN_LOCATION, SUPPLIER_NAME } from "@/lib/version";

export async function GET() {
  return NextResponse.json(
    {
      service: APP_NAME,
      version: APP_VERSION,
      status: "ok",
      architecture: "Option A - Modular Next.js + PostgreSQL + Redis + Meilisearch",
      origin: ORIGIN_LOCATION,
      supplier: SUPPLIER_NAME,
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "X-Tecnix-Version": APP_VERSION,
      },
    }
  );
}
