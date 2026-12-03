"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingCart,
  User,
  ChevronLeft,
  ChevronRight,
  Truck,
  CreditCard,
  ShieldCheck,
  Code2,
  Cpu,
  Laptop,
  Monitor,
  Flame,
  Star,
  Plus,
  Minus,
  X,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { isOfferActiveNow, type StoreCmsConfig, type StoreProduct } from "@/lib/types";
import { APP_COUNTRY, APP_NAME, APP_VERSION } from "@/lib/version";
import { BottomNav } from "@/components/BottomNav";
import { trackEvent } from "@/lib/track";

interface CartItem {
  product: StoreProduct;
  qty: number;
}

const CATEGORIES = [
  { id: "ALL", label: "Todo", icon: Sparkles },
  { id: "Notebooks", label: "Notebooks", icon: Laptop },
  { id: "Placas de Video", label: "Placas de Video", icon: Cpu },
  { id: "Procesadores", label: "Procesadores", icon: Cpu },
  { id: "Monitores", label: "Monitores", icon: Monitor },
  { id: "Software a Medida", label: "Software a Medida", icon: Code2 },
];

function formatArs(amount: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getDiscountPercent(normal: number, offer: number | null) {
  if (!offer || offer >= normal) return 0;
  return Math.round(((normal - offer) / normal) * 100);
}

export function StorefrontClient({ initialConfig }: { initialConfig: StoreCmsConfig }) {
  const [config] = useState<StoreCmsConfig>(initialConfig);
  const activeSlides = useMemo(
    () => config.heroSlides.filter((s) => s.isActive),
    [config.heroSlides]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedBranch, setSelectedBranch] = useState<"ALL" | "HARDWARE" | "SOFTWARE">("ALL");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    trackEvent({ type: "PAGE_VIEW", path: "/" });
    try {
      const saved = localStorage.getItem("tecnix_cart");
      if (saved) setCart(JSON.parse(saved) as CartItem[]);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("tecnix_cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  // Autoplay del Hero Carousel
  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % activeSlides.length);
    }, config.heroAutoplayMs || 5000);
    return () => clearInterval(timer);
  }, [activeSlides.length, config.heroAutoplayMs]);

  const activeProducts = useMemo(
    () => config.products.filter((p) => p.isActive),
    [config.products]
  );

  // Resultados instantáneos del buscador inteligente
  const liveSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return activeProducts
      .filter((p) =>
        `${p.name} ${p.category} ${p.shortSpecs} ${p.sku} ${p.branch}`.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [activeProducts, query]);

  // Catálogo filtrado
  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeProducts.filter((p) => {
      if (selectedBranch !== "ALL" && p.branch !== selectedBranch) return false;
      if (selectedCategory !== "ALL" && p.category !== selectedCategory) return false;
      if (q) {
        return `${p.name} ${p.category} ${p.shortSpecs} ${p.sku}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [activeProducts, query, selectedBranch, selectedCategory]);

  // Tracking de búsquedas (incluye búsquedas sin resultados para Insights)
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const timer = setTimeout(() => {
      trackEvent({
        type: "SEARCH",
        query: q,
        resultsCount: filteredProducts.length,
        path: "/",
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [query, filteredProducts.length]);

  // Ofertas por tiempo limitado vigentes (controlado desde backend Super Admin)
  const limitedOffers = useMemo(
    () => activeProducts.filter((p) => p.isLimitedOffer && isOfferActiveNow(p)),
    [activeProducts]
  );

  const addToCart = (product: StoreProduct) => {
    const unitPrice =
      isOfferActiveNow(product) && product.offerPrice
        ? product.offerPrice
        : product.normalPrice;
    trackEvent({
      type: "ADD_TO_CART",
      productId: product.id,
      value: unitPrice,
      path: "/",
    });
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0);
  const cartTotal = cart.reduce((acc, i) => {
    const unit = isOfferActiveNow(i.product) && i.product.offerPrice
      ? i.product.offerPrice
      : i.product.normalPrice;
    return acc + unit * i.qty;
  }, 0);

  const focusSearch = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => searchInputRef.current?.focus(), 200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070b14]">
      {/* HEADER ESTILO MARKETPLACE (PC & MÓVIL NATIVO) */}
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#070b14]/95 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-3 md:px-4 py-2.5">
          <div className="flex items-center justify-between gap-3">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <img
                src="/images/hero-logo-tecnix.png"
                alt="TECNIX"
                className="h-9 w-9 md:h-10 md:w-10 object-contain drop-shadow-[0_0_8px_rgba(0,229,195,0.45)]"
              />
              <span className="text-lg md:text-xl font-black tracking-tight bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] bg-clip-text text-transparent">
                {APP_NAME}
              </span>
            </Link>

            {/* Buscador Inteligente con resultados en vivo */}
            <div className="relative flex-1 max-w-2xl">
              <div className="flex items-center rounded-xl border border-slate-700/90 bg-[#0e1628] px-3 py-2 focus-within:border-[#00e5c3] transition">
                <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar notebooks, placas RTX, software a medida..."
                  className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="text-xs text-slate-400 hover:text-white ml-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Dropdown de resultados instantáneos */}
              {searchFocused && query.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl border border-slate-700 bg-[#0e1628] shadow-2xl shadow-black/70 overflow-hidden z-50">
                  {liveSuggestions.length === 0 ? (
                    <div className="p-4 text-xs text-slate-400">
                      No encontramos resultados para &quot;{query}&quot;. Probá con otra palabra.
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-800">
                      {liveSuggestions.map((item) => {
                        const finalPrice =
                          isOfferActiveNow(item) && item.offerPrice
                            ? item.offerPrice
                            : item.normalPrice;
                        return (
                          <li key={item.id}>
                            <Link
                              href={`/producto/${item.id}`}
                              onClick={() => setSearchFocused(false)}
                              className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-slate-800/70 transition"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-[#00e5c3]">{item.category}</p>
                              </div>
                              <span className="shrink-0 text-sm font-bold text-white">
                                {formatArs(finalPrice)}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Acciones PC (Solo comprador: Mi Cuenta + Carrito) */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/mi-cuenta"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0e1628] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#00e5c3]/50 hover:text-white transition"
              >
                <User className="h-4 w-4 text-[#00e5c3]" />
                <span>Mi Cuenta</span>
              </Link>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative inline-flex items-center gap-2 rounded-xl bg-[#00e5c3] px-3.5 py-2 text-xs font-bold text-[#070b14] hover:opacity-95 transition"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Carrito</span>
                {cartCount > 0 && (
                  <span className="rounded-full bg-[#070b14] px-1.5 py-0.5 text-[10px] text-[#00e5c3]">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Sub-barra de ramas en PC */}
          <div className="hidden md:flex items-center gap-6 pt-2.5 text-xs text-slate-300">
            <button
              type="button"
              onClick={() => setSelectedBranch("ALL")}
              className={`hover:text-[#00e5c3] transition ${
                selectedBranch === "ALL" ? "text-[#00e5c3] font-semibold" : ""
              }`}
            >
              Todo TECNIX
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedBranch("HARDWARE");
                setSelectedCategory("ALL");
              }}
              className={`hover:text-[#00e5c3] transition ${
                selectedBranch === "HARDWARE" ? "text-[#00e5c3] font-semibold" : ""
              }`}
            >
              Computación &amp; Hardware
            </button>
            <Link
              href="/software"
              className="hover:text-[#00e5c3] transition"
            >
              Software &amp; Soluciones a Medida
            </Link>
            {config.showLimitedOffers && (
              <a href="#ofertas" className="text-amber-300 hover:text-amber-200 font-semibold">
                Ofertas Relámpago
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO CAROUSEL AUTOMÁTICO DE ALTO IMPACTO */}
        {activeSlides.length > 0 && (
          <section className="relative overflow-hidden border-b border-slate-800/80">
            <div className="relative mx-auto max-w-7xl px-3 md:px-4 py-4 md:py-6">
              <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0e1628] shadow-2xl">
                <div
                  className="flex transition-transform duration-700 ease-out"
                  style={{ transform: `translateX(-${slideIdx * 100}%)` }}
                >
                  {activeSlides.map((slide) => (
                    <div
                      key={slide.id}
                      className="w-full shrink-0 relative px-6 py-10 md:px-14 md:py-16 grid md:grid-cols-12 gap-6 items-center"
                      style={{
                        background: `radial-gradient(circle at 85% 30%, ${slide.accentFrom}25, transparent 55%), radial-gradient(circle at 15% 80%, ${slide.accentTo}20, transparent 50%)`,
                      }}
                    >
                      <div className="md:col-span-7">
                        <span
                          className="inline-block rounded-full px-3 py-1 text-[11px] font-bold tracking-wider text-[#070b14] mb-4"
                          style={{
                            background: `linear-gradient(90deg, ${slide.accentFrom}, ${slide.accentTo})`,
                          }}
                        >
                          {slide.badge}
                        </span>
                        <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight text-white leading-[1.1]">
                          {slide.title}
                        </h1>
                        <p className="mt-3 md:mt-4 text-sm md:text-base text-slate-300 max-w-xl">
                          {slide.subtitle}
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3">
                          <a
                            href={slide.ctaHref}
                            className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-[#070b14] shadow-lg transition hover:opacity-95"
                            style={{
                              background: `linear-gradient(90deg, ${slide.accentFrom}, ${slide.accentTo})`,
                            }}
                          >
                            {slide.ctaText}
                            <ArrowRight className="h-4 w-4" />
                          </a>
                        </div>
                      </div>

                      <div className="hidden md:flex md:col-span-5 justify-end">
                        <div className="relative h-60 w-72 flex items-center justify-center">
                          {slide.mediaType === "VIDEO_MP4" ? (
                            <video
                              src={slide.mediaUrl}
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="h-full w-full rounded-2xl object-cover border border-white/10 shadow-2xl"
                            />
                          ) : slide.mediaType === "VIDEO_EMBED" ? (
                            <iframe
                              src={slide.mediaUrl}
                              title={slide.title}
                              className="h-full w-full rounded-2xl border border-white/10 shadow-2xl"
                              allow="autoplay; encrypted-media"
                            />
                          ) : (
                            <img
                              src={slide.mediaUrl || "/images/hero-logo-tecnix.png"}
                              alt={slide.title}
                              className="h-full w-full object-contain drop-shadow-[0_0_28px_rgba(0,229,195,0.35)]"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Controles del carrusel */}
                {activeSlides.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Slide anterior"
                      onClick={() =>
                        setSlideIdx(
                          (prev) => (prev - 1 + activeSlides.length) % activeSlides.length
                        )
                      }
                      className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80 transition"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Siguiente slide"
                      onClick={() => setSlideIdx((prev) => (prev + 1) % activeSlides.length)}
                      className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80 transition"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>

                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                      {activeSlides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          aria-label={`Ir al slide ${idx + 1}`}
                          onClick={() => setSlideIdx(idx)}
                          className={`h-2 rounded-full transition-all ${
                            idx === slideIdx ? "w-7 bg-[#00e5c3]" : "w-2 bg-slate-600"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {/* TIRA DE BENEFICIOS AL ESTILO MERCADO LIBRE */}
        <section className="mx-auto max-w-7xl px-3 md:px-4 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-800/90 bg-[#0e1628]/80 p-3.5">
              <Truck className="h-6 w-6 text-[#00e5c3] shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">Envíos a todo el país</p>
                <p className="text-[11px] text-slate-400">Calculá tu envío al instante</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-800/90 bg-[#0e1628]/80 p-3.5">
              <CreditCard className="h-6 w-6 text-[#00e5c3] shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">Cuotas sin interés</p>
                <p className="text-[11px] text-slate-400">Mercado Pago y transferencias</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-800/90 bg-[#0e1628]/80 p-3.5">
              <ShieldCheck className="h-6 w-6 text-[#8b5cf6] shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">Compra Protegida</p>
                <p className="text-[11px] text-slate-400">Garantía oficial en todo</p>
              </div>
            </div>
            <Link
              href="/software"
              className="flex items-center gap-3 rounded-2xl border border-slate-800/90 bg-[#0e1628]/80 p-3.5 hover:border-[#8b5cf6]/60 transition"
            >
              <Code2 className="h-6 w-6 text-[#8b5cf6] shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">Software a Medida</p>
                <p className="text-[11px] text-slate-400">Cotizá tu sistema o app</p>
              </div>
            </Link>
          </div>
        </section>

        {/* CATEGORÍAS EN SCROLL HORIZONTAL TIPO APP NATIVA */}
        <section id="categorias" className="mx-auto max-w-7xl px-3 md:px-4 py-4">
          <div className="flex gap-2.5 overflow-x-auto pb-2 snap-x">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setSelectedBranch("ALL");
                  }}
                  className={`snap-start shrink-0 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-[#00e5c3] bg-[#00e5c3]/15 text-[#00e5c3]"
                      : "border-slate-800 bg-[#0e1628] text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* OFERTAS POR TIEMPO LIMITADO (VISIBILIDAD CONTROLADA DESDE SUPER ADMIN) */}
        {config.showLimitedOffers && limitedOffers.length > 0 && (
          <section id="ofertas" className="mx-auto max-w-7xl px-3 md:px-4 py-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-amber-400" />
                <h2 className="text-lg md:text-2xl font-extrabold text-white">
                  Ofertas por tiempo limitado
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#00e5c3]">¡Aprovechá hoy!</span>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2 snap-x md:grid md:grid-cols-4 md:overflow-visible">
              {limitedOffers.map((item) => {
                const discount = getDiscountPercent(item.normalPrice, item.offerPrice);
                return (
                  <article
                    key={`offer-${item.id}`}
                    className="snap-start shrink-0 w-64 md:w-auto rounded-2xl border border-slate-800 bg-[#0e1628] overflow-hidden flex flex-col justify-between hover:border-[#00e5c3]/50 transition"
                  >
                    <div className="relative aspect-square bg-[#070b14] p-4 flex items-center justify-center">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-contain rounded-xl"
                      />
                      {discount > 0 && (
                        <span className="absolute left-3 top-3 rounded-lg bg-emerald-500 px-2 py-0.5 text-[11px] font-black text-[#070b14]">
                          {discount}% OFF
                        </span>
                      )}
                      {item.offerEndsLabel && (
                        <span className="absolute right-3 bottom-3 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          {item.offerEndsLabel}
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-semibold text-[#00e5c3]">{item.category}</p>
                        <h3 className="mt-1 text-sm font-semibold text-white line-clamp-2">
                          {item.name}
                        </h3>
                      </div>

                      <div className="mt-3">
                        <p className="text-xs text-slate-400 line-through">
                          {formatArs(item.normalPrice)}
                        </p>
                        <p className="text-xl font-black text-white">
                          {formatArs(item.offerPrice ?? item.normalPrice)}
                        </p>
                        <p className="text-[11px] text-emerald-400 font-medium mt-0.5">
                          {item.freeShipping ? "Envío gratis" : item.installments}
                        </p>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="mt-3 w-full rounded-xl bg-[#00e5c3]/15 border border-[#00e5c3]/40 py-2 text-xs font-bold text-[#00e5c3] hover:bg-[#00e5c3] hover:text-[#070b14] transition"
                        >
                          Agregar al carrito
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* CATÁLOGO COMPLETO / RESULTADOS DE BÚSQUEDA */}
        <section id="catalogo" className="mx-auto max-w-7xl px-3 md:px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg md:text-2xl font-extrabold text-white">
              {query ? `Resultados para "${query}"` : "Catálogo Destacado"}
            </h2>
            <span className="text-xs text-slate-400">
              {filteredProducts.length} productos disponibles
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-10 text-center">
              <p className="text-sm text-slate-300">
                No encontramos productos que coincidan con tu búsqueda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("ALL");
                  setSelectedBranch("ALL");
                }}
                className="mt-4 rounded-xl bg-[#00e5c3] px-4 py-2 text-xs font-bold text-[#070b14]"
              >
                Ver todo el catálogo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
              {filteredProducts.map((item) => {
                const offerValid = isOfferActiveNow(item);
                const discount = offerValid
                  ? getDiscountPercent(item.normalPrice, item.offerPrice)
                  : 0;
                const finalPrice =
                  offerValid && item.offerPrice ? item.offerPrice : item.normalPrice;
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-800 bg-[#0e1628] overflow-hidden flex flex-col justify-between hover:border-[#00e5c3]/50 transition"
                  >
                    <Link
                      href={`/producto/${item.id}`}
                      className="relative aspect-square bg-[#070b14] p-3 md:p-4 flex items-center justify-center"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-contain rounded-xl"
                      />
                      {discount > 0 && (
                        <span className="absolute left-2.5 top-2.5 rounded-lg bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-[#070b14]">
                          {discount}% OFF
                        </span>
                      )}
                    </Link>

                    <div className="p-3 md:p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="text-[#00e5c3] font-semibold">{item.category}</span>
                          <span className="inline-flex items-center gap-0.5 text-amber-300">
                            <Star className="h-3 w-3 fill-amber-300" />
                            {item.rating.toFixed(1)}
                          </span>
                        </div>
                        <Link
                          href={`/producto/${item.id}`}
                          onClick={() =>
                            trackEvent({
                              type: "PRODUCT_CLICK",
                              productId: item.id,
                              path: "/",
                            })
                          }
                        >
                          <h3 className="mt-1 text-xs md:text-sm font-semibold text-white line-clamp-2 hover:text-[#00e5c3] transition">
                            {item.name}
                          </h3>
                        </Link>
                        <p className="mt-1 hidden md:block text-[11px] text-slate-400 line-clamp-1">
                          {item.shortSpecs}
                        </p>
                      </div>

                      <div className="mt-3">
                        {offerValid && item.offerPrice && (
                          <p className="text-[11px] text-slate-400 line-through">
                            {formatArs(item.normalPrice)}
                          </p>
                        )}
                        <p className="text-lg md:text-xl font-black text-white">
                          {formatArs(finalPrice)}
                        </p>
                        <p className="text-[11px] text-emerald-400 font-medium">
                          {item.installments}
                        </p>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="mt-3 w-full rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#06b6d4] py-2 text-xs font-bold text-[#070b14] hover:opacity-95 transition"
                        >
                          Comprar / Agregar
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* DRAWER DEL CARRITO */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0e1628] border-l border-slate-800 h-full flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 p-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-[#00e5c3]" />
                Tu Carrito ({cartCount})
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-12">
                  Tu carrito está vacío. Agregá productos de Hardware o Software para comenzar.
                </p>
              ) : (
                cart.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070b14] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">{product.name}</p>
                      <p className="text-xs font-bold text-[#00e5c3] mt-1">
                        {formatArs((product.offerPrice ?? product.normalPrice) * qty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, -1)}
                        className="rounded-lg border border-slate-700 p-1 text-slate-300 hover:bg-slate-800"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-bold text-white w-4 text-center">{qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, 1)}
                        className="rounded-lg border border-slate-700 p-1 text-slate-300 hover:bg-slate-800"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-300">Total estimado</span>
                  <span className="text-lg font-black text-white">{formatArs(cartTotal)}</span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] py-3 text-sm font-bold text-[#070b14]"
                >
                  Finalizar compra
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOOTER SOBRIO Y LEGAL */}
      <footer className="border-t border-slate-800 bg-[#070b14] py-6 px-4 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            © {new Date().getFullYear()} <strong className="text-white">{APP_NAME}</strong> ·{" "}
            {APP_COUNTRY} · Todos los derechos reservados.
          </p>
          <p className="font-mono text-slate-500">v{APP_VERSION}</p>
        </div>
      </footer>

      <BottomNav
        cartCount={cartCount}
        onOpenSearch={focusSearch}
        onOpenCart={() => setCartOpen(true)}
      />
    </div>
  );
}
