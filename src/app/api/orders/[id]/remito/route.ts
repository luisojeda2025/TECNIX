import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { readStoreConfig } from "@/lib/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const config = readStoreConfig();
  const order = (config.orders || []).find((o) => o.id === id);

  if (!order) {
    return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
  }

  const doc = new jsPDF({ unit: "mm", format: "a4" });

  // Encabezado Remito X
  doc.setFillColor(10, 16, 30);
  doc.rect(0, 0, 210, 38, "F");
  doc.setTextColor(0, 229, 195);
  doc.setFontSize(22);
  doc.text("TECNIX", 15, 18);
  doc.setFontSize(9);
  doc.setTextColor(200, 210, 225);
  doc.text("www.tecnix.com.ar · República Argentina", 15, 25);

  // Cuadro X obligatorio
  doc.setDrawColor(0, 229, 195);
  doc.rect(96, 6, 18, 16);
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text("X", 102, 16.5);
  doc.setFontSize(7);
  doc.text("DOCUMENTO NO VALIDO COMO FACTURA", 78, 28);

  doc.setFontSize(11);
  doc.text(`REMITO N°: ${order.remitoXNumber}`, 140, 15);
  doc.setFontSize(9);
  doc.text(`Orden: ${order.orderNumber}`, 140, 21);
  doc.text(`Fecha: ${new Date(order.createdAt).toLocaleDateString("es-AR")}`, 140, 27);

  // Datos del cliente
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(11);
  doc.text("Datos del Cliente", 15, 48);
  doc.setFontSize(9.5);
  doc.text(`Nombre / Razón Social: ${order.customerName}`, 15, 55);
  doc.text(`DNI / CUIT: ${order.customerDniCuit}`, 15, 61);
  doc.text(`Email: ${order.customerEmail} · Tel: ${order.customerPhone}`, 15, 67);

  // Modalidad de entrega
  doc.setFontSize(11);
  doc.text("Entrega / Logística", 15, 79);
  doc.setFontSize(9.5);
  if (order.deliveryMethod === "PICKUP_FENIX_BA") {
    doc.text(
      `Retiro en Local (Fenix BA - Lanús Oeste, Buenos Aires) · PIN de retiro: ${order.pickupPin}`,
      15,
      86
    );
    doc.text(
      "La factura fiscal correspondiente será emitida por Fenix BA al momento de la entrega.",
      15,
      92
    );
  } else if (order.deliveryMethod === "DIGITAL_DELIVERY") {
    doc.text("Entrega Digital / Servicio Software a Medida", 15, 86);
  } else {
    doc.text(
      `Envío a domicilio: ${order.shippingAddress || "-"} (CP ${order.shippingPostalCode || "-"}, ${order.shippingCity || "-"}, ${order.shippingProvince || "-"})`,
      15,
      86
    );
    doc.text(
      `Transporte: ${order.shippingCarrier || "A confirmar"} · Costo envío: $${order.shippingCost.toLocaleString("es-AR")}`,
      15,
      92
    );
  }

  // Detalle de ítems
  let y = 106;
  doc.setFillColor(235, 240, 248);
  doc.rect(15, y - 5, 180, 8, "F");
  doc.setFontSize(9);
  doc.text("SKU", 17, y);
  doc.text("Descripción", 45, y);
  doc.text("Cant.", 142, y);
  doc.text("Subtotal", 168, y);

  y += 8;
  for (const item of order.items) {
    doc.text(item.sku, 17, y);
    doc.text(item.name.slice(0, 48), 45, y);
    doc.text(String(item.quantity), 145, y);
    doc.text(`$${item.subtotal.toLocaleString("es-AR")}`, 168, y);
    y += 7;
  }

  y += 6;
  doc.line(15, y, 195, y);
  y += 8;
  doc.setFontSize(11);
  doc.text(`TOTAL ABONADO / PEDIDO: $${order.total.toLocaleString("es-AR")}`, 125, y);

  const pdfBytes = doc.output("arraybuffer");
  return new NextResponse(pdfBytes, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Remito-X-${order.remitoXNumber}.pdf"`,
    },
  });
}
