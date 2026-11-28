import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readStoreConfig, writeStoreConfig, type StoreProduct } from "@/lib/store";

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  try {
    const { csvText } = await request.json();
    const lines = String(csvText || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      return NextResponse.json(
        { error: "El CSV debe incluir encabezado y al menos una fila." },
        { status: 400 }
      );
    }

    const delimiter = lines[0].includes(";") ? ";" : ",";
    const headers = parseCsvLine(lines[0], delimiter).map((h) => h.toLowerCase());

    const current = readStoreConfig();
    const products = [...current.products];
    let createdCount = 0;
    let updatedCount = 0;

    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i], delimiter);
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = cols[idx] || "";
      });

      const sku = row.sku || `TX-IMP-${i}`;
      const name = row.name || row.nombre || `Producto ${sku}`;
      const normalPrice = Number(row.normalprice || row.precio || 0);
      const offerRaw = row.offerprice || row.oferta || "";
      const offerPrice = offerRaw ? Number(offerRaw) : null;
      const stock = Number(row.stock || 10);
      const category = row.category || row.categoria || "Hardware";
      const branch =
        (row.branch || row.rama || "").toUpperCase() === "SOFTWARE" ? "SOFTWARE" : "HARDWARE";
      const shortSpecs = row.shortspecs || row.descripcion || "";

      const existingIdx = products.findIndex((p) => p.sku.toLowerCase() === sku.toLowerCase());
      if (existingIdx !== -1) {
        products[existingIdx] = {
          ...products[existingIdx],
          name,
          normalPrice: normalPrice || products[existingIdx].normalPrice,
          offerPrice,
          stock,
          category,
          branch,
          shortSpecs: shortSpecs || products[existingIdx].shortSpecs,
        };
        updatedCount++;
      } else {
        const created: StoreProduct = {
          id: `prod-${crypto.randomBytes(4).toString("hex")}`,
          sku,
          name,
          branch,
          category,
          normalPrice,
          offerPrice,
          isLimitedOffer: Boolean(offerPrice),
          stock,
          freeShipping: branch === "HARDWARE",
          installments: "6 cuotas sin interés",
          rating: 5.0,
          soldCount: 0,
          imageUrl: "/images/hero-logo-tecnix.png",
          shortSpecs,
          isActive: true,
        };
        products.unshift(created);
        createdCount++;
      }
    }

    writeStoreConfig({ ...current, products });
    return NextResponse.json({ createdCount, updatedCount, products });
  } catch {
    return NextResponse.json({ error: "Error procesando CSV" }, { status: 400 });
  }
}
