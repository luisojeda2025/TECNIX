import { NextResponse } from "next/server";
import { readStoreConfig } from "@/lib/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const branch = (searchParams.get("branch") || "").trim().toUpperCase();
  const category = (searchParams.get("category") || "").trim().toLowerCase();

  const { products } = readStoreConfig();
  const filtered = products.filter((p) => {
    if (!p.isActive) return false;
    if (branch && p.branch !== branch) return false;
    if (category && p.category.toLowerCase() !== category) return false;
    if (q) {
      const hay = `${p.name} ${p.category} ${p.shortSpecs} ${p.sku} ${p.branch}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  return NextResponse.json({ products: filtered, total: filtered.length });
}
