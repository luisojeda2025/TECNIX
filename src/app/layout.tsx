import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaInstallPrompt } from "@/components/PwaInstallPrompt";
import { APP_NAME, APP_VERSION } from "@/lib/version";

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} | Software a Medida y Computación en Argentina`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "TECNIX (www.tecnix.com.ar): Venta de hardware de computación con envío a toda Argentina y desarrollo de software y soluciones tecnológicas a medida.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: APP_NAME,
  },
  openGraph: {
    title: `${APP_NAME} | Software & Computación`,
    description:
      "Hardware de computación y soluciones de software a medida con envíos a toda la República Argentina.",
    url: "https://www.tecnix.com.ar",
    siteName: APP_NAME,
    locale: "es_AR",
    type: "website",
  },
  other: {
    "tecnix-version": APP_VERSION,
  },
};

export const viewport: Viewport = {
  themeColor: "#00e5c3",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" className="dark" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/images/hero-logo-tecnix.png" />
        <link rel="icon" href="/images/hero-logo-tecnix.png" type="image/png" />
      </head>
      <body className="min-h-screen bg-[#070b14] text-slate-100 antialiased pb-16 md:pb-0">
        {children}
        <PwaInstallPrompt />
      </body>
    </html>
  );
}
