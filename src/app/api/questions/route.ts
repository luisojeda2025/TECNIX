import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readStoreConfig } from "@/lib/store";

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const config = readStoreConfig();
  const productMap = new Map(config.products.map((p) => [p.id, p.name]));
  const questions = (config.questions || []).map((q) => ({
    ...q,
    productName: productMap.get(q.productId) || "Producto",
  }));
  const unansweredCount = questions.filter((q) => !q.answer).length;

  return NextResponse.json({ questions, unansweredCount });
}
