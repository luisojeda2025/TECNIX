"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  Truck,
  ShieldCheck,
  CreditCard,
  MessageSquare,
  Send,
  ShoppingCart,
  CheckCircle2,
  ZoomIn,
  MapPin,
} from "lucide-react";
import {
  isOfferActiveNow,
  type ProductQuestion,
  type StoreProduct,
} from "@/lib/types";
import { APP_NAME, APP_VERSION, APP_COUNTRY } from "@/lib/version";
import { trackEvent } from "@/lib/track";

function formatArs(amount: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ProductDetailClient({
  product,
  related,
  initialQuestions,
  isAuthenticated,
  userName,
}: {
  product: StoreProduct;
  related: StoreProduct[];
  initialQuestions: ProductQuestion[];
  isAuthenticated: boolean;
  userName: string | null;
}) {
  const [zoomed, setZoomed] = useState(false);
  const [postalCode, setPostalCode] = useState("");
  const [shippingQuote, setShippingQuote] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ProductQuestion[]>(initialQuestions);
  const [questionText, setQuestionText] = useState("");
  const [sendingQ, setSendingQ] = useState(false);
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    trackEvent({
      type: "PRODUCT_VIEW",
      productId: product.id,
      path: `/producto/${product.id}`,
    });
  }, [product.id]);

  const offerValid = isOfferActiveNow(product);
  const finalPrice = offerValid && product.offerPrice ? product.offerPrice : product.normalPrice;
  const discount =
    offerValid && product.offerPrice
      ? Math.round(((product.normalPrice - product.offerPrice) / product.normalPrice) * 100)
      : 0;

  const handleCalculateShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const cp = postalCode.replace(/\D/g, "");
    if (cp.length < 4) {
      setShippingQuote("Ingresá un Código Postal válido de 4 dígitos (ej. 1824, 1425, 5000).");
      return;
    }
    if (product.branch === "SOFTWARE") {
      setShippingQuote("Entrega digital inmediata sin costo de envío.");
      return;
    }
    if (product.freeShipping) {
      setShippingQuote(`Envío GRATIS a domicilio al CP ${cp} (llega en 24 a 72 hs hábiles).`);
      return;
    }
    const weight = product.weightKg || 1.5;
    const base = cp.startsWith("1") ? 6500 : 11900;
    const estimated = Math.round(base + weight * 1400);
    setShippingQuote(
      `Envío estimado al CP ${cp}: ${formatArs(estimated)} (o retiro sin cargo en GBA Sur).`
    );
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (questionText.trim().length < 4) return;
    setSendingQ(true);
    try {
      const res = await fetch(`/api/products/${product.id}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: questionText, author: "Comprador" }),
      });
      const data = await res.json();
      if (res.ok && data.question) {
        setQuestions((prev) => [data.question, ...prev]);
        setQuestionText("");
      }
    } finally {
      setSendingQ(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      {/* Header compacto */}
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
            Volver al catálogo
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 md:py-10 space-y-10">
        {/* Breadcrumb */}
        <div className="text-xs text-slate-400 flex items-center gap-2">
          <Link href="/" className="hover:text-[#00e5c3]">Inicio</Link>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="text-slate-200 truncate">{product.name}</span>
        </div>

        {/* Bloque principal estilo Mercado Libre */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Galería con zoom */}
          <div className="lg:col-span-7">
            <div
              onClick={() => setZoomed(!zoomed)}
              className="relative aspect-square md:aspect-[4/3] rounded-3xl border border-slate-800 bg-[#0e1628] p-6 flex items-center justify-center overflow-hidden cursor-zoom-in"
            >
              <img
                src={product.imageUrl}
                alt={product.name}
                className={`h-full w-full object-contain transition-transform duration-300 ${
                  zoomed ? "scale-125" : "scale-100"
                }`}
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] text-slate-300">
                <ZoomIn className="h-3.5 w-3.5 text-[#00e5c3]" />
                {zoomed ? "Click para alejar" : "Click para ampliar"}
              </span>
            </div>
          </div>

          {/* Panel de compra */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-800 bg-[#0e1628] p-6 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {product.branch === "SOFTWARE" ? "Servicio / Software" : "Nuevo"} · {product.soldCount} vendidos
                </span>
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <Star className="h-3.5 w-3.5 fill-amber-300" />
                  {product.rating.toFixed(1)}
                </span>
              </div>

              <h1 className="mt-2 text-xl md:text-2xl font-extrabold text-white leading-snug">
                {product.name}
              </h1>
              <p className="mt-2 text-xs text-slate-300">{product.shortSpecs}</p>

              <div className="mt-5 border-t border-slate-800 pt-4">
                {offerValid && product.offerPrice && (
                  <p className="text-sm text-slate-400 line-through">
                    {formatArs(product.normalPrice)}
                  </p>
                )}
                <div className="flex items-center gap-3">
                  <span className="text-3xl md:text-4xl font-black text-white">
                    {formatArs(finalPrice)}
                  </span>
                  {discount > 0 && (
                    <span className="rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-black text-[#070b14]">
                      {discount}% OFF
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-medium text-emerald-400 flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4" />
                  {product.installments}
                </p>
              </div>

              {/* Calculador de envío por CP */}
              {product.branch === "HARDWARE" && (
                <div className="mt-5 rounded-2xl border border-slate-800 bg-[#070b14] p-4 space-y-2.5">
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-[#00e5c3]" />
                    Calculá el envío a todo el país
                  </p>
                  <form onSubmit={handleCalculateShipping} className="flex gap-2">
                    <div className="flex-1 flex items-center rounded-xl border border-slate-700 bg-[#0e1628] px-3 py-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 mr-1.5" />
                      <input
                        type="text"
                        maxLength={8}
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="Tu Código Postal (ej. 1425)"
                        className="w-full bg-transparent text-xs text-white outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#00e5c3]/20 border border-[#00e5c3]/40 px-3 py-1.5 text-xs font-bold text-[#00e5c3] hover:bg-[#00e5c3] hover:text-[#070b14] transition"
                    >
                      Calcular
                    </button>
                  </form>
                  {shippingQuote && (
                    <p className="text-xs text-emerald-300">{shippingQuote}</p>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-300">
                Stock disponible: <strong className="text-white">{product.stock} unidades</strong>
              </p>

              {addedToast && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Producto listo para tu compra.</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  try {
                    const raw = localStorage.getItem("tecnix_cart");
                    const current = raw ? (JSON.parse(raw) as Array<{ product: StoreProduct; qty: number }>) : [];
                    const idx = current.findIndex((i) => i.product.id === product.id);
                    if (idx >= 0) {
                      current[idx].qty += 1;
                    } else {
                      current.push({ product, qty: 1 });
                    }
                    localStorage.setItem("tecnix_cart", JSON.stringify(current));
                  } catch {}
                  trackEvent({
                    type: "ADD_TO_CART",
                    productId: product.id,
                    value: finalPrice,
                    path: `/producto/${product.id}`,
                  });
                  setAddedToast(true);
                  window.location.href = "/checkout";
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] py-3.5 text-sm font-bold text-[#070b14] hover:opacity-95 transition"
              >
                <ShoppingCart className="h-4 w-4" />
                Comprar ahora
              </button>

              <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#00e5c3]" />
                Compra Protegida · Garantía oficial TECNIX
              </p>
            </div>
          </div>
        </div>

        {/* Preguntas y Respuestas */}
        <section className="rounded-3xl border border-slate-800 bg-[#0e1628] p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-[#00e5c3]" />
            Preguntas y respuestas
          </h2>

          {isAuthenticated ? (
            <form onSubmit={handleAskQuestion} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder={`Hola ${userName || ""}, escribí tu pregunta sobre este producto...`}
                className="flex-1 rounded-xl border border-slate-700 bg-[#070b14] px-4 py-2.5 text-sm text-white outline-none focus:border-[#00e5c3]"
              />
              <button
                type="submit"
                disabled={sendingQ}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00e5c3] px-5 py-2.5 text-xs font-bold text-[#070b14] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {sendingQ ? "Enviando..." : "Preguntar"}
              </button>
            </form>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-[#070b14] p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-300">
                Para realizar una pregunta debés estar registrado e iniciar sesión.
              </p>
              <Link
                href={`/login?redirect=/producto/${product.id}`}
                className="rounded-xl bg-[#00e5c3] px-4 py-2 text-xs font-bold text-[#070b14] hover:opacity-95"
              >
                Iniciá sesión para preguntar
              </Link>
            </div>
          )}

          {questions.length === 0 ? (
            <p className="text-xs text-slate-400">
              Todavía no hay preguntas. ¡Sé el primero en consultar!
            </p>
          ) : (
            <div className="divide-y divide-slate-800">
              {questions.map((q) => (
                <div key={q.id} className="py-3 space-y-1">
                  <p className="text-sm text-white font-medium">{q.question}</p>
                  {q.answer ? (
                    <p className="text-xs text-slate-300 pl-3 border-l-2 border-[#00e5c3]">
                      {q.answer}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      Recibida · Nuestro equipo te responderá a la brevedad.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Productos Relacionados */}
        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-extrabold text-white">
              Quienes vieron este producto también eligieron
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/producto/${r.id}`}
                  className="rounded-2xl border border-slate-800 bg-[#0e1628] p-4 hover:border-[#00e5c3]/50 transition flex flex-col justify-between"
                >
                  <div className="aspect-square bg-[#070b14] rounded-xl p-3 flex items-center justify-center mb-3">
                    <img src={r.imageUrl} alt={r.name} className="h-full w-full object-contain" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white line-clamp-2">{r.name}</p>
                    <p className="mt-2 text-base font-black text-[#00e5c3]">
                      {formatArs(r.offerPrice ?? r.normalPrice)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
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
