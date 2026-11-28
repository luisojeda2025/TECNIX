import { readStoreConfig } from "@/lib/store";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialConfig = readStoreConfig();
  return <StorefrontClient initialConfig={initialConfig} />;
}
