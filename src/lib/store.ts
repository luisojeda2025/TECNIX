import fs from "node:fs";
import path from "node:path";

export type BranchType = "HARDWARE" | "SOFTWARE";

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  accentFrom: string;
  accentTo: string;
  imageUrl?: string;
  isActive: boolean;
}

export interface StoreProduct {
  id: string;
  sku: string;
  name: string;
  branch: BranchType;
  category: string;
  normalPrice: number;
  offerPrice: number | null;
  offerEndsLabel?: string;
  isLimitedOffer: boolean;
  freeShipping: boolean;
  installments: string;
  rating: number;
  soldCount: number;
  imageUrl: string;
  shortSpecs: string;
  isActive: boolean;
}

export interface StoreCmsConfig {
  showLimitedOffers: boolean;
  heroAutoplayMs: number;
  heroSlides: HeroSlide[];
  products: StoreProduct[];
}

const DATA_PATH = path.join(process.cwd(), "data", "store.json");

const DEFAULT_DATA: StoreCmsConfig = {
  showLimitedOffers: true,
  heroAutoplayMs: 5000,
  heroSlides: [
    {
      id: "slide-1",
      badge: "NUEVA GENERACIÓN HARDWARE",
      title: "Potencia Extrema para Gaming, Diseño y Empresas",
      subtitle:
        "Notebooks Pro, Placas RTX Serie 40 y Workstations con envío rápido a todo el país y cuotas sin interés.",
      ctaText: "Ver Ofertas de Hardware",
      ctaHref: "#catalogo",
      accentFrom: "#00e5c3",
      accentTo: "#06b6d4",
      isActive: true,
    },
    {
      id: "slide-2",
      badge: "INGENIERÍA DE SOFTWARE A MEDIDA",
      title: "Transformamos tu Negocio con Sistemas Web y Apps",
      subtitle:
        "E-commerce de alto rendimiento, ERPs, automatización con IA y plataformas escalables diseñadas a tu medida.",
      ctaText: "Explorar Soluciones Software",
      ctaHref: "#software",
      accentFrom: "#8b5cf6",
      accentTo: "#ec4899",
      isActive: true,
    },
    {
      id: "slide-3",
      badge: "DESCUENTOS EXCLUSIVOS ONLINE",
      title: "Hasta 25% OFF en Periféricos, Monitores y Licencias",
      subtitle:
        "Stock real verificado, garantía oficial y atención personalizada antes y después de tu compra.",
      ctaText: "Aprovechar Promociones",
      ctaHref: "#ofertas",
      accentFrom: "#00e5c3",
      accentTo: "#8b5cf6",
      isActive: true,
    },
  ],
  products: [
    {
      id: "prod-1",
      sku: "TX-NB-E16",
      name: "Notebook Lenovo ThinkPad E16 Gen 2 · Ryzen 7 · 16GB · 512GB NVMe",
      branch: "HARDWARE",
      category: "Notebooks",
      normalPrice: 1850000,
      offerPrice: 1549000,
      offerEndsLabel: "Oferta por 48 hs",
      isLimitedOffer: true,
      freeShipping: true,
      installments: "12 cuotas sin interés",
      rating: 4.9,
      soldCount: 84,
      imageUrl: "/images/logo-tecnix.jpeg",
      shortSpecs: "16\" WUXGA · Ryzen 7 7735HS · Wi-Fi 6 · Garantía Oficial",
      isActive: true,
    },
    {
      id: "prod-2",
      sku: "TX-GPU-4070S",
      name: "Placa de Video NVIDIA GeForce RTX 4070 SUPER 12GB GDDR6X",
      branch: "HARDWARE",
      category: "Placas de Video",
      normalPrice: 1290000,
      offerPrice: 1119000,
      offerEndsLabel: "Stock limitado",
      isLimitedOffer: true,
      freeShipping: true,
      installments: "6 cuotas sin interés",
      rating: 5.0,
      soldCount: 52,
      imageUrl: "/images/logo-tecnix.jpeg",
      shortSpecs: "DLSS 3.5 · Ray Tracing · Triple Fan · PCIe 4.0",
      isActive: true,
    },
    {
      id: "prod-3",
      sku: "TX-CPU-7800X3D",
      name: "Procesador AMD Ryzen 7 7800X3D AM5 · 5.0GHz Gaming",
      branch: "HARDWARE",
      category: "Procesadores",
      normalPrice: 695000,
      offerPrice: 615000,
      offerEndsLabel: "Hasta agotar stock",
      isLimitedOffer: true,
      freeShipping: true,
      installments: "6 cuotas sin interés",
      rating: 4.9,
      soldCount: 119,
      imageUrl: "/images/logo-tecnix.jpeg",
      shortSpecs: "8 Núcleos · 16 Hilos · 104MB Caché · Socket AM5",
      isActive: true,
    },
    {
      id: "prod-4",
      sku: "TX-MON-27QHD",
      name: "Monitor Gamer Curvo 27\" QHD 180Hz 1ms IPS HDR",
      branch: "HARDWARE",
      category: "Monitores",
      normalPrice: 540000,
      offerPrice: null,
      isLimitedOffer: false,
      freeShipping: true,
      installments: "6 cuotas sin interés",
      rating: 4.8,
      soldCount: 63,
      imageUrl: "/images/logo-tecnix.jpeg",
      shortSpecs: "2560x1440 · 180Hz · FreeSync Premium · DisplayPort",
      isActive: true,
    },
    {
      id: "prod-5",
      sku: "TX-SW-ECOM",
      name: "Desarrollo E-Commerce Profesional a Medida + Pasarelas AR",
      branch: "SOFTWARE",
      category: "Software a Medida",
      normalPrice: 2400000,
      offerPrice: 1950000,
      offerEndsLabel: "Promo lanzamiento",
      isLimitedOffer: true,
      freeShipping: false,
      installments: "Financiación por hitos",
      rating: 5.0,
      soldCount: 19,
      imageUrl: "/images/logo-tecnix.jpeg",
      shortSpecs: "App Web + Móvil · Mercado Pago · SEO + Panel Admin",
      isActive: true,
    },
    {
      id: "prod-6",
      sku: "TX-SW-ERP",
      name: "Sistema de Gestión Comercial, Stock y Facturación Cloud",
      branch: "SOFTWARE",
      category: "Software a Medida",
      normalPrice: 1450000,
      offerPrice: null,
      isLimitedOffer: false,
      freeShipping: false,
      installments: "Implementación en 15 días",
      rating: 4.9,
      soldCount: 31,
      imageUrl: "/images/logo-tecnix.jpeg",
      shortSpecs: "Multisucursal · Control de Caja · Reportes Excel/PDF",
      isActive: true,
    },
  ],
};

function ensureStoreFile() {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(DEFAULT_DATA, null, 2), "utf8");
  }
}

export function readStoreConfig(): StoreCmsConfig {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf8");
    return JSON.parse(raw) as StoreCmsConfig;
  } catch {
    return DEFAULT_DATA;
  }
}

export function writeStoreConfig(next: StoreCmsConfig): StoreCmsConfig {
  ensureStoreFile();
  fs.writeFileSync(DATA_PATH, JSON.stringify(next, null, 2), "utf8");
  return next;
}
