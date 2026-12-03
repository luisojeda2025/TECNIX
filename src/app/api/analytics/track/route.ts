import { NextResponse } from "next/server";
import { appendAnalyticsEvent } from "@/lib/analytics";
import type { AnalyticsEventType } from "@/lib/types";

const ALLOWED_TYPES: AnalyticsEventType[] = [
  "PAGE_VIEW",
  "PRODUCT_VIEW",
  "PRODUCT_CLICK",
  "SEARCH",
  "ADD_TO_CART",
  "CHECKOUT_START",
  "PURCHASE",
  "PWA_INSTALL",
];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      type?: AnalyticsEventType;
      productId?: string;
      path?: string;
      query?: string;
      resultsCount?: number;
      orderId?: string;
      value?: number;
      isPwa?: boolean;
      sessionId?: string;
    };

    if (!body.type || !ALLOWED_TYPES.includes(body.type)) {
      return NextResponse.json({ error: "Tipo de evento inválido" }, { status: 400 });
    }

    const event = appendAnalyticsEvent({
      type: body.type,
      productId: body.productId,
      path: body.path,
      query: body.query,
      resultsCount:
        typeof body.resultsCount === "number" ? body.resultsCount : undefined,
      orderId: body.orderId,
      value: typeof body.value === "number" ? body.value : undefined,
      isPwa: body.isPwa,
      sessionId: body.sessionId,
    });

    return NextResponse.json({ ok: true, id: event.id });
  } catch {
    return NextResponse.json({ error: "Error registrando evento" }, { status: 400 });
  }
}
