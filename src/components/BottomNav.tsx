"use client";

import Link from "next/link";
import { Home, Grid2X2, Search, ShoppingCart, User } from "lucide-react";

interface BottomNavProps {
  cartCount?: number;
  onOpenSearch?: () => void;
  onOpenCart?: () => void;
}

export function BottomNav({ cartCount = 0, onOpenSearch, onOpenCart }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegación principal móvil"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800/90 bg-[#070b14]/95 backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-5 py-2 text-[11px] font-medium text-slate-400">
        <Link href="/" className="flex flex-col items-center gap-1 text-[#00e5c3]">
          <Home className="h-5 w-5" />
          <span>Inicio</span>
        </Link>
        <a href="#categorias" className="flex flex-col items-center gap-1 hover:text-white">
          <Grid2X2 className="h-5 w-5" />
          <span>Categorías</span>
        </a>
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex flex-col items-center gap-1 hover:text-white"
        >
          <Search className="h-5 w-5" />
          <span>Buscar</span>
        </button>
        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center gap-1 hover:text-white"
        >
          <div className="relative">
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#00e5c3] px-1 text-[10px] font-extrabold text-[#070b14]">
                {cartCount}
              </span>
            )}
          </div>
          <span>Carrito</span>
        </button>
        <Link href="/mi-cuenta" className="flex flex-col items-center gap-1 hover:text-white">
          <User className="h-5 w-5" />
          <span>Mi Cuenta</span>
        </Link>
      </div>
    </nav>
  );
}
