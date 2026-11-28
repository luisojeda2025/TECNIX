# Plan Técnico de Implementación: TECNIX (`www.tecnix.com.ar`) — v2.0 (Aprobado)

Este documento define la arquitectura técnica aprobada, el modelo operativo interno, la estrategia de seguridad, el CMS integral, el posicionamiento SEO/Social, el sistema logístico y el roadmap de desarrollo para construir **TECNIX**, una plataforma híbrida de comercio electrónico (**Hardware de Computación** + **Software y Soluciones a Medida**) diseñada para competir en velocidad, experiencia de usuario y conversión con Mercado Libre Argentina.

---

## 1. Visión Arquitectónica Aprobada: Opción A (Modular y Progresiva)

Se confirma la **Opción A** como arquitectura oficial para lograr máxima velocidad (<1.5s), SEO impecable y escalabilidad progresiva:

- **Frontend & BFF (Backend-for-Frontend):** **Next.js (App Router)** con React Server Components (RSC), TypeScript y Tailwind CSS + Radix/shadcn UI. Permite SSR/ISR para SEO perfecto, navegación instantánea tipo SPA y soporte **PWA (Progressive Web App)** instalable en Android e iOS.
- **Motor de Búsqueda:** **Meilisearch** o **Typesense** (búsqueda en <50ms con tolerancia a errores de tipeo, sinónimos, filtros facetados dinámicos por socket, RAM, marca, rango de precio, etc.).
- **Base de Datos Principal:** **PostgreSQL** (con **Prisma** o **Drizzle ORM**) para integridad transaccional ACID en órdenes, stock, remitos, cuenta corriente con Fenix BA y caja.
- **Caché, Colas y Tiempo Real:** **Redis** (caché de catálogo, sesiones, rate limiting, carritos) + **BullMQ** (colas asíncronas para envío de emails, generación de PDFs, sincronización de precios/stock y webhooks).
- **Analítica de Eventos Propia (First-Party):** **ClickHouse** o tabla particionada en PostgreSQL/TimescaleDB para registrar millones de clics, impresiones y vistas sin degradar la base transaccional.
- **Almacenamiento de Archivos:** **Cloudflare R2** o **AWS S3** (imágenes optimizadas en WebP/AVIF, videos **MP4**, comprobantes de transferencias y PDFs de Remitos X / Órdenes).
- **Edge & Seguridad:** **Cloudflare** (CDN global con nodos en Buenos Aires, WAF, DDoS protection, TLS 1.3).

---

## 2. Arquitectura Funcional: Las Dos Ramas de TECNIX

La plataforma unificará dos modelos de negocio bajo una misma identidad y carrito/checkout inteligente:

```mermaid
flowchart TD
    User["Cliente en www.tecnix.com.ar (Web / PWA)"] --> Router{"Rama seleccionada"}
    Router -->|"Rama 1: Software y Servicios"| SW["Catálogo Digital & Soluciones a Medida"]
    Router -->|"Rama 2: Computación (Hardware)"| HW["E-commerce Físico (Stock TECNIX / Fenix BA)"]
    
    SW --> SW1["Licencias / Productos Digitales (Entrega Inmediata)"]
    SW --> SW2["Cotizador / Brief de Desarrollo a Medida"]
    
    HW --> HW1["Búsqueda Facetada + Comparador Técnico"]
    HW1 --> Logistica["Motor Logístico Dual (Automático / Manual)"]
    
    SW1 --> Checkout["Checkout Unificado + Pasarelas AR"]
    Logistica --> Checkout
    
    Checkout --> PagoOK["Pago Aprobado (Webhook Verificado)"]
    PagoOK --> Remito["Generación Remito X (PDF) No Válido como Factura"]
    PagoOK --> DocsFenix["Generación Interna: Orden de Pedido + Orden de Pago (Fenix BA)"]
    PagoOK --> Admin["Actualización Tiempo Real Dashboard Super Admin"]
```

### Rama 1: Software y Soluciones Tecnológicas a Medida
1. **Productos Digitales / Licencias:** Compra directa sin costo de envío, entrega automática de clave o acceso por email/panel tras confirmación de pago.
2. **Desarrollos a Medida / Consultoría:**
   - Landing interactiva con casos de éxito, stack tecnológico y simulador/cotizador de proyectos (selección de tipo de app, integraciones, plazos).
   - Generación de **Presupuestos / Órdenes de Servicio** desde el Admin para que el cliente pague señas o hitos (ej. 50% adelanto, 50% entrega) mediante la misma pasarela de pagos.

### Rama 2: Productos de Computación (Hardware)
1. **Experiencia tipo Mercado Libre:**
   - Buscador predictivo con imágenes y precios en tiempo real.
   - Filtros técnicos avanzados (procesadores por socket, placas por VRAM, notebooks por RAM/SSD, etc.).
   - Comparador de productos lado a lado.
   - Galería con zoom, ficha técnica estructurada, preguntas y respuestas por producto, y reseñas verificadas de compradores.
   - Recomendaciones automáticas ("Quienes vieron este producto también compraron" / "Arma tu PC compatible").

---

## 2.5. Frontend PWA (Progressive Web App) – Experiencia App Nativa (Android & iOS)

Para que el cliente perciba **TECNIX** como una aplicación nativa desde el primer ingreso móvil sin depender de Google Play o App Store:

- **Instalación Inmediata al Acceder (Install Prompt Inteligente):**
  - **Android (Chrome/Edge/Samsung Internet):** Interceptación del evento `beforeinstallprompt` para mostrar un banner/modal elegante apenas el usuario navega el sitio, permitiendo instalar la App en la pantalla de inicio con 1 toque.
  - **iOS (Safari en iPhone/iPad):** Asistente visual contextual (detectando iOS Safari en modo navegador) que guía al usuario en 2 pasos claros (*"Toca Compartir ↑ → Agregar a inicio"*), junto con meta tags `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style` e iconos `apple-touch-icon`.
- **Comportamiento de App Nativa (`display: standalone`):**
  - Sin barra de URL del navegador, Splash Screen personalizado con el logo de TECNIX, navegación inferior fija (*Bottom Navigation Bar*) en móviles (Inicio, Categorías, Buscar, Carrito, Mi Cuenta), transiciones fluidas y gestos.
- **Service Worker & Rendimiento Offline:**
  - Precaching del App Shell para apertura instantánea incluso con señal 3G/4G débil, caché inteligente de catálogo consultado y pantalla de fallback offline.
- **Notificaciones Push Web (Web Push API):**
  - Alertas nativas en el teléfono para avisar cuando el pago se aprueba, cuando el **Remito (X)** está listo, cuando el pedido está listo para retirar en **Fenix BA (Lanús Oeste)** o cambia el estado del envío, además de ofertas y carrito abandonado.
- **Métrica en Super Admin:** Conteo específico de **instalaciones de la PWA** y pedidos realizados desde la App instalada vs navegador web.

---

## 2.6. Gestión Integral (CMS + CRUD Total del Frontend + Catálogo + Precios)

Todo lo que el cliente ve en el Frontend será **100% editable vía CRUD desde el Backend Super Admin**, sin necesidad de tocar código:

### A. Editor Visual / CMS del Frontend
- **Banners y Hero Principal:** CRUD completo con programación por fechas, enlace destino, versión desktop y móvil.
- **Carruseles de Imágenes y Promociones:** Ordenamiento drag-and-drop, textos, badges y links.
- **Módulo Multimedia (Videos):** Soporte nativo para insertar **enlaces de video (YouTube/Vimeo)** o **subir archivos `.mp4` directamente** al almacenamiento (Cloudflare R2) para mostrar demostraciones de hardware, software o promociones en home y fichas de producto.
- **Secciones Dinámicas:** Bloques de ofertas relámpago, categorías destacadas, marcas, testimonios y casos de éxito de software editables desde el panel.

### B. CRUD Ágil de Productos/Servicios y Adaptador de Imágenes
- **CRUD Simple y Rápido:** Alta, baja y modificación de productos (Hardware) y servicios (Software) en una interfaz ágil e intuitiva, complementada con **importación masiva desde Excel/CSV** (listas de Fenix BA).
- **Adaptador Inteligente de Imágenes:** Al subir una foto de cualquier tamaño o proporción, el sistema la procesa automáticamente (recorte inteligente / padding adaptable con `object-contain` o `object-cover` según el contenedor, generación de thumbnails y conversión a **WebP/AVIF**) para que **todas las tarjetas, carruseles y fichas se vean alineadas y profesionales sin deformaciones**.

### C. Sistema de Precios y Ofertas Temporales Automáticas
- Cada producto/servicio dispondrá de:
  - **Precio Normal** (precio de lista).
  - **Precio Oferta Especial** (opcional): al activarlo, el frontend muestra automáticamente el **Precio Normal tachado**, el precio promocional destacado y el porcentaje de ahorro (`% OFF`).
  - **Vigencia Automática:** Fecha y hora de inicio y fin de la oferta (con contador regresivo opcional en frontend para generar urgencia). Al cumplirse la fecha de vencimiento, el sistema **revierte automáticamente al Precio Normal** sin intervención manual.

---

## 3. Seguridad Integral (Clientes y Negocio)

| Capa | Medida de Seguridad | Propósito |
| :--- | :--- | :--- |
| **Perímetro y Red** | Cloudflare WAF + Anti-DDoS + TLS 1.3 + HSTS | Mitigar ataques volumétricos, bots de scraping y fuerza bruta en login/checkout. |
| **Aplicación (OWASP Top 10)** | Content Security Policy (CSP) estricta, sanitización XSS, tokens CSRF, ORM parametrizado (anti-SQLi). | Evitar inyecciones de código y secuestro de sesiones. |
| **Autenticación y Acceso** | OAuth2 (Google) + Passkeys/Email, **2FA obligatorio (TOTP)** para Super Admin y Operadores, RBAC granular. | Proteger el panel administrativo y cuentas de clientes. |
| **Pagos (PCI-DSS)** | Tokenización 100% delegada a pasarelas (ningún dato de tarjeta toca servidores de TECNIX). | Cumplimiento normativo sin riesgo de fuga de tarjetas. |
| **Integridad Transaccional** | Verificación de firma criptográfica (HMAC) en webhooks + **Idempotency Keys** + bloqueo optimista de stock. | Evitar doble cobro, sobreventa de stock o falsificación de pagos aprobados. |
| **Auditoría y Backups** | Logs inmutables de acciones críticas (cambios de precio, stock, caja, comprobantes) + Backups diarios cifrados. | Trazabilidad total ante incidentes internos o externos. |
| **Legal (Argentina)** | Cumplimiento **Ley 25.326** (Protección de Datos Personales) + Botón de Arrepentimiento (Res. 424/2020) visible. | Cumplimiento estricto de Defensa del Consumidor en AR. |

---

## 4. Pasarela de Pagos y Flujo Financiero

- **Pasarela Principal:** **Mercado Pago** (Checkout API / Checkout Pro, cuotas con tarjetas, dinero en cuenta, QR).
- **Pasarelas Complementarias:** **Payway** o **Getnet / MODO** para reducir comisiones o contar con respaldo.
- **Transferencia Bancaria (CBU/Alias):** Descuento configurable por pago al contado, con subida y guardado de comprobante para validación rápida.
- **Cobros Internacionales (Rama Software):** **Stripe / PayPal / Cripto (USDT)** para exportación de servicios.

---

## 5. Flujo Operativo Interno con Fenix BA ("Cuentas Claras") y Remito (X)

> [!IMPORTANT]
> **Sin enlaces externos:** TECNIX **no** enlazará su sitio a ninguna plataforma externa de Fenix BA. Toda la operatoria administrativa, documental y contable con el proveedor se gestiona **100% dentro del ecosistema interno de TECNIX**.

### A. Documentación Automática e Interna para Fenix BA
Ante cada venta confirmada y para llevar **"cuentas claras"** entre TECNIX y Fenix BA, el sistema generará y almacenará internamente:
1. **Órdenes de Pedido (para informar a Fenix BA):** Documento PDF y registro interno con SKU, cantidades, datos del cliente, modalidad (retiro en Lanús Oeste o envío) listo para descargar o reenviar por email/WhatsApp al proveedor.
2. **Órdenes de Pago y Recibos:** Gestión de pagos a Fenix BA, cálculo automático de costo mayorista vs margen TECNIX, y registro de **Recibos** emitidos/recibidos.
3. **Bóveda de Comprobantes de Transferencia:** Adjunto y guardado histórico de todos los comprobantes de transferencias (automáticas o manuales) asociadas a cada pedido, compra o liquidación.
4. **Cuenta Corriente e Historial Completo:** Estado de cuenta en tiempo real con Fenix BA (compras, pedidos pendientes de entrega, envíos despachados, clientes asociados, saldos a favor/en contra e historial auditable).

### B. Emisión Automática de Remito (X) al Cliente
Cuando un pago pasa a estado `APROBADO`, el sistema genera al instante un PDF profesional con diseño corporativo de TECNIX:
- Encabezado prominente con letra **`X`** y leyenda obligatoria: *"DOCUMENTO NO VÁLIDO COMO FACTURA"*.
- Número correlativo interno (`0001-0000XXXX`), fecha y hora.
- Datos del cliente (Nombre/Razón Social, DNI/CUIT, teléfono, email) y detalle de productos/servicios.
- **Bloque de Entrega / Retiro:**
  - *Si eligió Retiro:* Dirección del local de **Fenix BA en Lanús Oeste**, horarios, código QR/PIN de retiro y aclaración de que Fenix BA emitirá la factura fiscal correspondiente al entregar.
  - *Si eligió Envío a Domicilio:* Dirección completa, Código Postal, transporte asignado, costo de envío abonado y número de tracking una vez despachado.

---

## 6. Sistema Logístico Dual (Toda la República Argentina)

Origen fijo: **Lanús Oeste (GBA Sur, Buenos Aires)** hacia cualquier Código Postal (CPA) de Argentina.

- **Variables de Cálculo:** Peso real ($kg$) y Peso Volumétrico ($\frac{A \times L \times H}{4000}$). El sistema toma el mayor.
- **Formato 1 – Cálculo Automático:**
  - Integración API con **Correo Argentino (Paq.ar)**, **Andreani**, **OCA** o agregador (**Zippin / Envíopack / Shipnow**).
  - Motor propio de distancia en km desde Lanús Oeste para AMBA/CABA/GBA (envíos en el día / moto / flete propio).
- **Formato 2 – Cálculo Manual:**
  - Para zonas remotas, bultos especiales o expresos elegidos por el cliente (Vía Cargo, Cruz del Sur, etc.): el pedido queda en `PENDIENTE_COTIZACION_ENVIO`, el operador carga el importe desde el Admin y el sistema envía al cliente un **Link de Pago Unificado** (Producto + Envío) por Email y WhatsApp.

---

## 7. Posicionamiento SEO, META Tags y Redes Sociales

1. **SEO Técnico Nativo:** SSR/ISR en Next.js, URLs semánticas, **META Title y META Description dinámicas** (con campo editable manual), **JSON-LD / Schema.org** (`Product`, `Offer`, `AggregateRating`, `BreadcrumbList`, `Service`, `Organization`) y Sitemaps XML dinámicos.
2. **Ecosistema Social y Tracking Server-Side:** Open Graph & X Cards dinámicos, **Google Merchant Center**, **Meta Pixel + Conversions API (CAPI)**, **TikTok Events API** y **WhatsApp Business Integration**.

---

## 8. Dashboard Super Admin, Analítica e Inteligencia de Crecimiento

Actualizaciones en vivo vía **WebSockets / SSE**:

### A. Telemetría en Tiempo Real y Factor de Crecimiento
- **Conteo en Tiempo Real:** Usuarios activos, vistas por producto, impresiones, conteo de clics (CTR), embudo de compra y **carritos abandonados** con recuperación automática.
- **Motor de Recomendaciones de Crecimiento (Insights):** El sistema analizará automáticamente los datos para indicar **qué factores o productos priorizar** para escalar más rápido:
  - Productos con alto tráfico/clics pero baja conversión (alerta para ajustar precio, oferta temporal o imágenes).
  - Productos estrella con alta rotación y mejor margen (sugerencia para destacar en banners/pauta).
  - Tendencias de búsqueda sin resultados (demanda insatisfecha para sumar al catálogo).

### B. Reportes Operativos, Stock y Caja
Exportables a **Excel (.xlsx), CSV y PDF**:
1. **Caja:** Diaria, Semanal, Mensual y Anual (ingresos brutos, comisiones, envíos, margen neto y cuenta corriente Fenix BA).
2. **Stock e Inventario:** Stock en tiempo real, reservado, alertas de stock crítico e importación masiva por Excel/CSV.
3. **Rankings y Ventas:** Más vendidos, más vistos, más clickeados, instalaciones PWA y mapa de calor geográfico en Argentina.

---

## 9. Roadmap de Implementación Progresiva (Opción A)

### Fase 1: Cimientos, PWA Base, CMS y Catálogo Core (Semanas 1–4)
- Setup Next.js + TypeScript + PostgreSQL + Redis + Meilisearch + Cloudflare.
- Design System TECNIX + **PWA instalable** (Android/iOS, Service Worker, Bottom Nav).
- **CRUD completo** de Productos/Servicios + **Adaptador automático de imágenes** + Importador Excel/CSV.
- **Precios Normal / Oferta Especial con vigencia automática**.
- **CMS del Frontend** (Banners, carruseles, ofertas, videos MP4 / enlaces).
- Buscador instantáneo con filtros facetados.

### Fase 2: Checkout, Seguridad, Remito X, Logística y Fenix BA (Semanas 5–8)
- Checkout optimizado + Mercado Pago (+ transferencia bancaria con adjunto de comprobante).
- Generación automática de **Remito (X) PDF**.
- Módulo interno **Fenix BA ("Cuentas Claras")**: Órdenes de pedido, Órdenes de pago, recibos, bóveda de comprobantes e historial.
- Sistema Logístico Dual (API Automática + Cotización Manual con link de pago unificado).

### Fase 3: Dashboard Super Admin, Analítica e Inteligencia Comercial (Semanas 9–11)
- Tracking First-Party (clics, vistas, impresiones, embudo, instalaciones PWA).
- Reportes exportables de Caja (diaria/semanal/mensual/anual), Stock, Ventas y Rankings.
- Panel de **Insights de Crecimiento** (alertas de oportunidad y productos clave).

### Fase 4: SEO Avanzado, Marketing Social y Optimización Final (Semanas 12–13)
- JSON-LD (Schema.org), sitemaps dinámicos y Open Graph dinámico.
- Meta CAPI, GA4, Google Merchant Center y WhatsApp Business.
- Auditoría de seguridad, pruebas de carga y Core Web Vitals (>95 en Lighthouse).
