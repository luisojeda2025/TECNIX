import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readStoreConfig, writeStoreConfig, type StoreProduct } from "@/lib/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const branch = (searchParams.get("branch") || "").trim().toUpperCase();
  const category = (searchParams.get("category") || "").trim().toLowerCase();

  const { products } = readStoreConfig();
  const filtered = products.filter((p) => {
    if (!p.isActive) return false;
    if (branch && p.branch !== branch) return false;
    if (category && p.category.toLowerCase() !== category) return false;
    if (q) {
      const hay = `${p.name} ${p.category} ${p.shortSpecs} ${p.sku} ${p.branch}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  return NextResponse.json({ products: filtered, total: filtered.length });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const current = readStoreConfig();

    const newProduct: StoreProduct = {
      id: `prod-${crypto.randomBytes(4).toString("hex")}`,
      sku: String(body.sku || `TX-${Date.now().toString().slice(-5)}`).trim(),
      name: String(body.name || "Nuevo Producto TECNIX").trim(),
      branch: body.branch === "SOFTWARE" ? "SOFTWARE" : "HARDWARE",
      category: String(body.category || "General").trim(),
      normalPrice: Number(body.normalPrice) || 0,
      offerPrice: body.offerPrice ? Number(body.offerPrice) : null,
      offerStartsAt: body.offerStartsAt || null,
      offerEndsAt: body.offerEndsAt || null,
      offerEndsLabel: body.offerEndsLabel ? String(body.offerEndsLabel) : undefined,
      isLimitedOffer: Boolean(body.isLimitedOffer),
      stock: Number(body.stock ?? 10),
      weightKg: body.weightKg ? Number(body.weightKg) : undefined,
      dimensionsCm: body.dimensionsCm ? String(body.dimensionsCm) : undefined,
      freeShipping: Boolean(body.freeShipping),
      installments: String(body.installments || "6 cuotas sin interés"),
      rating: 5.0,
      soldCount: 0,
      imageUrl: String(body.imageUrl || "/images/hero-logo-tecnix.png"),
      shortSpecs: String(body.shortSpecs || "").trim(),
      isActive: body.isActive !== false,
    };

    const updated = writeStoreConfig({
      ...current,
      products: [newProduct, ...current.products],
    });

    return NextResponse.json({ product: newProduct, products: updated.products }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error creando producto" }, { status: 400 });
  }
}
