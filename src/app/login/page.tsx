"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, ArrowRight, ShieldCheck, ArrowLeft } from "lucide-react";
import { APP_NAME, APP_VERSION } from "@/lib/version";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Error al iniciar sesión");
        setLoading(false);
        return;
      }

      const role = data.user?.role;
      if (redirectParam && (role === "SUPER_ADMIN" || role === "ADMIN" || !redirectParam.startsWith("/superadmin"))) {
        router.push(redirectParam);
      } else if (role === "SUPER_ADMIN" || role === "ADMIN") {
        router.push("/superadmin");
      } else {
        router.push("/mi-cuenta");
      }
      router.refresh();
    } catch {
      setError("No pudimos conectar con el servidor.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#0e1628] p-6 md:p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/images/logo-tecnix.jpeg"
              alt={APP_NAME}
              className="h-10 w-10 rounded-xl border border-[#00e5c3]/50 object-cover"
            />
            <span className="text-xl font-black bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] bg-clip-text text-transparent">
              {APP_NAME}
            </span>
          </Link>
          <span className="font-mono text-[11px] text-slate-500">v{APP_VERSION}</span>
        </div>

        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#00e5c3]" />
          Iniciar sesión
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Ingresá con tu cuenta para acceder a tu perfil o panel habilitado.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
            <div className="flex items-center rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2.5 focus-within:border-[#00e5c3]">
              <Mail className="h-4 w-4 text-slate-400 mr-2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                className="w-full bg-transparent text-sm text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Contraseña</label>
            <div className="flex items-center rounded-xl border border-slate-700 bg-[#070b14] px-3 py-2.5 focus-within:border-[#00e5c3]">
              <Lock className="h-4 w-4 text-slate-400 mr-2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent text-sm text-white outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5c3] to-[#8b5cf6] py-3 text-sm font-bold text-[#070b14] hover:opacity-95 disabled:opacity-60 transition"
          >
            {loading ? "Validando..." : "Ingresar"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-slate-800 pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#00e5c3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a la tienda
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070b14]" />}>
      <LoginForm />
    </Suspense>
  );
}
