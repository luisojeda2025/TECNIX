import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getSession } from "@/lib/auth";
import { readStoreConfig } from "@/lib/store";
import { SuperAdminClient } from "@/components/SuperAdminClient";

export const dynamic = "force-dynamic";

export default async function SuperAdminPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login?redirect=/superadmin");
  }

  if (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN") {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center p-4">
        <div className="max-w-md rounded-2xl border border-red-500/40 bg-[#0e1628] p-6 text-center">
          <ShieldAlert className="h-10 w-10 text-red-400 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-white">Acceso restringido</h1>
          <p className="mt-2 text-xs text-slate-400">
            Tu cuenta ({session.email}) tiene nivel <strong className="text-white">{session.role}</strong> y no tiene permisos para acceder al panel administrativo.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-[#00e5c3] px-4 py-2 text-xs font-bold text-[#070b14]"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const config = readStoreConfig();
  return <SuperAdminClient user={session} initialConfig={config} />;
}
