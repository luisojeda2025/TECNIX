import Link from "next/link";
import {
  Search,
  Cpu,
  Code2,
  ShieldCheck,
  Truck,
  Sparkles,
  Clock,
  FileText,
  ArrowRight,
} from "lucide-react";
import { APP_NAME, APP_VERSION, ORIGIN_LOCATION } from "@/lib/version";

const FEATURED_ITEMS = [
  {
    id: "hw-1",
    branch: "HARDWARE",
    title: "Notebook Lenovo ThinkPad E16 Gen 2 · Ryzen 7 · 16GB · 512GB NVMe",
    normalPrice: 1850000,
    offerPrice: 1590000,
    offerEnds: "Válido por 48h",
    badge: "14% OFF",
  },
  {
    id: "hw-2",
    branch: "HARDWARE",
    title: "Placa de Video GeForce RTX 4070 SUPER 12GB GDDR6X",
    normalPrice: 1290000,
    offerPrice: 1120000,
    offerEnds: "Hasta el domingo",
    badge: "13% OFF",
  },
  {
    id: "sw-1",
    branch: "SOFTWARE",
    title: "Desarrollo Web / E-commerce PWA a Medida + Pasarela AR",
    normalPrice: 2400000,
    offerPrice: 1990000,
    offerEnds: "Lanzamiento",
    badge: "17% OFF",
  },
];

function formatArs(amount: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header estilo marketplace */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <img
              src="/images/logo-tecnix.jpeg"
              alt="Logo TECNIX"
              className="h-10 w-10 rounded-xl border border-[#00e5c3]/50 object-cover"
            />
            <div>
              <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] bg-clip-text text-transparent">
                {APP_NAME}
              </span>
              <span className="ml-2 rounded-full border border-[#00e5c3]/30 bg-[#00e5c3]/10 px-2 py-0.5 text-[10px] font-mono text-[#00e5c3]">
                v{APP_VERSION}
              </span>
            </div>
          </Link>

          {/* Buscador instantáneo */}
          <div className="hidden flex-1 max-w-2xl md:flex items-center rounded-xl border border-slate-700 bg-[#0e1628] px-3 py-2 focus-within:border-[#00e5c3]">
            <Search className="h-4 w-4 text-slate-400 mr-2" />
            <input
              type="search"
              placeholder="Buscar hardware, notebooks, licencias o software a medida..."
              className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#8b5cf6]/40 bg-[#8b5cf6]/15 px-3 py-2 text-xs font-semibold text-purple-200 hover:bg-[#8b5cf6]/25 transition"
            >
              <ShieldCheck className="h-4 w-4 text-[#00e5c3]" />
              <span>Super Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero principal editable vía CMS */}
        <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-[#0e1628] to-[#070b14]">
          <div className="mx-auto max-w-7xl px-4 py-12 md:py-16 grid gap-8 md:grid-cols-2 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#00e5c3]/30 bg-[#00e5c3]/10 px-3 py-1 text-xs font-medium text-[#00e5c3] mb-4">
                <Sparkles className="h-3.5 w-3.5" />
                <span>PWA Instalable · Envíos a toda Argentina</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Tecnología, Hardware y{" "}
                <span className="bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] bg-clip-text text-transparent">
                  Software a Medida
                </span>
              </h1>
              <p className="mt-4 text-slate-300 text-sm md:text-base max-w-xl">
                Comprá productos de computación con despacho desde {ORIGIN_LOCATION} o contratá desarrollo de software de última generación con pagos seguros y Remito (X) al instante.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#hardware"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#06b6d4] px-5 py-3 text-sm font-bold text-[#070b14] hover:opacity-95 transition"
                >
                  <Cpu className="h-4 w-4" />
                  Explorar Hardware
                </a>
                <a
                  href="#software"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#8b5cf6]/50 bg-[#8b5cf6]/10 px-5 py-3 text-sm font-semibold text-white hover:bg-[#8b5cf6]/20 transition"
                >
                  <Code2 className="h-4 w-4 text-[#8b5cf6]" />
                  Soluciones Software
                </a>
              </div>
            </div>

            {/* Tarjetas de las 2 Ramas */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div
                id="hardware"
                className="rounded-2xl border border-slate-800 bg-[#0e1628]/90 p-5 hover:border-[#00e5c3]/50 transition"
              >
                <Cpu className="h-8 w-8 text-[#00e5c3] mb-3" />
                <h2 className="font-bold text-white">Computación & Hardware</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Stock actualizado, cálculo de envío automático o manual por peso/volumen y retiro en Lanús Oeste.
                </p>
              </div>
              <div
                id="software"
                className="rounded-2xl border border-slate-800 bg-[#0e1628]/90 p-5 hover:border-[#8b5cf6]/50 transition"
              >
                <Code2 className="h-8 w-8 text-[#8b5cf6] mb-3" />
                <h2 className="font-bold text-white">Software a Medida</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Licencias digitales inmediatas, sistemas web, apps PWA, integraciones y consultoría tecnológica.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-[#0e1628]/90 p-5 sm:col-span-2 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Truck className="h-6 w-6 text-[#00e5c3] shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Logística Dual + Remito (X) Instantáneo
                    </p>
                    <p className="text-xs text-slate-400">
                      Cobertura nacional en Argentina y emisión automática de comprobante al aprobarse el pago.
                    </p>
                  </div>
                </div>
                <FileText className="h-5 w-5 text-slate-500 shrink-0" />
              </div>
            </div>
          </div>
        </section>

        {/* Catálogo destacado con Precio Normal tachado + Oferta Temporal */}
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white">
                Ofertas Especiales por Tiempo Limitado
              </h2>
              <p className="text-xs text-slate-400">
                Precios normales y promocionales administrables con vigencia automática
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_ITEMS.map((item) => (
              <article
                key={item.id}
                className="group rounded-2xl border border-slate-800 bg-[#0e1628] p-5 flex flex-col justify-between hover:border-[#00e5c3]/40 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="rounded-md bg-slate-800 px-2 py-1 text-[10px] font-bold tracking-wider text-[#00e5c3]">
                      {item.branch}
                    </span>
                    <span className="rounded-full bg-[#8b5cf6]/20 px-2.5 py-0.5 text-[11px] font-bold text-purple-300">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white group-hover:text-[#00e5c3] transition">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80">
                  <p className="text-xs text-slate-400 line-through">
                    {formatArs(item.normalPrice)}
                  </p>
                  <p className="text-2xl font-extrabold text-white">
                    {formatArs(item.offerPrice)}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-[#00e5c3]">
                      <Clock className="h-3.5 w-3.5" />
                      {item.offerEnds}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-200 group-hover:text-[#00e5c3]">
                      Ver detalle <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* Footer con versión Frontend & Backend */}
      <footer className="border-t border-slate-800 bg-[#070b14] py-6 px-4 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            © {new Date().getFullYear()} <strong className="text-white">{APP_NAME}</strong> (www.tecnix.com.ar) · Lanús Oeste, Argentina.
          </p>
          <p className="font-mono text-[#00e5c3]">
            Frontend &amp; Backend v{APP_VERSION} · Rama TECNIX
          </p>
        </div>
      </footer>
    </div>
  );
}
