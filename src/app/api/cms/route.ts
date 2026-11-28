import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readStoreConfig, writeStoreConfig } from "@/lib/store";

export async function GET() {
  const config = readStoreConfig();
  return NextResponse.json(config);
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const current = readStoreConfig();
    const updated = writeStoreConfig({
      ...current,
      showLimitedOffers:
        typeof body.showLimitedOffers === "boolean"
          ? body.showLimitedOffers
          : current.showLimitedOffers,
      heroAutoplayMs:
        typeof body.heroAutoplayMs === "number"
          ? body.heroAutoplayMs
          : current.heroAutoplayMs,
      heroSlides: Array.isArray(body.heroSlides) ? body.heroSlides : current.heroSlides,
      products: Array.isArray(body.products) ? body.products : current.products,
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Error al actualizar CMS" }, { status: 400 });
  }
}
