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
  Upload,
  Plus,
  Trash2,
  FileSpreadsheet,
  Video,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { BranchType, MediaType, StoreCmsConfig, StoreProduct } from "@/lib/store";
import { APP_NAME, APP_VERSION } from "@/lib/version";

type AdminTab = "CMS" | "CATALOG" | "IMPORT";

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

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 4000);
  };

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
            CRUD Productos &amp; Servicios ({config.products.length})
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
            Importador CSV / Excel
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
                  placeholder="SKU (ej. TX-NB-01)"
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
                placeholder="Nombre del producto o servicio"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Categoría (ej. Notebooks)"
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
                  placeholder="Precio Normal (ARS)"
                  value={productForm.normalPrice}
                  onChange={(e) => setProductForm({ ...productForm, normalPrice: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  placeholder="Precio Oferta (opcional)"
                  value={productForm.offerPrice}
                  onChange={(e) => setProductForm({ ...productForm, offerPrice: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] text-slate-400">Inicio vigencia oferta</label>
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
                  <label className="text-[10px] text-slate-400">Fin vigencia oferta</label>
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

              <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#00e5c3]/50 bg-[#070b14] py-2.5 text-xs text-[#00e5c3] cursor-pointer hover:bg-slate-900">
                <Upload className="h-4 w-4" />
                <span>Subir imagen (Adaptador WebP automático)</span>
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

        {/* TAB 3: IMPORTADOR CSV / EXCEL */}
        {tab === "IMPORT" && (
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
            <h2 className="text-base font-bold text-white">
              Importación Masiva por CSV (Listas de Precios y Stock)
            </h2>
            <p className="text-xs text-slate-400">
              Pegá el contenido CSV (separado por coma o punto y coma) o cargá un archivo `.csv`. Si el SKU ya existe, actualiza precio y stock automáticamente.
            </p>
            <textarea
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#070b14] p-3 font-mono text-xs text-slate-200"
            />
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#070b14] px-4 py-2 text-xs text-slate-200 cursor-pointer">
                <Upload className="h-4 w-4 text-[#00e5c3]" />
                <span>Cargar archivo .csv</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setCsvText(await f.text());
                  }}
                />
              </label>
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
          </div>
        )}
      </div>
    </div>
  );
}
