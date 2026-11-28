"use client";

import { useEffect, useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    const dismissed = sessionStorage.getItem("tecnix_pwa_dismissed");
    if (dismissed) return;

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);

    if (isIos && isSafari) {
      setIsIosSafari(true);
      const timer = setTimeout(() => setVisible(true), 1800);
      return () => clearTimeout(timer);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    sessionStorage.setItem("tecnix_pwa_dismissed", "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-20 left-3 right-3 z-50 md:bottom-6 md:left-auto md:right-6 md:max-w-sm">
      <div className="rounded-2xl border border-[#00e5c3]/40 bg-[#0e1628]/95 p-4 shadow-2xl shadow-[#00e5c3]/10 backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-tecnix.jpeg"
              alt="TECNIX App"
              className="h-11 w-11 rounded-xl border border-[#00e5c3]/40 object-cover"
            />
            <div>
              <p className="text-sm font-bold text-white flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-[#00e5c3]" />
                Instalar App TECNIX
              </p>
              <p className="text-xs text-slate-300">
                Comprá más rápido y seguí tus pedidos como App Nativa.
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            aria-label="Cerrar aviso de instalación"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isIosSafari ? (
          <div className="mt-3 rounded-xl bg-slate-900/90 p-2.5 text-xs text-slate-200 border border-slate-700/70">
            En iPhone/iPad: tocá{" "}
            <span className="inline-flex items-center gap-1 font-semibold text-[#00e5c3]">
              <Share className="h-3.5 w-3.5" /> Compartir
            </span>{" "}
            y luego <span className="font-semibold text-white">&quot;Agregar a inicio&quot;</span>.
          </div>
        ) : (
          <button
            onClick={handleInstall}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] px-4 py-2 text-sm font-bold text-[#070b14] transition hover:opacity-95"
          >
            <Download className="h-4 w-4" />
            Instalar ahora en mi dispositivo
          </button>
        )}
      </div>
    </div>
  );
}
