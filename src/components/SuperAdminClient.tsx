"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  Upload,
  Plus,
  Trash2,
  FileSpreadsheet,
  Video,
  MessageSquare,
  BellRing,
  Volume2,
  VolumeX,
  Truck,
  FileText,
  BarChart3,
} from "lucide-react";
import { AnalyticsDashboardTab } from "@/components/AnalyticsDashboardTab";
import type { SessionUser } from "@/lib/auth";
import type {
  BranchType,
  MediaType,
  ProductQuestion,
  StoreCmsConfig,
  StoreOrder,
  StoreProduct,
} from "@/lib/types";
import { APP_NAME, APP_VERSION } from "@/lib/version";

type AdminTab = "CMS" | "CATALOG" | "IMPORT" | "QUESTIONS" | "ORDERS" | "ANALYTICS";

interface AdminQuestion extends ProductQuestion {
  productName?: string;
}

const EMPTY_PRODUCT_FORM = {
  sku: "",
  name: "",
  branch: "HARDWARE" as BranchType,
  category: "Notebooks",
  normalPrice: "",
  offerPrice: "",
  offerStartsAt: "",
  offerEndsAt: "",
  offerEndsLabel: "",
  isLimitedOffer: false,
  stock: "10",
  weightKg: "",
  dimensionsCm: "",
  freeShipping: true,
  installments: "6 cuotas sin interés",
  imageUrl: "/images/hero-logo-tecnix.png",
  shortSpecs: "",
};

function playAlertTone() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.12, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.15);
    });
  } catch {}
}

export function SuperAdminClient({
  user,
  initialConfig,
}: {
  user: SessionUser;
  initialConfig: StoreCmsConfig;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("CMS");
  const [config, setConfig] = useState<StoreCmsConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [csvText, setCsvText] = useState(
    "sku,name,branch,category,normalPrice,offerPrice,stock,shortSpecs\nTX-SSD-1TB,SSD NVMe 1TB PCIe 4.0 7000MB/s,HARDWARE,Almacenamiento,145000,119000,25,M.2 2280 · Lectura 7000MB/s"
  );

  // Preguntas + Alert Visual & Sonoro
  const [questions, setQuestions] = useState<AdminQuestion[]>(
    (initialConfig.questions || []).map((q) => ({
      ...q,
      productName:
        initialConfig.products.find((p) => p.id === q.productId)?.name || "Producto",
    }))
  );
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevUnansweredRef = useRef<number>(
    (initialConfig.questions || []).filter((q) => !q.answer).length
  );

  // Pedidos
  const [orders, setOrders] = useState<StoreOrder[]>(initialConfig.orders || []);
  const [shippingQuoteDrafts, setShippingQuoteDrafts] = useState<Record<string, string>>({});

  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const unansweredCount = questions.filter((q) => !q.answer).length;

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 4000);
  };

  const pollQuestions = useCallback(async () => {
    try {
      const res = await fetch("/api/questions");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.questions)) {
        setQuestions(data.questions);
        if (
          typeof data.unansweredCount === "number" &&
          data.unansweredCount > prevUnansweredRef.current &&
          soundEnabled
        ) {
          playAlertTone();
        }
        prevUnansweredRef.current = data.unansweredCount;
      }
    } catch {}
  }, [soundEnabled]);

  useEffect(() => {
    if (prevUnansweredRef.current > 0 && soundEnabled) {
      playAlertTone();
    }
    const timer = setInterval(() => {
      void pollQuestions();
    }, 10000);
    return () => clearInterval(timer);
  }, [pollQuestions, soundEnabled]);

  const saveCms = async (nextConfig: StoreCmsConfig) => {
    setSaving(true);
    try {
      const res = await fetch("/api/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextConfig),
      });
      if (res.ok) {
        const updated = await res.json();
        setConfig(updated);
        notify("Cambios guardados y aplicados en la tienda.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFile = async (
    file: File,
    preset: "product" | "banner",
    onSuccess: (url: string, mediaType: MediaType) => void
  ) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("preset", preset);
    setSaving(true);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        onSuccess(data.url, data.mediaType);
        notify("Archivo optimizado y subido correctamente.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        sku: productForm.sku,
        name: productForm.name,
        branch: productForm.branch,
        category: productForm.category,
        normalPrice: Number(productForm.normalPrice) || 0,
        offerPrice: productForm.offerPrice ? Number(productForm.offerPrice) : null,
        offerStartsAt: productForm.offerStartsAt || null,
        offerEndsAt: productForm.offerEndsAt || null,
        offerEndsLabel: productForm.offerEndsLabel || undefined,
        isLimitedOffer: productForm.isLimitedOffer,
        stock: Number(productForm.stock) || 0,
        weightKg: productForm.weightKg ? Number(productForm.weightKg) : undefined,
        dimensionsCm: productForm.dimensionsCm || undefined,
        freeShipping: productForm.freeShipping,
        installments: productForm.installments,
        imageUrl: productForm.imageUrl,
        shortSpecs: productForm.shortSpecs,
      };

      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setConfig((prev) => ({ ...prev, products: data.products }));
        setProductForm(EMPTY_PRODUCT_FORM);
        setEditingId(null);
        notify(editingId ? "Producto actualizado." : "Producto creado en el catálogo.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEditProduct = (p: StoreProduct) => {
    setEditingId(p.id);
    setProductForm({
      sku: p.sku,
      name: p.name,
      branch: p.branch,
      category: p.category,
      normalPrice: String(p.normalPrice),
      offerPrice: p.offerPrice ? String(p.offerPrice) : "",
      offerStartsAt: p.offerStartsAt ? p.offerStartsAt.slice(0, 16) : "",
      offerEndsAt: p.offerEndsAt ? p.offerEndsAt.slice(0, 16) : "",
      offerEndsLabel: p.offerEndsLabel || "",
      isLimitedOffer: p.isLimitedOffer,
      stock: String(p.stock),
      weightKg: p.weightKg ? String(p.weightKg) : "",
      dimensionsCm: p.dimensionsCm || "",
      freeShipping: p.freeShipping,
      installments: p.installments,
      imageUrl: p.imageUrl,
      shortSpecs: p.shortSpecs,
    });
    setTab("CATALOG");
  };

  const handleDeleteProduct = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        setConfig((prev) => ({ ...prev, products: data.products }));
        notify("Producto eliminado.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleImportCsv = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csvText }),
      });
      const data = await res.json();
      if (res.ok) {
        setConfig((prev) => ({ ...prev, products: data.products }));
        notify(`Importación lista: ${data.createdCount} creados, ${data.updatedCount} actualizados.`);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAnswerQuestion = async (qId: string) => {
    const answer = (answerDrafts[qId] || "").trim();
    if (!answer) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/questions/${qId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer }),
      });
      if (res.ok) {
        setQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, answer } : q)));
        setAnswerDrafts((prev) => ({ ...prev, [qId]: "" }));
        notify("Respuesta publicada en la tienda.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    patch: { status?: string; shippingCost?: number }
  ) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.orders) {
        setOrders(data.orders);
        notify("Pedido actualizado.");
      }
    } finally {
      setSaving(false);
    }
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
                {APP_NAME} · Panel {isSuperAdmin ? "Super Admin" : "Admin"}
              </h1>
              <p className="text-xs text-slate-400">
                {user.email} · <span className="text-[#00e5c3] font-mono">{user.role}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
              title="Activar / silenciar alertas sonoras"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#00e5c3]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-500" />
              )}
              <span>{soundEnabled ? "Sonido ON" : "Silenciado"}</span>
            </button>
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

        {/* ALERTA VISUAL Y SONORA PARA PREGUNTAS SIN RESPONDER */}
        {unansweredCount > 0 && (
          <div className="animate-pulse rounded-2xl border-2 border-amber-400 bg-amber-500/15 p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg shadow-amber-500/10">
            <div className="flex items-center gap-3">
              <BellRing className="h-6 w-6 text-amber-300 shrink-0" />
              <div>
                <p className="text-sm font-extrabold text-amber-200">
                  ¡Tenés {unansweredCount} pregunta(s) de clientes sin responder!
                </p>
                <p className="text-xs text-amber-100/80">
                  Respondé rápido para no perder ventas.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTab("QUESTIONS")}
              className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-[#070b14]"
            >
              Responder ahora
            </button>
          </div>
        )}

        {/* Navegación por pestañas */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("CMS")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "CMS"
                ? "bg-[#00e5c3] text-[#070b14]"
                : "border border-slate-800 bg-[#0e1628] text-slate-300"
            }`}
          >
            <Sliders className="h-4 w-4" />
            CMS Hero &amp; Ofertas
          </button>
          <button
            type="button"
            onClick={() => setTab("CATALOG")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "CATALOG"
                ? "bg-[#00e5c3] text-[#070b14]"
                : "border border-slate-800 bg-[#0e1628] text-slate-300"
            }`}
          >
            <Package className="h-4 w-4" />
            Catálogo ({config.products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("IMPORT")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "IMPORT"
                ? "bg-[#00e5c3] text-[#070b14]"
                : "border border-slate-800 bg-[#0e1628] text-slate-300"
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Importar CSV
          </button>
          <button
            type="button"
            onClick={() => setTab("QUESTIONS")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "QUESTIONS"
                ? "bg-[#00e5c3] text-[#070b14]"
                : "border border-slate-800 bg-[#0e1628] text-slate-300"
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            Preguntas
            {unansweredCount > 0 && (
              <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] text-white">
                {unansweredCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab("ORDERS")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "ORDERS"
                ? "bg-[#00e5c3] text-[#070b14]"
                : "border border-slate-800 bg-[#0e1628] text-slate-300"
            }`}
          >
            <Truck className="h-4 w-4" />
            Pedidos &amp; Remitos ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("ANALYTICS")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "ANALYTICS"
                ? "bg-[#00e5c3] text-[#070b14]"
                : "border border-slate-800 bg-[#0e1628] text-slate-300"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            Analítica, Caja &amp; Insights
          </button>
        </div>

        {statusMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* TAB 1: CMS HERO Y VISIBILIDAD OFERTAS */}
        {tab === "CMS" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Flame className="h-6 w-6 text-amber-400 mt-0.5" />
                <div>
                  <h2 className="text-base font-bold text-white">
                    Mostrar &quot;Ofertas por Tiempo Limitado&quot; en Inicio
                  </h2>
                  <p className="text-xs text-slate-400">
                    Controla la visibilidad del bloque de ofertas especiales en la portada pública.
                  </p>
                </div>
              </div>
              <label className="inline-flex items-center gap-3 cursor-pointer rounded-xl border border-slate-700 bg-[#070b14] px-4 py-2.5">
                <input
                  type="checkbox"
                  checked={config.showLimitedOffers}
                  onChange={() => {
                    const next = { ...config, showLimitedOffers: !config.showLimitedOffers };
                    setConfig(next);
                    void saveCms(next);
                  }}
                  className="h-4 w-4 accent-[#00e5c3]"
                />
                <span className="text-xs font-bold text-white">
                  {config.showLimitedOffers ? "Visible" : "Oculto"}
                </span>
              </label>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">
                  Hero Carousel (Imágenes, MP4 o Enlaces de Video)
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveCms(config)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#00e5c3] px-4 py-2 text-xs font-bold text-[#070b14]"
                >
                  <Save className="h-4 w-4" />
                  Guardar Slides
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {config.heroSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="rounded-xl border border-slate-800 bg-[#070b14] p-4 space-y-2.5"
                  >
                    <p className="text-[11px] font-mono text-[#00e5c3]">Slide #{idx + 1}</p>
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          heroSlides: config.heroSlides.map((s) =>
                            s.id === slide.id ? { ...s, title: e.target.value } : s
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-slate-700 bg-[#0e1628] px-3 py-1.5 text-xs text-white"
                      placeholder="Título"
                    />
                    <select
                      value={slide.mediaType}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          heroSlides: config.heroSlides.map((s) =>
                            s.id === slide.id
                              ? { ...s, mediaType: e.target.value as MediaType }
                              : s
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-slate-700 bg-[#0e1628] px-3 py-1.5 text-xs text-white"
                    >
                      <option value="IMAGE">Imagen</option>
                      <option value="VIDEO_MP4">Video MP4</option>
                      <option value="VIDEO_EMBED">Enlace Video (Embed)</option>
                    </select>
                    <input
                      type="text"
                      value={slide.mediaUrl}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          heroSlides: config.heroSlides.map((s) =>
                            s.id === slide.id ? { ...s, mediaUrl: e.target.value } : s
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-slate-700 bg-[#0e1628] px-3 py-1.5 text-xs text-slate-300"
                      placeholder="URL imagen / MP4 / embed"
                    />
                    <label className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-700 py-1.5 text-[11px] text-[#00e5c3] cursor-pointer hover:bg-slate-800/60">
                      <Video className="h-3.5 w-3.5" />
                      <span>Subir Imagen o MP4</span>
                      <input
                        type="file"
                        accept="image/*,video/mp4"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            void handleUploadFile(f, "banner", (url, mediaType) => {
                              setConfig((prev) => ({
                                ...prev,
                                heroSlides: prev.heroSlides.map((s) =>
                                  s.id === slide.id ? { ...s, mediaUrl: url, mediaType } : s
                                ),
                              }));
                            });
                          }
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CRUD DE PRODUCTOS Y SERVICIOS */}
        {tab === "CATALOG" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSubmitProduct}
              className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-3"
            >
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#00e5c3]" />
                {editingId ? "Editar Producto / Servicio" : "Nuevo Producto / Servicio"}
              </h2>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="SKU"
                  value={productForm.sku}
                  onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                />
                <select
                  value={productForm.branch}
                  onChange={(e) =>
                    setProductForm({ ...productForm, branch: e.target.value as BranchType })
                  }
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                >
                  <option value="HARDWARE">HARDWARE</option>
                  <option value="SOFTWARE">SOFTWARE</option>
                </select>
              </div>

              <input
                required
                placeholder="Nombre"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Categoría"
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  required
                  placeholder="Stock"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  required
                  placeholder="Precio Normal"
                  value={productForm.normalPrice}
                  onChange={(e) => setProductForm({ ...productForm, normalPrice: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  placeholder="Precio Oferta"
                  value={productForm.offerPrice}
                  onChange={(e) => setProductForm({ ...productForm, offerPrice: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] text-slate-400">Inicio oferta</label>
                  <input
                    type="datetime-local"
                    value={productForm.offerStartsAt}
                    onChange={(e) =>
                      setProductForm({ ...productForm, offerStartsAt: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2 py-1.5 text-[11px] text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Fin oferta</label>
                  <input
                    type="datetime-local"
                    value={productForm.offerEndsAt}
                    onChange={(e) =>
                      setProductForm({ ...productForm, offerEndsAt: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2 py-1.5 text-[11px] text-white"
                  />
                </div>
              </div>

              <input
                placeholder="Especificaciones cortas"
                value={productForm.shortSpecs}
                onChange={(e) => setProductForm({ ...productForm, shortSpecs: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
              />

              <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#00e5c3]/50 bg-[#070b14] py-2.5 text-xs text-[#00e5c3] cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>Subir imagen (Adaptador WebP)</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      void handleUploadFile(f, "product", (url) =>
                        setProductForm((prev) => ({ ...prev, imageUrl: url }))
                      );
                    }
                  }}
                />
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={productForm.isLimitedOffer}
                  onChange={(e) =>
                    setProductForm({ ...productForm, isLimitedOffer: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#00e5c3]"
                />
                <span>Destacar en Ofertas por Tiempo Limitado</span>
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] py-2.5 text-xs font-bold text-[#070b14]"
                >
                  {editingId ? "Guardar Cambios" : "Crear Producto"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setProductForm(EMPTY_PRODUCT_FORM);
                    }}
                    className="rounded-xl border border-slate-700 px-3 text-xs text-slate-300"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-3">
              <h2 className="text-base font-bold text-white">Catálogo Actual</h2>
              <div className="divide-y divide-slate-800 max-h-[560px] overflow-y-auto pr-1">
                {config.products.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-11 w-11 rounded-lg bg-[#070b14] object-contain p-1 border border-slate-800"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">{p.name}</p>
                        <p className="text-[11px] text-slate-400">
                          {p.sku} · {p.category} · Stock: {p.stock}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditProduct(p)}
                        className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] text-slate-200 hover:border-[#00e5c3]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="rounded-lg border border-red-500/30 p-1.5 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: IMPORTADOR CSV */}
        {tab === "IMPORT" && (
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
            <h2 className="text-base font-bold text-white">
              Importación Masiva por CSV
            </h2>
            <textarea
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#070b14] p-3 font-mono text-xs text-slate-200"
            />
            <button
              type="button"
              disabled={saving}
              onClick={handleImportCsv}
              className="inline-flex items-center gap-2 rounded-xl bg-[#00e5c3] px-5 py-2 text-xs font-bold text-[#070b14]"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Ejecutar Importación
            </button>
          </div>
        )}

        {/* TAB 4: PREGUNTAS Y RESPUESTAS CON ALERTA */}
        {tab === "QUESTIONS" && (
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-[#00e5c3]" />
              Preguntas de Clientes (Impactan directo en el Frontend)
            </h2>
            {questions.length === 0 ? (
              <p className="text-xs text-slate-400">No hay preguntas registradas todavía.</p>
            ) : (
              <div className="space-y-3">
                {questions.map((q) => (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      !q.answer
                        ? "border-amber-400/60 bg-amber-500/5"
                        : "border-slate-800 bg-[#070b14]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-[#00e5c3]">{q.productName}</span>
                      <span className="text-slate-400">
                        Por: {q.author} · {new Date(q.createdAt).toLocaleString("es-AR")}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-white">{q.question}</p>

                    {q.answer ? (
                      <p className="text-xs text-emerald-300 border-l-2 border-emerald-400 pl-3">
                        Respuesta publicada: {q.answer}
                      </p>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          type="text"
                          value={answerDrafts[q.id] || ""}
                          onChange={(e) =>
                            setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder="Escribí tu respuesta para el cliente..."
                          className="flex-1 rounded-lg border border-slate-700 bg-[#0e1628] px-3 py-2 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleAnswerQuestion(q.id)}
                          className="rounded-lg bg-[#00e5c3] px-4 py-2 text-xs font-bold text-[#070b14]"
                        >
                          Publicar Respuesta
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: PEDIDOS, COTIZACIÓN MANUAL Y REMITOS X */}
        {tab === "ORDERS" && (
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Truck className="h-5 w-5 text-[#00e5c3]" />
              Pedidos, Cotización Manual de Envío y Remito (X)
            </h2>
            {orders.length === 0 ? (
              <p className="text-xs text-slate-400">Todavía no hay pedidos registrados.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-slate-800 bg-[#070b14] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-white">
                          {ord.orderNumber} · {ord.customerName} ({ord.customerDniCuit})
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Remito X: {ord.remitoXNumber} · Modalidad: {ord.deliveryMethod} · Estado:{" "}
                          <span className="text-[#00e5c3] font-semibold">{ord.status}</span>
                        </p>
                      </div>
                      <a
                        href={`/api/orders/${ord.id}/remito`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#00e5c3]/40 bg-[#00e5c3]/10 px-3 py-1.5 text-xs font-bold text-[#00e5c3]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Remito (X) PDF
                      </a>
                    </div>

                    {ord.status === "PENDING_SHIPPING_QUOTE" && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                        <input
                          type="number"
                          placeholder="Costo envío manual (ARS)"
                          value={shippingQuoteDrafts[ord.id] || ""}
                          onChange={(e) =>
                            setShippingQuoteDrafts((prev) => ({
                              ...prev,
                              [ord.id]: e.target.value,
                            }))
                          }
                          className="rounded-lg border border-slate-700 bg-[#0e1628] px-3 py-1.5 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateOrder(ord.id, {
                              shippingCost: Number(shippingQuoteDrafts[ord.id] || 0),
                              status: "PENDING_PAYMENT",
                            })
                          }
                          className="rounded-lg bg-[#8b5cf6] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Asignar Envío Manual
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "ANALYTICS" && (
          <AnalyticsDashboardTab onJumpToCatalog={() => setTab("CATALOG")} />
        )}
      </div>
    </div>
  );
}
