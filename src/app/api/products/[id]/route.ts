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
  const current = readStoreConfig();
  const idx = current.products.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
  }

  const updatedProduct = {
    ...current.products[idx],
    ...body,
    id,
  };
  const products = [...current.products];
  products[idx] = updatedProduct;

  writeStoreConfig({ ...current, products });
  return NextResponse.json({ product: updatedProduct, products });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { id } = await context.params;
  const current = readStoreConfig();
  const products = current.products.filter((p) => p.id !== id);
  writeStoreConfig({ ...current, products });
  return NextResponse.json({ ok: true, products });
}
