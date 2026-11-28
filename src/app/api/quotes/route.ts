import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { readStoreConfig, writeStoreConfig } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const clientName = String(body?.clientName || "").trim();
    const clientEmail = String(body?.clientEmail || "").trim();
    const clientPhone = String(body?.clientPhone || "").trim();

    if (!clientName || !clientEmail) {
      return NextResponse.json(
        { error: "Completá tu nombre y email para enviarte el presupuesto." },
        { status: 400 }
      );
    }

    const current = readStoreConfig();
    const newQuote = {
      id: `QT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
      clientName,
      clientEmail,
      clientPhone,
      projectType: String(body?.projectType || "Desarrollo a Medida"),
      modules: Array.isArray(body?.modules) ? body.modules : [],
      urgency: String(body?.urgency || "Estándar"),
      estimatedArs: Number(body?.estimatedArs || 0),
      notes: String(body?.notes || ""),
      createdAt: new Date().toISOString(),
    };

    const quotes = [newQuote, ...(current.quotes || [])];
    writeStoreConfig({ ...current, quotes });

    return NextResponse.json({ quote: newQuote }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error al registrar presupuesto" }, { status: 400 });
  }
}
