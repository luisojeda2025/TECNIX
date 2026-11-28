import Link from "next/link";
import { redirect } from "next/navigation";
import { User, Package, LogOut, ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/auth";
import { APP_NAME, APP_VERSION } from "@/lib/version";

export const dynamic = "force-dynamic";

export default async function MiCuentaPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?redirect=/mi-cuenta");
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <Link href="/" className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-[#00e5c3]">
            <ArrowLeft className="h-4 w-4" />
            Volver a {APP_NAME}
          </Link>
          <span className="font-mono text-xs text-slate-500">v{APP_VERSION}</span>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-800 bg-[#0e1628] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00e5c3]/15 text-[#00e5c3]">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">{session.name}</h1>
                <p className="text-xs text-slate-400">
                  {session.email} · Rol: <span className="text-[#00e5c3]">{session.role}</span>
                </p>
              </div>
            </div>

            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4" />
                Cerrar sesión
              </button>
            </form>
          </div>

          <div className="mt-6 rounded-xl border border-slate-800 bg-[#070b14] p-5">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Package className="h-4 w-4 text-[#00e5c3]" />
              Mis Compras y Seguimiento
            </h2>
            <p className="mt-2 text-xs text-slate-400">
              Todavía no realizaste pedidos desde esta cuenta. Cuando compres, aquí verás el estado de tu envío y tus comprobantes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
