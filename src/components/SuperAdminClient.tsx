"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Flame,
  Sliders,
  LogOut,
  ArrowLeft,
  Save,
  CheckCircle2,
  Package,
  BarChart3,
  FileSpreadsheet,
  Truck,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { StoreCmsConfig } from "@/lib/store";
import { APP_NAME, APP_VERSION } from "@/lib/version";

export function SuperAdminClient({
  user,
  initialConfig,
}: {
  user: SessionUser;
  initialConfig: StoreCmsConfig;
}) {
  const router = useRouter();
  const [config, setConfig] = useState<StoreCmsConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  const saveConfig = async (nextConfig: StoreCmsConfig) => {
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextConfig),
      });
      if (res.ok) {
        const updated = await res.json();
        setConfig(updated);
        setSavedMsg("Cambios guardados y aplicados en la tienda.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleLimitedOffers = () => {
    const next = { ...config, showLimitedOffers: !config.showLimitedOffers };
    setConfig(next);
    void saveConfig(next);
  };

  const handleToggleProductOffer = (productId: string) => {
    const next = {
      ...config,
      products: config.products.map((p) =>
        p.id === productId ? { ...p, isLimitedOffer: !p.isLimitedOffer } : p
      ),
    };
    setConfig(next);
  };

  const handleSlideTitleChange = (slideId: string, title: string) => {
    setConfig({
      ...config,
      heroSlides: config.heroSlides.map((s) => (s.id === slideId ? { ...s, title } : s)),
    });
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Topbar SuperAdmin */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-[#00e5c3]" />
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-white">
                {APP_NAME} · Panel {isSuperAdmin ? "Super Admin" : "Admin Operativo"}
              </h1>
              <p className="text-xs text-slate-400">
                Sesión: <span className="text-white font-semibold">{user.email}</span> · Rol:{" "}
                <span className="text-[#00e5c3] font-mono">{user.role}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg border border-[#00e5c3]/40 bg-[#00e5c3]/10 px-3 py-1.5 font-mono text-xs text-[#00e5c3]">
              Frontend &amp; Backend v{APP_VERSION}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Ver Tienda
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>

        {savedMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>{savedMsg}</span>
          </div>
        )}

        {/* Control de Visibilidad de Ofertas Especiales */}
        <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Flame className="h-6 w-6 text-amber-400 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-white">
                  Visibilidad de &quot;Ofertas por Tiempo Limitado&quot; en Inicio
                </h2>
                <p className="text-xs text-slate-400">
                  Activá o desactivá con un clic si el bloque de ofertas especiales se muestra en la portada pública.
                </p>
              </div>
            </div>

            <label className="inline-flex items-center gap-3 cursor-pointer select-none rounded-xl border border-slate-700 bg-[#070b14] px-4 py-2.5">
              <input
                type="checkbox"
                checked={config.showLimitedOffers}
                onChange={handleToggleLimitedOffers}
                className="h-4 w-4 accent-[#00e5c3]"
              />
              <span className="text-xs font-bold text-white">
                {config.showLimitedOffers ? "Visible en Tienda" : "Oculto en Tienda"}
              </span>
            </label>
          </div>
        </div>

        {/* Editor rápido del Hero Carousel */}
        <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders className="h-5 w-5 text-[#00e5c3]" />
              Slides del Hero Carousel Automático
            </h2>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveConfig(config)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00e5c3] px-4 py-2 text-xs font-bold text-[#070b14] hover:opacity-95 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Guardando..." : "Guardar CMS"}
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {config.heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className="rounded-xl border border-slate-800 bg-[#070b14] p-4 space-y-2"
              >
                <p className="text-[11px] font-mono text-[#00e5c3]">Slide #{idx + 1}</p>
                <input
                  type="text"
                  value={slide.title}
                  onChange={(e) => handleSlideTitleChange(slide.id, e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#0e1628] px-3 py-2 text-xs text-white outline-none focus:border-[#00e5c3]"
                />
                <p className="text-[11px] text-slate-400 line-clamp-2">{slide.subtitle}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Selector de productos en Oferta Especial */}
        <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Package className="h-5 w-5 text-[#8b5cf6]" />
              Productos en Oferta Especial
            </h2>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveConfig(config)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00e5c3]/50 bg-[#00e5c3]/15 px-3 py-1.5 text-xs font-bold text-[#00e5c3]"
            >
              <Save className="h-3.5 w-3.5" />
              Aplicar selección
            </button>
          </div>

          <div className="divide-y divide-slate-800">
            {config.products.map((prod) => (
              <div key={prod.id} className="flex items-center justify-between py-2.5 gap-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">{prod.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {prod.sku} · {prod.category}
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 shrink-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prod.isLimitedOffer}
                    onChange={() => handleToggleProductOffer(prod.id)}
                    className="h-4 w-4 accent-[#00e5c3]"
                  />
                  <span>Mostrar en Ofertas</span>
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Módulos internos reservados para Super Admin / Admin */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-4">
            <FileSpreadsheet className="h-5 w-5 text-[#00e5c3] mb-2" />
            <h3 className="text-sm font-bold text-white">Cuentas Claras (Fenix BA)</h3>
            <p className="text-xs text-slate-400 mt-1">
              Órdenes de pedido, órdenes de pago, recibos y comprobantes internos.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-4">
            <Truck className="h-5 w-5 text-[#00e5c3] mb-2" />
            <h3 className="text-sm font-bold text-white">Logística Dual &amp; Remito (X)</h3>
            <p className="text-xs text-slate-400 mt-1">
              Cotización automática y manual desde Lanús Oeste a toda Argentina.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-4">
            <BarChart3 className="h-5 w-5 text-[#8b5cf6] mb-2" />
            <h3 className="text-sm font-bold text-white">Analítica &amp; Caja</h3>
            <p className="text-xs text-slate-400 mt-1">
              {isSuperAdmin
                ? "Acceso total de Super Admin a caja diaria/mensual/anual y métricas."
                : "Acceso operativo Admin (caja global restringida a Super Admin)."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
