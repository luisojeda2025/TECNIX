export type BranchType = "HARDWARE" | "SOFTWARE";
export type MediaType = "IMAGE" | "VIDEO_MP4" | "VIDEO_EMBED";

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  accentFrom: string;
  accentTo: string;
  mediaType: MediaType;
  mediaUrl: string;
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
  offerStartsAt?: string | null;
  offerEndsAt?: string | null;
  offerEndsLabel?: string;
  isLimitedOffer: boolean;
  stock: number;
  weightKg?: number;
  dimensionsCm?: string;
  freeShipping: boolean;
  installments: string;
  rating: number;
  soldCount: number;
  imageUrl: string;
  shortSpecs: string;
  isActive: boolean;
}

export interface ProductQuestion {
  id: string;
  productId: string;
  author: string;
  question: string;
  answer?: string;
  createdAt: string;
}

export interface SoftwareQuote {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  projectType: string;
  modules: string[];
  urgency: string;
  estimatedArs: number;
  notes?: string;
  createdAt: string;
}

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PENDING_SHIPPING_QUOTE"
  | "PAID"
  | "READY_FOR_PICKUP"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type DeliveryMethod =
  | "PICKUP_FENIX_BA"
  | "AUTO_SHIPPING"
  | "MANUAL_SHIPPING"
  | "DIGITAL_DELIVERY";

export type PaymentMethod = "MERCADOPAGO" | "BANK_TRANSFER";

export interface OrderItemRecord {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface StoreOrder {
  id: string;
  orderNumber: string;
  remitoXNumber: string;
  pickupPin: string;
  customerName: string;
  customerDniCuit: string;
  customerEmail: string;
  customerPhone: string;
  status: OrderStatus;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  shippingAddress?: string;
  shippingPostalCode?: string;
  shippingCity?: string;
  shippingProvince?: string;
  shippingCarrier?: string;
  shippingCost: number;
  subtotal: number;
  total: number;
  transferProofUrl?: string;
  trackingCode?: string;
  items: OrderItemRecord[];
  createdAt: string;
}

export interface StoreCmsConfig {
  showLimitedOffers: boolean;
  heroAutoplayMs: number;
  heroSlides: HeroSlide[];
  products: StoreProduct[];
  questions?: ProductQuestion[];
  quotes?: SoftwareQuote[];
  orders?: StoreOrder[];
}

export function isOfferActiveNow(product: StoreProduct, now = Date.now()): boolean {
  if (!product.offerPrice || product.offerPrice >= product.normalPrice) return false;
  if (product.offerStartsAt) {
    const start = Date.parse(product.offerStartsAt);
    if (!Number.isNaN(start) && now < start) return false;
  }
  if (product.offerEndsAt) {
    const end = Date.parse(product.offerEndsAt);
    if (!Number.isNaN(end) && now > end) return false;
  }
  return true;
}
