import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readStoreConfig, writeStoreConfig } from "@/lib/store";
import type { OrderItemRecord, StoreOrder } from "@/lib/types";

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  const config = readStoreConfig();
  return NextResponse.json({ orders: config.orders || [] });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body?.items) ? (body.items as OrderItemRecord[]) : [];

    if (items.length === 0) {
      return NextResponse.json({ error: "El carrito está vacío." }, { status: 400 });
    }

    const current = readStoreConfig();
    const existingOrders = current.orders || [];
    const seq = String(existingOrders.length + 1).padStart(6, "0");

    const subtotal = items.reduce((acc, i) => acc + Number(i.subtotal || 0), 0);
    const shippingCost = Number(body?.shippingCost || 0);
    const deliveryMethod = body?.deliveryMethod || "PICKUP_FENIX_BA";
    const paymentMethod = body?.paymentMethod || "MERCADOPAGO";

    const isManualQuote = deliveryMethod === "MANUAL_SHIPPING";
    const isPaidImmediate = !isManualQuote && paymentMethod === "MERCADOPAGO";

    const order: StoreOrder = {
      id: `ord-${crypto.randomBytes(4).toString("hex")}`,
      orderNumber: `TX-${seq}`,
      remitoXNumber: `0001-${seq}`,
      pickupPin: String(Math.floor(100000 + Math.random() * 900000)),
      customerName: String(body?.customerName || "").trim(),
      customerDniCuit: String(body?.customerDniCuit || "").trim(),
      customerEmail: String(body?.customerEmail || "").trim(),
      customerPhone: String(body?.customerPhone || "").trim(),
      status: isManualQuote
        ? "PENDING_SHIPPING_QUOTE"
        : isPaidImmediate
          ? "PAID"
          : "PENDING_PAYMENT",
      deliveryMethod,
      paymentMethod,
      shippingAddress: body?.shippingAddress ? String(body.shippingAddress) : undefined,
      shippingPostalCode: body?.shippingPostalCode ? String(body.shippingPostalCode) : undefined,
      shippingCity: body?.shippingCity ? String(body.shippingCity) : undefined,
      shippingProvince: body?.shippingProvince ? String(body.shippingProvince) : undefined,
      shippingCarrier: body?.shippingCarrier ? String(body.shippingCarrier) : undefined,
      shippingCost,
      subtotal,
      total: subtotal + shippingCost,
      transferProofUrl: body?.transferProofUrl ? String(body.transferProofUrl) : undefined,
      items,
      createdAt: new Date().toISOString(),
    };

    writeStoreConfig({
      ...current,
      orders: [order, ...existingOrders],
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error creando el pedido" }, { status: 400 });
  }
}
