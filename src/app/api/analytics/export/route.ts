import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { getSession } from "@/lib/auth";
import { readStoreConfig } from "@/lib/store";
import { computeAnalyticsSummary } from "@/lib/analytics";
import type { AnalyticsRange } from "@/lib/types";

const VALID_RANGES: AnalyticsRange[] = ["DAILY", "WEEKLY", "MONTHLY", "ANNUAL", "ALL"];

function escapeCsv(val: string | number | boolean | undefined | null): string {
  const str = String(val ?? "");
  if (/[",;\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsvResponse(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const lines = [headers.map(escapeCsv).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCsv).join(","));
  }
  // BOM UTF-8 para abrir directo en Microsoft Excel con acentos correctos
  const csv = "\uFEFF" + lines.join("\r\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

function buildPdfHeader(doc: jsPDF, title: string, subtitle: string) {
  doc.setFillColor(10, 16, 30);
  doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(0, 229, 195);
  doc.setFontSize(18);
  doc.text("TECNIX · Reporte Ejecutivo", 15, 14);
  doc.setFontSize(10);
  doc.setTextColor(220, 230, 240);
  doc.text(`${title} · ${subtitle}`, 15, 22);
  doc.setFontSize(8);
  doc.text(`Generado: ${new Date().toLocaleString("es-AR")}`, 145, 22);
  doc.setTextColor(20, 20, 20);
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const type = (searchParams.get("type") || "cashflow").toLowerCase();
  const format = (searchParams.get("format") || "csv").toLowerCase();
  const rawRange = (searchParams.get("range") || "MONTHLY").toUpperCase() as AnalyticsRange;
  const range = VALID_RANGES.includes(rawRange) ? rawRange : "MONTHLY";

  const config = readStoreConfig();
  const summary = computeAnalyticsSummary(config, range);

  if (type === "stock") {
    const products = config.products || [];
    if (format === "csv") {
      return toCsvResponse(
        `tecnix-stock-${range.toLowerCase()}.csv`,
        ["SKU", "Producto", "Rama", "Categoría", "Stock", "Precio Normal ARS", "Precio Oferta ARS", "Vendidos", "Estado"],
        products.map((p) => [
          p.sku,
          p.name,
          p.branch,
          p.category,
          p.stock,
          p.normalPrice,
          p.offerPrice ?? "",
          p.soldCount,
          p.stock === 0 ? "SIN STOCK" : p.stock <= 5 ? "CRITICO" : "OK",
        ])
      );
    }

    const doc = new jsPDF({ unit: "mm", format: "a4" });
    buildPdfHeader(doc, "Inventario y Stock", `Total: ${summary.inventory.totalUnits} unidades`);
    let y = 40;
    doc.setFontSize(10);
    doc.text(
      `Productos activos: ${summary.inventory.activeProducts}/${summary.inventory.totalProducts} | Stock crítico: ${summary.inventory.criticalStockCount} | Valorización: $${summary.inventory.inventoryValueArs.toLocaleString("es-AR")}`,
      15,
      y
    );
    y += 10;
    doc.setFillColor(235, 240, 248);
    doc.rect(15, y - 5, 180, 7, "F");
    doc.setFontSize(8.5);
    doc.text("SKU", 17, y);
    doc.text("Producto", 46, y);
    doc.text("Stock", 142, y);
    doc.text("Precio ARS", 164, y);
    y += 7;
    for (const p of products.slice(0, 32)) {
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
      doc.text(p.sku.slice(0, 14), 17, y);
      doc.text(p.name.slice(0, 48), 46, y);
      doc.text(String(p.stock), 144, y);
      doc.text(`$${p.normalPrice.toLocaleString("es-AR")}`, 164, y);
      y += 6.5;
    }
    const buf = Buffer.from(doc.output("arraybuffer"));
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="tecnix-stock-${range.toLowerCase()}.pdf"`,
      },
    });
  }

  if (type === "rankings") {
    if (format === "csv") {
      return toCsvResponse(
        `tecnix-rankings-${range.toLowerCase()}.csv`,
        ["SKU", "Producto", "Rama", "Vistas", "Clics", "CTR %", "Agregados Carrito", "Vendidos", "Ingresos ARS", "Stock"],
        summary.rankings.topProducts.map((p) => [
          p.sku,
          p.name,
          p.branch,
          p.views,
          p.clicks,
          p.ctrPercent,
          p.addToCart,
          p.soldCount,
          p.revenueArs,
          p.stock,
        ])
      );
    }

    const doc = new jsPDF({ unit: "mm", format: "a4" });
    buildPdfHeader(doc, "Rankings y Rendimiento", `Período: ${range}`);
    let y = 40;
    doc.setFillColor(235, 240, 248);
    doc.rect(15, y - 5, 180, 7, "F");
    doc.setFontSize(8.5);
    doc.text("SKU", 17, y);
    doc.text("Producto", 44, y);
    doc.text("Vistas", 125, y);
    doc.text("CTR", 142, y);
    doc.text("Vend.", 156, y);
    doc.text("Ingresos ARS", 172, y);
    y += 7;
    for (const p of summary.rankings.topProducts) {
      doc.text(p.sku.slice(0, 13), 17, y);
      doc.text(p.name.slice(0, 42), 44, y);
      doc.text(String(p.views), 126, y);
      doc.text(`${p.ctrPercent}%`, 142, y);
      doc.text(String(p.soldCount), 158, y);
      doc.text(`$${p.revenueArs.toLocaleString("es-AR")}`, 172, y);
      y += 7;
    }
    const buf = Buffer.from(doc.output("arraybuffer"));
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="tecnix-rankings-${range.toLowerCase()}.pdf"`,
      },
    });
  }

  // Default: cashflow (Caja)
  if (format === "csv") {
    const orders = config.orders || [];
    return toCsvResponse(
      `tecnix-caja-${range.toLowerCase()}.csv`,
      ["Orden", "Remito X", "Fecha", "Cliente", "Estado", "Entrega", "Pago", "Subtotal ARS", "Envío ARS", "Total ARS"],
      orders.map((o) => [
        o.orderNumber,
        o.remitoXNumber,
        new Date(o.createdAt).toLocaleString("es-AR"),
        o.customerName,
        o.status,
        o.deliveryMethod,
        o.paymentMethod,
        o.subtotal,
        o.shippingCost,
        o.total,
      ])
    );
  }

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  buildPdfHeader(doc, "Reporte de Caja", `Período: ${range}`);
  let y = 42;
  doc.setFontSize(11);
  doc.text("Resumen Financiero", 15, y);
  y += 8;
  doc.setFontSize(9.5);
  const lines = [
    `Órdenes Pagas: ${summary.cashflow.paidOrdersCount} (Pendientes: ${summary.cashflow.pendingOrdersCount})`,
    `Ingresos Brutos: $${summary.cashflow.grossRevenue.toLocaleString("es-AR")}`,
    `Subtotal Productos/Servicios: $${summary.cashflow.productsSubtotal.toLocaleString("es-AR")}`,
    `Ingresos por Envíos: $${summary.cashflow.shippingRevenue.toLocaleString("es-AR")}`,
    `Comisiones Estimadas Pasarela: -$${summary.cashflow.estimatedFees.toLocaleString("es-AR")}`,
    `Ingreso Neto Estimado: $${summary.cashflow.netEstimatedRevenue.toLocaleString("es-AR")}`,
    `Mercado Pago: $${summary.cashflow.byPaymentMethod.MERCADOPAGO.toLocaleString("es-AR")} | Transferencia: $${summary.cashflow.byPaymentMethod.BANK_TRANSFER.toLocaleString("es-AR")}`,
    `Rama Hardware: $${summary.cashflow.byBranch.HARDWARE.toLocaleString("es-AR")} | Rama Software: $${summary.cashflow.byBranch.SOFTWARE.toLocaleString("es-AR")}`,
  ];
  for (const line of lines) {
    doc.text(line, 15, y);
    y += 7;
  }

  const buf = Buffer.from(doc.output("arraybuffer"));
  return new NextResponse(buf, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="tecnix-caja-${range.toLowerCase()}.pdf"`,
    },
  });
}
