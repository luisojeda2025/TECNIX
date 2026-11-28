import Link from "next/link";
import {
  Activity,
  BarChart3,
  Box,
  FileSpreadsheet,
  Layers,
  ShieldCheck,
  Truck,
  ArrowLeft,
} from "lucide-react";
import { APP_NAME, APP_VERSION, SUPPLIER_NAME } from "@/lib/version";

const ADMIN_MODULES = [
  {
    title: "CMS Frontend Total",
    desc: "CRUD de banners, carruseles, ofertas temporales y videos MP4 / embeds.",
    icon: Layers,
    status: "Fase 1",
  },
  {
    title: "Catálogo Hardware & Software",
    desc: "CRUD de productos/servicios, adaptador de imágenes e importación Excel.",
    icon: Box,
    status: "Fase 1",
  },
  {
    title: `Cuentas Claras (${SUPPLIER_NAME})`,
    desc: "Órdenes de pedido, órdenes de pago, recibos y bóveda de comprobantes.",
    icon: FileSpreadsheet,
    status: "Fase 2",
  },
  {
    title: "Logística Dual Nacional",
    desc: "Cálculo automático por peso/volumen/distancia y cotización manual.",
    icon: Truck,
    status: "Fase 2",
  },
  {
    title: "Analítica & Insights en Vivo",
    desc: "Clics, vistas, instalaciones PWA, embudo y alertas de crecimiento.",
    icon: Activity,
    status: "Fase 3",
  },
  {
    title: "Caja Diaria / Mensual / Anual",
    desc: "Reportes financieros exportables a Excel, CSV y PDF.",
    icon: BarChart3,
    status: "Fase 3",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-[#00e5c3]" />
            <div>
              <h1 className="text-2xl font-extrabold text-white">
                {APP_NAME} · Dashboard Super Admin
              </h1>
              <p className="text-xs text-slate-400">
                Control total de ventas, CMS, logística y cuentas con {SUPPLIER_NAME}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-lg border border-[#00e5c3]/40 bg-[#00e5c3]/10 px-3 py-1.5 font-mono text-xs text-[#00e5c3]">
              Backend &amp; Frontend v{APP_VERSION}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver a Tienda
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ADMIN_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 hover:border-[#8b5cf6]/50 transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <Icon className="h-6 w-6 text-[#00e5c3]" />
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-purple-300">
                    {mod.status}
                  </span>
                </div>
                <h2 className="font-bold text-white">{mod.title}</h2>
                <p className="mt-1.5 text-xs text-slate-400">{mod.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
