"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Code2,
  CheckCircle2,
  Sparkles,
  Send,
  Layers,
  Smartphone,
  Cpu,
} from "lucide-react";
import { APP_NAME, APP_COUNTRY, APP_VERSION } from "@/lib/version";

const PROJECT_TYPES = [
  { id: "ecommerce", label: "E-Commerce Profesional", base: 1850000 },
  { id: "erp", label: "Sistema de Gestión / ERP a Medida", base: 1450000 },
  { id: "app", label: "App Web / Móvil Instalable", base: 1650000 },
  { id: "ia", label: "Automatización e Integraciones con IA", base: 980000 },
];

const ADDON_MODULES = [
  { id: "mp", label: "Pasarela de pagos (Mercado Pago / Tarjetas)", price: 320000 },
  { id: "admin", label: "Panel Super Admin con métricas en vivo", price: 380000 },
  { id: "shipping", label: "Integración logística nacional", price: 290000 },
  { id: "seo", label: "SEO Técnico + Google Merchant + Meta API", price: 240000 },
];

function formatArs(amount: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function SoftwareQuoteClient() {
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0].id);
  const [selectedModules, setSelectedModules] = useState<string[]>(["mp", "admin"]);
  const [urgency, setUrgency] = useState<"Estándar" | "Express">("Estándar");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [quoteId, setQuoteId] = useState<string | null>(null);

  const estimatedTotal = useMemo(() => {
    const base = PROJECT_TYPES.find((p) => p.id === projectType)?.base || 1500000;
    const mods = selectedModules.reduce((acc, mId) => {
      const m = ADDON_MODULES.find((x) => x.id === mId);
      return acc + (m?.price || 0);
    }, 0);
    const mult = urgency === "Express" ? 1.2 : 1;
    return Math.round((base + mods) * mult);
  }, [projectType, selectedModules, urgency]);

  const toggleModule = (id: string) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const typeLabel = PROJECT_TYPES.find((p) => p.id === projectType)?.label || projectType;
      const moduleLabels = selectedModules.map(
        (id) => ADDON_MODULES.find((m) => m.id === id)?.label || id
      );
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          clientPhone,
          projectType: typeLabel,
          modules: moduleLabels,
          urgency,
          estimatedArs: estimatedTotal,
          notes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.quote?.id) {
        setQuoteId(data.quote.id);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#070b14]/95 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/images/hero-logo-tecnix.png"
              alt={APP_NAME}
              className="h-9 w-9 object-contain"
            />
            <span className="text-lg font-black bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] bg-clip-text text-transparent">
              {APP_NAME}
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-[#00e5c3]"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a la tienda
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 md:py-12 space-y-10">
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8b5cf6]/40 bg-[#8b5cf6]/15 px-3 py-1 text-xs font-semibold text-purple-200">
            <Sparkles className="h-3.5 w-3.5 text-[#00e5c3]" />
            Ingeniería de Software &amp; Soluciones a Medida
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            Diseñamos el sistema que tu empresa necesita para escalar
          </h1>
          <p className="text-sm md:text-base text-slate-300">
            Simulá el presupuesto de tu plataforma web, app móvil o sistema de gestión y recibí una propuesta técnica detallada con financiación por hitos.
          </p>
        </section>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5">
            <Layers className="h-6 w-6 text-[#00e5c3] mb-2" />
            <h2 className="font-bold text-white text-sm">Arquitectura Moderna</h2>
            <p className="text-xs text-slate-400 mt-1">
              Sistemas rápidos, seguros y preparados para crecer sin límites.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5">
            <Smartphone className="h-6 w-6 text-[#8b5cf6] mb-2" />
            <h2 className="font-bold text-white text-sm">Experiencia Móvil Nativa</h2>
            <p className="text-xs text-slate-400 mt-1">
              Interfaces fluidas instalables en Android e iOS desde el navegador.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5">
            <Cpu className="h-6 w-6 text-[#00e5c3] mb-2" />
            <h2 className="font-bold text-white text-sm">Automatización e IA</h2>
            <p className="text-xs text-slate-400 mt-1">
              Conexión con pagos, logística, WhatsApp y reportes en tiempo real.
            </p>
          </div>
        </div>

        {/* Simulador / Cotizador Interactivo */}
        <section className="rounded-3xl border border-slate-800 bg-[#0e1628] p-6 md:p-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Code2 className="h-5 w-5 text-[#00e5c3]" />
              Cotizador Interactivo de Proyectos
            </h2>

            <div>
              <p className="text-xs font-bold text-slate-300 mb-2.5">1. Tipo de solución</p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {PROJECT_TYPES.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setProjectType(pt.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      projectType === pt.id
                        ? "border-[#00e5c3] bg-[#00e5c3]/10 text-white"
                        : "border-slate-800 bg-[#070b14] text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <p className="text-xs font-bold">{pt.label}</p>
                    <p className="text-[11px] text-[#00e5c3] mt-1">Desde {formatArs(pt.base)}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-300 mb-2.5">2. Módulos adicionales</p>
              <div className="space-y-2">
                {ADDON_MODULES.map((m) => (
                  <label
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070b14] px-3.5 py-2.5 cursor-pointer hover:border-slate-600"
                  >
                    <span className="flex items-center gap-2.5 text-xs text-slate-200">
                      <input
                        type="checkbox"
                        checked={selectedModules.includes(m.id)}
                        onChange={() => toggleModule(m.id)}
                        className="h-4 w-4 accent-[#00e5c3]"
                      />
                      {m.label}
                    </span>
                    <span className="text-xs font-semibold text-[#00e5c3]">
                      +{formatArs(m.price)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-300 mb-2.5">3. Prioridad de entrega</p>
              <div className="flex gap-3">
                {(["Estándar", "Express"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUrgency(u)}
                    className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                      urgency === u
                        ? "border-[#8b5cf6] bg-[#8b5cf6]/20 text-white"
                        : "border-slate-800 bg-[#070b14] text-slate-400"
                    }`}
                  >
                    {u === "Express" ? "Express (+20% prioridad)" : "Estándar"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#070b14] p-6 flex flex-col justify-between space-y-5">
            <div>
              <p className="text-xs text-slate-400">Inversión estimada del proyecto</p>
              <p className="text-3xl md:text-4xl font-black text-white mt-1">
                {formatArs(estimatedTotal)}
              </p>
              <p className="text-[11px] text-[#00e5c3] mt-1">
                Financiación por hitos (ej. 50% inicio · 50% entrega)
              </p>
            </div>

            {quoteId ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2">
                <p className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  ¡Solicitud #{quoteId} registrada!
                </p>
                <p className="text-xs text-slate-300">
                  Nuestro equipo técnico revisará tu configuración y te contactará a la brevedad.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  required
                  placeholder="Tu nombre o empresa"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#0e1628] px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  type="email"
                  placeholder="Email de contacto"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#0e1628] px-3 py-2 text-xs text-white"
                />
                <input
                  placeholder="WhatsApp / Teléfono"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#0e1628] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={2}
                  placeholder="Contanos brevemente tu idea..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#0e1628] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] py-3 text-xs font-bold text-[#070b14]"
                >
                  <Send className="h-4 w-4" />
                  {sending ? "Enviando..." : "Solicitar presupuesto formal"}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-[#070b14] py-6 px-4 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            © {new Date().getFullYear()} <strong className="text-white">{APP_NAME}</strong> ·{" "}
            {APP_COUNTRY} · Todos los derechos reservados.
          </p>
          <p className="font-mono text-slate-500">v{APP_VERSION}</p>
        </div>
      </footer>
    </div>
  );
}
