"use client";

import { useEffect, useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";
import { trackEvent } from "@/lib/track";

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

    const dismissed = sessionStorage.getItem("tecnix_app_prompt_dismissed");
    if (dismissed) return;

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);

    if (isIos && isSafari) {
      setIsIosSafari(true);
      const timer = setTimeout(() => setVisible(true), 2500);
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
      trackEvent({ type: "PWA_INSTALL", path: "/" });
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    sessionStorage.setItem("tecnix_app_prompt_dismissed", "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-20 left-3 right-3 z-50 md:bottom-6 md:left-auto md:right-6 md:max-w-sm">
      <div className="rounded-2xl border border-[#00e5c3]/40 bg-[#0e1628]/95 p-4 shadow-2xl shadow-black/60 backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/hero-logo-tecnix.png"
              alt="App TECNIX"
              className="h-11 w-11 object-contain"
            />
            <div>
              <p className="text-sm font-bold text-white flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-[#00e5c3]" />
                Llevá TECNIX en tu celular
              </p>
              <p className="text-xs text-slate-300">
                Acceso directo desde tu pantalla de inicio para comprar más rápido.
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            aria-label="Cerrar"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isIosSafari ? (
          <div className="mt-3 rounded-xl bg-slate-900/90 p-2.5 text-xs text-slate-200 border border-slate-700/70">
            Tocá{" "}
            <span className="inline-flex items-center gap-1 font-semibold text-[#00e5c3]">
              <Share className="h-3.5 w-3.5" /> Compartir
            </span>{" "}
            y elegí <span className="font-semibold text-white">&quot;Agregar a inicio&quot;</span>.
          </div>
        ) : (
          <button
            onClick={handleInstall}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] px-4 py-2 text-sm font-bold text-[#070b14] transition hover:opacity-95"
          >
            <Download className="h-4 w-4" />
            Descargar App
          </button>
        )}
      </div>
    </div>
  );
}
