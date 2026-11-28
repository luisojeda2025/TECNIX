import { getSession } from "@/lib/auth";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await getSession();
  return (
    <CheckoutClient
      defaultEmail={session?.email}
      defaultName={session?.name}
    />
  );
}
