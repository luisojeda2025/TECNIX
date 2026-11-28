"use client";

import Link from "next/link";
import { Home, Cpu, Code2, ShoppingCart, ShieldCheck } from "lucide-react";

export function BottomNav() {
  return (
    <nav
      aria-label="Navegación principal móvil"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-[#070b14]/95 backdrop-blur-lg md:hidden"
    >
      <div className="grid grid-cols-5 py-2 text-[11px] font-medium text-slate-400">
        <Link href="/" className="flex flex-col items-center gap-1 text-[#00e5c3]">
          <Home className="h-5 w-5" />
          <span>Inicio</span>
        </Link>
        <Link href="/#hardware" className="flex flex-col items-center gap-1 hover:text-white">
          <Cpu className="h-5 w-5" />
          <span>Hardware</span>
        </Link>
        <Link href="/#software" className="flex flex-col items-center gap-1 hover:text-white">
          <Code2 className="h-5 w-5" />
          <span>Software</span>
        </Link>
        <Link href="/#carrito" className="flex flex-col items-center gap-1 hover:text-white">
          <ShoppingCart className="h-5 w-5" />
          <span>Carrito</span>
        </Link>
        <Link href="/admin" className="flex flex-col items-center gap-1 hover:text-white">
          <ShieldCheck className="h-5 w-5" />
          <span>Admin</span>
        </Link>
      </div>
    </nav>
  );
}
