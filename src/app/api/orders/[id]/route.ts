import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readStoreConfig, writeStoreConfig } from "@/lib/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const current = readStoreConfig();
  const orders = current.orders || [];
  const idx = orders.findIndex((o) => o.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
  }

  const prev = orders[idx];
  const nextShippingCost =
    typeof body.shippingCost === "number" ? body.shippingCost : prev.shippingCost;

  const updatedOrder = {
    ...prev,
    status: body.status || prev.status,
    shippingCost: nextShippingCost,
    shippingCarrier: body.shippingCarrier ?? prev.shippingCarrier,
    trackingCode: body.trackingCode ?? prev.trackingCode,
    total: prev.subtotal + nextShippingCost,
  };

  const nextOrders = [...orders];
  nextOrders[idx] = updatedOrder;
  writeStoreConfig({ ...current, orders: nextOrders });

  return NextResponse.json({ order: updatedOrder, orders: nextOrders });
}
