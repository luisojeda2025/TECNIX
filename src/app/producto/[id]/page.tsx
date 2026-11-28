import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { readStoreConfig } from "@/lib/store";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const config = readStoreConfig();
  const product = config.products.find((p) => p.id === id && p.isActive);

  if (!product) {
    notFound();
  }

  const related = config.products
    .filter((p) => p.id !== product.id && p.isActive)
    .slice(0, 4);
  const initialQuestions = (config.questions || []).filter((q) => q.productId === product.id);

  return (
    <ProductDetailClient
      product={product}
      related={related}
      initialQuestions={initialQuestions}
      isAuthenticated={Boolean(session)}
      userName={session?.name || null}
    />
  );
}

