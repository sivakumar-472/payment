import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
    console.log("🔥 CHECKOUT CREATE WEBHOOK HIT");
  const { shop, topic, payload } = await authenticate.webhook(request);

  console.log("✅ CHECKOUT CREATE");
  console.log("Shop:", shop);
  console.log("Checkout ID:", payload.id);
  console.log("Payment gateway:", payload.payment_gateway_names);

  return new Response("OK");
};

