"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileText,
  Landmark,
  MapPin,
  ShieldCheck,
  Truck,
  Store,
} from "lucide-react";
import { isOfferActiveNow, type DeliveryMethod, type PaymentMethod, type StoreOrder, type StoreProduct } from "@/lib/types";
import { APP_NAME, APP_COUNTRY, APP_VERSION } from "@/lib/version";
import { trackEvent } from "@/lib/track";

interface CartItem {
  product: StoreProduct;
  qty: number;
}

function formatArs(amount: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function CheckoutClient({
  defaultEmail,
  defaultName,
}: {
  defaultEmail?: string;
  defaultName?: string;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState(defaultName || "");
  const [customerDniCuit, setCustomerDniCuit] = useState("");
  const [customerEmail, setCustomerEmail] = useState(defaultEmail || "");
  const [customerPhone, setCustomerPhone] = useState("");

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("PICKUP_FENIX_BA");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("MERCADOPAGO");

  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingPostalCode, setShippingPostalCode] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingProvince, setShippingProvince] = useState("");
  const [shippingCarrier, setShippingCarrier] = useState("");
  const [shippingCost, setShippingCost] = useState(0);
  const [quoteInfo, setQuoteInfo] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdOrder, setCreatedOrder] = useState<StoreOrder | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("tecnix_cart");
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        setCart(parsed);
        if (parsed.length > 0) {
          trackEvent({ type: "CHECKOUT_START", path: "/checkout" });
        }
      }
    } catch {}
  }, []);

  const subtotal = cart.reduce((acc, i) => {
    const unit =
      isOfferActiveNow(i.product) && i.product.offerPrice
        ? i.product.offerPrice
        : i.product.normalPrice;
    return acc + unit * i.qty;
  }, 0);

  const total = subtotal + (deliveryMethod === "AUTO_SHIPPING" ? shippingCost : 0);

  const handleQuoteAutoShipping = async () => {
    setError("");
    setQuoteInfo("");
    const totalWeightKg = cart.reduce(
      (acc, i) => acc + (i.product.weightKg || 1.2) * i.qty,
      0
    );
    const res = await fetch("/api/shipping/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postalCode: shippingPostalCode,
        totalWeightKg,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "No pudimos cotizar el envío.");
      return;
    }
    const opt = data.options?.[0];
    if (opt) {
      setShippingCost(opt.cost);
      setShippingCarrier(opt.carrier);
      setQuoteInfo(`${data.zoneName} · ${opt.carrier} · Llega en ${opt.eta}`);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setError("Tu carrito está vacío.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const items = cart.map((i) => {
        const unit =
          isOfferActiveNow(i.product) && i.product.offerPrice
            ? i.product.offerPrice
            : i.product.normalPrice;
        return {
          productId: i.product.id,
          sku: i.product.sku,
          name: i.product.name,
          quantity: i.qty,
          unitPrice: unit,
          subtotal: unit * i.qty,
        };
      });

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerDniCuit,
          customerEmail,
          customerPhone,
          deliveryMethod,
          paymentMethod,
          shippingAddress,
          shippingPostalCode,
          shippingCity,
          shippingProvince,
          shippingCarrier,
          shippingCost: deliveryMethod === "AUTO_SHIPPING" ? shippingCost : 0,
          items,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Error al confirmar la compra.");
        return;
      }
      setCreatedOrder(data.order);
      trackEvent({
        type: "PURCHASE",
        orderId: data.order?.id,
        value: data.order?.total,
        path: "/checkout",
      });
      localStorage.removeItem("tecnix_cart");
      setCart([]);
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="min-h-screen bg-[#070b14] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-lg w-full rounded-3xl border border-emerald-500/40 bg-[#0e1628] p-6 md:p-8 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-9 w-9 text-emerald-400 shrink-0" />
            <div>
              <h1 className="text-xl font-black text-white">
                ¡Pedido {createdOrder.orderNumber} registrado!
              </h1>
              <p className="text-xs text-slate-400">
                Estado:{" "}
                <strong className="text-[#00e5c3]">
                  {createdOrder.status === "PAID"
                    ? "Pago aprobado"
                    : createdOrder.status === "PENDING_SHIPPING_QUOTE"
                      ? "Pendiente de cotización manual de envío"
                      : "Pendiente de confirmación de pago"}
                </strong>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#070b14] p-4 space-y-2 text-xs text-slate-300">
            <p>
              Remito (X) N°: <strong className="text-white">{createdOrder.remitoXNumber}</strong>
            </p>
            {createdOrder.deliveryMethod === "PICKUP_FENIX_BA" && (
              <p>
                Retiro en Lanús Oeste · PIN de seguridad:{" "}
                <strong className="text-[#00e5c3] font-mono">{createdOrder.pickupPin}</strong>
              </p>
            )}
            <p>
              Total: <strong className="text-white">{formatArs(createdOrder.total)}</strong>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={`/api/orders/${createdOrder.id}/remito`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] py-3 text-xs font-bold text-[#070b14]"
            >
              <FileText className="h-4 w-4" />
              Descargar Remito (X) PDF
            </a>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-4 py-3 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              Volver a la tienda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-[#070b14]/95 px-4 py-3">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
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
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#00e5c3]"
          >
            <ArrowLeft className="h-4 w-4" />
            Seguir comprando
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 grid gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmitOrder} className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
            <h1 className="text-lg font-extrabold text-white">1. Tus datos para el comprobante</h1>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Nombre completo o Razón Social"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2.5 text-xs text-white"
              />
              <input
                required
                placeholder="DNI o CUIT"
                value={customerDniCuit}
                onChange={(e) => setCustomerDniCuit(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2.5 text-xs text-white"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2.5 text-xs text-white"
              />
              <input
                required
                placeholder="WhatsApp / Teléfono"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2.5 text-xs text-white"
              />
            </div>
          </div>

          {/* Logística Dual */}
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
            <h2 className="text-lg font-extrabold text-white">2. Entrega o Envío</h2>
            <div className="grid gap-2.5">
              <label className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#070b14] p-3.5 cursor-pointer">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === "PICKUP_FENIX_BA"}
                  onChange={() => {
                    setDeliveryMethod("PICKUP_FENIX_BA");
                    setShippingCost(0);
                  }}
                  className="mt-1 accent-[#00e5c3]"
                />
                <div>
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Store className="h-4 w-4 text-[#00e5c3]" />
                    Retiro en local (Lanús Oeste, Buenos Aires) — Gratis
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Retirás con tu Remito (X) y PIN de seguridad.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#070b14] p-3.5 cursor-pointer">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === "AUTO_SHIPPING"}
                  onChange={() => setDeliveryMethod("AUTO_SHIPPING")}
                  className="mt-1 accent-[#00e5c3]"
                />
                <div>
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-[#00e5c3]" />
                    Envío a domicilio (Cálculo Automático a toda Argentina)
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Calculado por peso, volumen y distancia desde Lanús Oeste.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#070b14] p-3.5 cursor-pointer">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === "MANUAL_SHIPPING"}
                  onChange={() => {
                    setDeliveryMethod("MANUAL_SHIPPING");
                    setShippingCost(0);
                  }}
                  className="mt-1 accent-[#8b5cf6]"
                />
                <div>
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#8b5cf6]" />
                    Envío por Expreso / Cotización Manual
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Para expresos específicos o localidades especiales. Te informamos el costo exacto para abonar todo junto.
                  </p>
                </div>
              </label>
            </div>

            {(deliveryMethod === "AUTO_SHIPPING" || deliveryMethod === "MANUAL_SHIPPING") && (
              <div className="space-y-3 pt-2">
                <div className="flex gap-2">
                  <input
                    required
                    placeholder="Código Postal (ej. 1425)"
                    value={shippingPostalCode}
                    onChange={(e) => setShippingPostalCode(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                  />
                  {deliveryMethod === "AUTO_SHIPPING" && (
                    <button
                      type="button"
                      onClick={handleQuoteAutoShipping}
                      className="rounded-xl bg-[#00e5c3]/20 border border-[#00e5c3]/40 px-4 py-2 text-xs font-bold text-[#00e5c3]"
                    >
                      Cotizar Envío
                    </button>
                  )}
                </div>
                {quoteInfo && <p className="text-xs text-emerald-300">{quoteInfo}</p>}
                <div className="grid sm:grid-cols-3 gap-2.5">
                  <input
                    required
                    placeholder="Dirección completa"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="sm:col-span-3 rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                  />
                  <input
                    required
                    placeholder="Localidad"
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                    className="rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                  />
                  <input
                    required
                    placeholder="Provincia"
                    value={shippingProvince}
                    onChange={(e) => setShippingProvince(e.target.value)}
                    className="sm:col-span-2 rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Medios de pago */}
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4">
            <h2 className="text-lg font-extrabold text-white">3. Medio de pago</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#070b14] p-3.5 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "MERCADOPAGO"}
                  onChange={() => setPaymentMethod("MERCADOPAGO")}
                  className="accent-[#00e5c3]"
                />
                <CreditCard className="h-5 w-5 text-[#00e5c3]" />
                <span className="text-xs font-bold text-white">Mercado Pago / Tarjetas</span>
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#070b14] p-3.5 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "BANK_TRANSFER"}
                  onChange={() => setPaymentMethod("BANK_TRANSFER")}
                  className="accent-[#00e5c3]"
                />
                <Landmark className="h-5 w-5 text-[#8b5cf6]" />
                <span className="text-xs font-bold text-white">Transferencia Bancaria</span>
              </label>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="w-full rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] py-3.5 text-sm font-bold text-[#070b14] disabled:opacity-50"
          >
            {submitting ? "Procesando pedido..." : `Confirmar compra · ${formatArs(total)}`}
          </button>
        </form>

        {/* Resumen */}
        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-[#0e1628] p-5 space-y-4 sticky top-6">
            <h2 className="text-base font-bold text-white">Resumen de compra</h2>
            {cart.length === 0 ? (
              <p className="text-xs text-slate-400">No hay productos en el carrito.</p>
            ) : (
              <div className="divide-y divide-slate-800">
                {cart.map(({ product, qty }) => {
                  const unit =
                    isOfferActiveNow(product) && product.offerPrice
                      ? product.offerPrice
                      : product.normalPrice;
                  return (
                    <div key={product.id} className="py-2.5 flex justify-between gap-2 text-xs">
                      <span className="text-slate-200">
                        {qty}x {product.name}
                      </span>
                      <span className="font-bold text-white shrink-0">
                        {formatArs(unit * qty)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-slate-800 pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span>{formatArs(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Envío</span>
                <span>
                  {deliveryMethod === "MANUAL_SHIPPING"
                    ? "A cotizar"
                    : shippingCost === 0
                      ? "Gratis"
                      : formatArs(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-white pt-2">
                <span>Total</span>
                <span>{formatArs(total)}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#00e5c3]" />
              Compra Protegida · Emisión inmediata de Remito (X).
            </p>
          </div>
        </aside>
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
