"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  Lightbulb,
  RefreshCw,
  SearchX,
  Smartphone,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { AnalyticsRange, AnalyticsSummary } from "@/lib/types";

function formatArs(amount: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}

const RANGE_OPTIONS: Array<{ value: AnalyticsRange; label: string }> = [
  { value: "DAILY", label: "Hoy (24h)" },
  { value: "WEEKLY", label: "Semanal (7d)" },
  { value: "MONTHLY", label: "Mensual (30d)" },
  { value: "ANNUAL", label: "Anual (365d)" },
  { value: "ALL", label: "Histórico" },
];

export function AnalyticsDashboardTab({
  onJumpToCatalog,
}: {
  onJumpToCatalog: () => void;
}) {
  const [range, setRange] = useState<AnalyticsRange>("MONTHLY");
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSummary = useCallback(async (selectedRange: AnalyticsRange) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/analytics/summary?range=${selectedRange}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo cargar la analítica.");
        return;
      }
      setSummary(data as AnalyticsSummary);
    } catch {
      setError("Error de red al consultar analítica.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary(range);
  }, [range, loadSummary]);

  const exportUrl = (type: "cashflow" | "stock" | "rankings", format: "csv" | "pdf") =>
    `/api/analytics/export?type=${type}&format=${format}&range=${range}`;

  const maxFunnel = summary
    ? Math.max(
        1,
        summary.funnel.pageViews,
        summary.funnel.productViews,
        summary.funnel.addToCart,
        summary.funnel.checkoutStarts,
        summary.funnel.purchases
      )
    : 1;

  return (
    <div className="space-y-6">
      {/* Barra superior: selector de período + refresco */}
      <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#00e5c3]" />
            Inteligencia Comercial, Caja y Telemetría
          </h2>
          <p className="text-xs text-slate-400">
            Tracking First-Party en vivo, embudo de conversión, insights de crecimiento y reportes exportables.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                range === opt.value
                  ? "bg-[#00e5c3] text-[#070b14]"
                  : "border border-slate-700 bg-[#070b14] text-slate-300 hover:border-slate-500"
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => loadSummary(range)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#070b14] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#00e5c3]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {summary && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Ingresos Brutos</span>
                <Wallet className="h-4 w-4 text-[#00e5c3]" />
              </div>
              <p className="mt-2 text-2xl font-black text-white">
                {formatArs(summary.cashflow.grossRevenue)}
              </p>
              <p className="mt-1 text-[11px] text-emerald-400">
                Neto est.: {formatArs(summary.cashflow.netEstimatedRevenue)} ({summary.cashflow.paidOrdersCount} pagas)
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Embudo &amp; Conversión</span>
                <TrendingUp className="h-4 w-4 text-violet-400" />
              </div>
              <p className="mt-2 text-2xl font-black text-white">
                {summary.funnel.overallConversionPercent}%
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                CTR catálogo: <strong className="text-slate-200">{summary.funnel.ctrPercent}%</strong> · Carrito→Check:{" "}
                <strong className="text-slate-200">{summary.funnel.cartToCheckoutPercent}%</strong>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Instalaciones PWA</span>
                <Smartphone className="h-4 w-4 text-cyan-400" />
              </div>
              <p className="mt-2 text-2xl font-black text-white">
                {summary.pwa.installs}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Compras App: <strong className="text-[#00e5c3]">{summary.pwa.pwaPurchases}</strong> · Web:{" "}
                <strong className="text-slate-200">{summary.pwa.webPurchases}</strong>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Inventario &amp; Alertas</span>
                <AlertTriangle className="h-4 w-4 text-amber-400" />
              </div>
              <p className="mt-2 text-2xl font-black text-white">
                {summary.inventory.totalUnits} u.
              </p>
              <p className="mt-1 text-[11px] text-amber-300">
                {summary.inventory.criticalStockCount} críticos ({summary.inventory.outOfStockCount} sin stock) · Val.:{" "}
                {formatArs(summary.inventory.inventoryValueArs)}
              </p>
            </div>
          </div>

          {/* Insights de Crecimiento */}
          <div className="rounded-2xl border border-violet-500/30 bg-[#0e1628] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-300" />
                Motor de Insights de Crecimiento
              </h3>
              <span className="text-[11px] text-slate-400">
                Recomendaciones automáticas según tráfico, stock y búsquedas
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {summary.insights.map((ins) => (
                <div
                  key={ins.id}
                  className="rounded-xl border border-slate-800 bg-[#070b14] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-black ${
                        ins.severity === "HIGH"
                          ? "bg-red-500/20 text-red-300 border border-red-500/40"
                          : ins.severity === "MEDIUM"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                            : "bg-[#00e5c3]/15 text-[#00e5c3] border border-[#00e5c3]/30"
                      }`}
                    >
                      {ins.category}
                    </span>
                    {ins.productId && (
                      <button
                        type="button"
                        onClick={onJumpToCatalog}
                        className="text-[11px] font-semibold text-[#00e5c3] hover:underline"
                      >
                        Ir a Catálogo →
                      </button>
                    )}
                  </div>
                  <p className="text-xs font-bold text-white">{ins.title}</p>
                  <p className="text-[11px] text-slate-400">{ins.description}</p>
                  <p className="text-[11px] text-emerald-300 font-medium">
                    Acción: {ins.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Embudo + Desglose de Caja */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Embudo */}
            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#00e5c3]" />
                Embudo de Conversión
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Visitas a Tienda", val: summary.funnel.pageViews, color: "bg-cyan-400" },
                  { label: "Vistas de Producto", val: summary.funnel.productViews, color: "bg-[#00e5c3]" },
                  { label: "Agregados al Carrito", val: summary.funnel.addToCart, color: "bg-violet-400" },
                  { label: "Inicio de Checkout", val: summary.funnel.checkoutStarts, color: "bg-amber-400" },
                  { label: "Compras Confirmadas", val: summary.funnel.purchases, color: "bg-emerald-400" },
                ].map((step) => {
                  const pct = Math.max(4, Math.round((step.val / maxFunnel) * 100));
                  return (
                    <div key={step.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">{step.label}</span>
                        <span className="font-bold text-white">{step.val}</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-900 overflow-hidden">
                        <div className={`h-full rounded-full ${step.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Caja y Exportación */}
            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-emerald-400" />
                  Caja y Reportes Exportables
                </h3>
                <div className="flex gap-1.5">
                  <a
                    href={exportUrl("cashflow", "csv")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:border-emerald-400"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    Caja CSV
                  </a>
                  <a
                    href={exportUrl("cashflow", "pdf")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-1 text-[11px] font-bold text-cyan-300 hover:border-cyan-400"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Caja PDF
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
                  <p className="text-slate-400">Mercado Pago</p>
                  <p className="mt-1 text-base font-bold text-white">
                    {formatArs(summary.cashflow.byPaymentMethod.MERCADOPAGO)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
                  <p className="text-slate-400">Transferencia Bancaria</p>
                  <p className="mt-1 text-base font-bold text-white">
                    {formatArs(summary.cashflow.byPaymentMethod.BANK_TRANSFER)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
                  <p className="text-slate-400">Rama Hardware</p>
                  <p className="mt-1 text-base font-bold text-[#00e5c3]">
                    {formatArs(summary.cashflow.byBranch.HARDWARE)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
                  <p className="text-slate-400">Rama Software</p>
                  <p className="mt-1 text-base font-bold text-violet-300">
                    {formatArs(summary.cashflow.byBranch.SOFTWARE)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                <span>Envíos cobrados: {formatArs(summary.cashflow.shippingRevenue)} · Comisiones est.: -{formatArs(summary.cashflow.estimatedFees)}</span>
                <div className="flex gap-2">
                  <a
                    href={exportUrl("stock", "csv")}
                    className="inline-flex items-center gap-1 text-slate-200 hover:text-[#00e5c3]"
                  >
                    <Download className="h-3 w-3" /> Stock CSV
                  </a>
                  <a
                    href={exportUrl("stock", "pdf")}
                    className="inline-flex items-center gap-1 text-slate-200 hover:text-[#00e5c3]"
                  >
                    <Download className="h-3 w-3" /> Stock PDF
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Rankings + Búsquedas sin Resultados */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">
                  Ranking de Productos (Ventas, Vistas y CTR)
                </h3>
                <div className="flex gap-1.5">
                  <a
                    href={exportUrl("rankings", "csv")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-1 text-[11px] font-bold text-emerald-300"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" /> CSV
                  </a>
                  <a
                    href={exportUrl("rankings", "pdf")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-1 text-[11px] font-bold text-cyan-300"
                  >
                    <FileText className="h-3.5 w-3.5" /> PDF
                  </a>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3">Producto</th>
                      <th className="py-2 px-2 text-right">Vistas</th>
                      <th className="py-2 px-2 text-right">CTR</th>
                      <th className="py-2 px-2 text-right">Vendidos</th>
                      <th className="py-2 pl-2 text-right">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {summary.rankings.topProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2 pr-3">
                          <p className="font-semibold text-white line-clamp-1">{p.name}</p>
                          <p className="text-[10px] text-slate-500">{p.sku} · {p.branch}</p>
                        </td>
                        <td className="py-2 px-2 text-right text-slate-300">{p.views}</td>
                        <td className="py-2 px-2 text-right text-cyan-300">{p.ctrPercent}%</td>
                        <td className="py-2 px-2 text-right font-bold text-emerald-300">{p.soldCount}</td>
                        <td className={`py-2 pl-2 text-right font-bold ${p.stock <= 5 ? "text-amber-300" : "text-slate-300"}`}>
                          {p.stock}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <SearchX className="h-4 w-4 text-rose-400" />
                Búsquedas sin Resultados
              </h3>
              <p className="text-[11px] text-slate-400">
                Demanda insatisfecha detectada en el buscador de la tienda.
              </p>
              {summary.rankings.unmetSearches.length === 0 ? (
                <p className="rounded-xl border border-slate-800 bg-[#070b14] p-3 text-xs text-slate-400">
                  Sin búsquedas fallidas en este período.
                </p>
              ) : (
                <div className="space-y-2">
                  {summary.rankings.unmetSearches.map((s) => (
                    <div
                      key={s.query}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070b14] px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-white">&ldquo;{s.query}&rdquo;</span>
                      <span className="rounded-md bg-rose-500/20 px-2 py-0.5 text-[11px] font-bold text-rose-300">
                        {s.count}x
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
