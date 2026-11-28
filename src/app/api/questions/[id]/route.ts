import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readStoreConfig, writeStoreConfig } from "@/lib/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const answer = String(body?.answer || "").trim();

  if (!answer) {
    return NextResponse.json({ error: "La respuesta no puede estar vacía." }, { status: 400 });
  }

  const current = readStoreConfig();
  const questions = (current.questions || []).map((q) =>
    q.id === id ? { ...q, answer } : q
  );
  writeStoreConfig({ ...current, questions });

  return NextResponse.json({ ok: true, questions });
}
