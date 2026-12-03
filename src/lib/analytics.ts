import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  AnalyticsEvent,
  AnalyticsEventType,
  AnalyticsRange,
  AnalyticsSummary,
  GrowthInsight,
  OrderStatus,
  StoreCmsConfig,
  StoreOrder,
} from "@/lib/types";
import { isOfferActiveNow } from "@/lib/types";

const ANALYTICS_PATH = path.join(process.cwd(), "data", "analytics.json");
const MAX_EVENTS = 10000;

const PAID_STATUSES: OrderStatus[] = [
  "PAID",
  "READY_FOR_PICKUP",
  "SHIPPED",
  "DELIVERED",
];

function ensureAnalyticsFile() {
  const dir = path.dirname(ANALYTICS_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(ANALYTICS_PATH)) {
    fs.writeFileSync(ANALYTICS_PATH, "[]", "utf8");
  }
}

export function readAnalyticsEvents(): AnalyticsEvent[] {
  ensureAnalyticsFile();
  try {
    const raw = fs.readFileSync(ANALYTICS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalyticsEvent[]) : [];
  } catch {
    return [];
  }
}

export function appendAnalyticsEvent(input: {
  type: AnalyticsEventType;
  productId?: string;
  path?: string;
  query?: string;
  resultsCount?: number;
  orderId?: string;
  value?: number;
  isPwa?: boolean;
  sessionId?: string;
}): AnalyticsEvent {
  ensureAnalyticsFile();
  const events = readAnalyticsEvents();
  const event: AnalyticsEvent = {
    id: `evt-${crypto.randomUUID().slice(0, 8)}`,
    type: input.type,
    productId: input.productId,
    path: input.path,
    query: input.query?.trim().slice(0, 100),
    resultsCount: input.resultsCount,
    orderId: input.orderId,
    value: input.value,
    isPwa: Boolean(input.isPwa),
    sessionId: input.sessionId?.slice(0, 48),
    createdAt: new Date().toISOString(),
  };
  events.push(event);
  const trimmed =
    events.length > MAX_EVENTS ? events.slice(events.length - MAX_EVENTS) : events;
  fs.writeFileSync(ANALYTICS_PATH, JSON.stringify(trimmed, null, 2), "utf8");
  return event;
}

function getRangeCutoff(range: AnalyticsRange, now = Date.now()): number {
  const dayMs = 24 * 60 * 60 * 1000;
  switch (range) {
    case "DAILY":
      return now - dayMs;
    case "WEEKLY":
      return now - 7 * dayMs;
    case "MONTHLY":
      return now - 30 * dayMs;
    case "ANNUAL":
      return now - 365 * dayMs;
    case "ALL":
    default:
      return 0;
  }
}

function isInRange(isoDate: string, cutoff: number): boolean {
  if (cutoff <= 0) return true;
  const ts = Date.parse(isoDate);
  return !Number.isNaN(ts) && ts >= cutoff;
}

export function computeAnalyticsSummary(
  config: StoreCmsConfig,
  range: AnalyticsRange = "MONTHLY"
): AnalyticsSummary {
  const cutoff = getRangeCutoff(range);
  const allEvents = readAnalyticsEvents();
  const events = allEvents.filter((e) => isInRange(e.createdAt, cutoff));
  const orders = (config.orders || []).filter((o) =>
    isInRange(o.createdAt, cutoff)
  );
  const products = config.products || [];
  const productMap = new Map(products.map((p) => [p.id, p]));

  // Funnel & PWA
  let pageViews = 0;
  let productViews = 0;
  let productClicks = 0;
  let addToCart = 0;
  let checkoutStarts = 0;
  let trackedPurchases = 0;
  let pwaInstalls = 0;
  let pwaPurchases = 0;
  let webPurchases = 0;

  const productStats = new Map<
    string,
    { views: number; clicks: number; addToCart: number; revenueArs: number; orderQty: number }
  >();
  const ensureProdStat = (id: string) => {
    let s = productStats.get(id);
    if (!s) {
      s = { views: 0, clicks: 0, addToCart: 0, revenueArs: 0, orderQty: 0 };
      productStats.set(id, s);
    }
    return s;
  };

  const unmetSearchMap = new Map<string, number>();

  for (const ev of events) {
    switch (ev.type) {
      case "PAGE_VIEW":
        pageViews++;
        break;
      case "PRODUCT_VIEW":
        productViews++;
        if (ev.productId) ensureProdStat(ev.productId).views++;
        break;
      case "PRODUCT_CLICK":
        productClicks++;
        if (ev.productId) ensureProdStat(ev.productId).clicks++;
        break;
      case "ADD_TO_CART":
        addToCart++;
        if (ev.productId) ensureProdStat(ev.productId).addToCart++;
        break;
      case "CHECKOUT_START":
        checkoutStarts++;
        break;
      case "PURCHASE":
        trackedPurchases++;
        if (ev.isPwa) pwaPurchases++;
        else webPurchases++;
        break;
      case "PWA_INSTALL":
        pwaInstalls++;
        break;
      case "SEARCH":
        if (ev.query && ev.resultsCount === 0 && ev.query.length >= 2) {
          const key = ev.query.toLowerCase();
          unmetSearchMap.set(key, (unmetSearchMap.get(key) || 0) + 1);
        }
        break;
    }
  }

  // Cashflow from real orders
  let paidOrdersCount = 0;
  let pendingOrdersCount = 0;
  let grossRevenue = 0;
  let productsSubtotal = 0;
  let shippingRevenue = 0;
  let estimatedFees = 0;
  let mpRevenue = 0;
  let bankRevenue = 0;
  let hardwareRevenue = 0;
  let softwareRevenue = 0;

  for (const order of orders as StoreOrder[]) {
    if (order.status === "CANCELLED") continue;
    if (PAID_STATUSES.includes(order.status)) {
      paidOrdersCount++;
      grossRevenue += order.total;
      productsSubtotal += order.subtotal;
      shippingRevenue += order.shippingCost || 0;

      if (order.paymentMethod === "MERCADOPAGO") {
        mpRevenue += order.total;
        // Comisión estimada Mercado Pago (4.5%)
        estimatedFees += Math.round(order.total * 0.045);
      } else {
        bankRevenue += order.total;
      }

      for (const item of order.items) {
        const prod = productMap.get(item.productId);
        if (prod?.branch === "SOFTWARE") {
          softwareRevenue += item.subtotal;
        } else {
          hardwareRevenue += item.subtotal;
        }
        const st = ensureProdStat(item.productId);
        st.revenueArs += item.subtotal;
        st.orderQty += item.quantity;
      }
    } else {
      pendingOrdersCount++;
    }
  }

  const purchases = Math.max(trackedPurchases, paidOrdersCount);
  if (pwaPurchases + webPurchases < paidOrdersCount) {
    webPurchases += paidOrdersCount - (pwaPurchases + webPurchases);
  }

  const baseViews = Math.max(pageViews, productViews, 1);
  const ctrPercent = Number(((productClicks / baseViews) * 100).toFixed(1));
  const cartToCheckoutPercent =
    addToCart > 0
      ? Number(((checkoutStarts / addToCart) * 100).toFixed(1))
      : 0;
  const overallConversionPercent = Number(
    ((purchases / baseViews) * 100).toFixed(2)
  );

  // Inventory
  let totalUnits = 0;
  let criticalStockCount = 0;
  let outOfStockCount = 0;
  let inventoryValueArs = 0;
  const criticalProducts: AnalyticsSummary["inventory"]["criticalProducts"] = [];

  for (const p of products) {
    totalUnits += p.stock;
    const activePrice = isOfferActiveNow(p) && p.offerPrice ? p.offerPrice : p.normalPrice;
    inventoryValueArs += activePrice * p.stock;
    if (p.stock === 0) {
      outOfStockCount++;
      criticalStockCount++;
      criticalProducts.push({
        id: p.id,
        sku: p.sku,
        name: p.name,
        stock: p.stock,
        soldCount: p.soldCount,
        normalPrice: p.normalPrice,
      });
    } else if (p.stock <= 5) {
      criticalStockCount++;
      criticalProducts.push({
        id: p.id,
        sku: p.sku,
        name: p.name,
        stock: p.stock,
        soldCount: p.soldCount,
        normalPrice: p.normalPrice,
      });
    }
  }

  // Rankings
  const topProducts = products
    .map((p) => {
      const st = productStats.get(p.id) || {
        views: 0,
        clicks: 0,
        addToCart: 0,
        revenueArs: 0,
        orderQty: 0,
      };
      const views = st.views;
      const clicks = st.clicks;
      const ctr =
        views > 0 ? Number(((clicks / views) * 100).toFixed(1)) : 0;
      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        branch: p.branch,
        views,
        clicks,
        addToCart: st.addToCart,
        ctrPercent: ctr,
        soldCount: p.soldCount + st.orderQty,
        revenueArs: st.revenueArs,
        stock: p.stock,
      };
    })
    .sort((a, b) => b.soldCount - a.soldCount || b.views - a.views)
    .slice(0, 12);

  const unmetSearches = Array.from(unmetSearchMap.entries())
    .map(([query, count]) => ({ query, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Insights de Crecimiento
  const insights: GrowthInsight[] = [];

  for (const p of topProducts) {
    const prod = productMap.get(p.id);
    if (!prod) continue;

    if (p.stock <= 5 && p.soldCount >= 5) {
      insights.push({
        id: `ins-stock-${p.id}`,
        severity: p.stock === 0 ? "HIGH" : "MEDIUM",
        category: "STOCK",
        title:
          p.stock === 0
            ? `Sin stock: ${p.name.slice(0, 42)}`
            : `Stock crítico (${p.stock} u.): ${p.name.slice(0, 38)}`,
        description: `Registra ${p.soldCount} ventas acumuladas y riesgo de quiebre de stock.`,
        recommendation:
          "Reponer unidades con Fenix BA desde Catálogo antes de perder tráfico orgánico.",
        productId: p.id,
      });
    }

    if (p.views + p.clicks >= 10 && p.addToCart === 0) {
      insights.push({
        id: `ins-conv-${p.id}`,
        severity: "OPPORTUNITY",
        category: "CONVERSION",
        title: `Alto interés sin carrito: ${p.name.slice(0, 38)}`,
        description: `${p.views} vistas y ${p.clicks} clics en el período, pero 0 agregados al carrito.`,
        recommendation: isOfferActiveNow(prod)
          ? "Revisar costo de envío, cuotas o descripción técnica en la ficha."
          : "Activar una Oferta Especial temporal (ej. 10-15% OFF) para destrabar conversión.",
        productId: p.id,
      });
    }
  }

  if (topProducts[0] && topProducts[0].soldCount > 0) {
    const star = topProducts[0];
    insights.push({
      id: `ins-star-${star.id}`,
      severity: "OPPORTUNITY",
      category: "STAR_PRODUCT",
      title: `Producto estrella: ${star.name.slice(0, 40)}`,
      description: `Lidera el ranking con ${star.soldCount} unidades vendidas.`,
      recommendation:
        "Destacalo en el primer slide del Hero CMS o en campañas de Meta/Google Shopping.",
      productId: star.id,
    });
  }

  if (unmetSearches.length > 0) {
    const topSearch = unmetSearches[0];
    insights.push({
      id: `ins-demand-${topSearch.query}`,
      severity: "HIGH",
      category: "DEMAND",
      title: `Demanda insatisfecha: "${topSearch.query}"`,
      description: `Se buscó ${topSearch.count} ${topSearch.count === 1 ? "vez" : "veces"} sin resultados en catálogo.`,
      recommendation:
        "Evaluar incorporar este producto/categoría desde la lista de Fenix BA.",
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "ins-healthy",
      severity: "OPPORTUNITY",
      category: "STAR_PRODUCT",
      title: "Sistema de telemetría activo y recopilando señales",
      description:
        "A medida que ingresen visitas, búsquedas y compras, el motor detectará cuellos de botella y oportunidades automáticamente.",
      recommendation:
        "Compartí la tienda o probá búsquedas y productos para poblar el embudo en tiempo real.",
    });
  }

  return {
    range,
    generatedAt: new Date().toISOString(),
    funnel: {
      pageViews,
      productViews,
      productClicks,
      addToCart,
      checkoutStarts,
      purchases,
      ctrPercent,
      cartToCheckoutPercent,
      overallConversionPercent,
    },
    pwa: {
      installs: pwaInstalls,
      pwaPurchases,
      webPurchases,
    },
    cashflow: {
      paidOrdersCount,
      pendingOrdersCount,
      grossRevenue,
      productsSubtotal,
      shippingRevenue,
      estimatedFees,
      netEstimatedRevenue: Math.max(0, grossRevenue - estimatedFees),
      byPaymentMethod: {
        MERCADOPAGO: mpRevenue,
        BANK_TRANSFER: bankRevenue,
      },
      byBranch: {
        HARDWARE: hardwareRevenue,
        SOFTWARE: softwareRevenue,
      },
    },
    inventory: {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.isActive).length,
      totalUnits,
      criticalStockCount,
      outOfStockCount,
      inventoryValueArs,
      criticalProducts: criticalProducts.slice(0, 10),
    },
    rankings: {
      topProducts,
      unmetSearches,
    },
    insights: insights.slice(0, 8),
  };
}
