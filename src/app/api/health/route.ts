import { NextResponse } from "next/server";
import { APP_COUNTRY, APP_NAME, APP_VERSION } from "@/lib/version";

export async function GET() {
  return NextResponse.json(
    {
      service: APP_NAME,
      version: APP_VERSION,
      status: "ok",
      country: APP_COUNTRY,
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
