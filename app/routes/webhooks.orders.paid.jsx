import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  console.log("🔥 ORDERS PAID WEBHOOK HIT");

  const { topic, shop, payload } = await authenticate.webhook(request);

  const orderId = payload.id;
  const paymentMethod =
    payload.payment_gateway_names?.[0] || "unknown";
  const paymentStatus = payload.financial_status;

  let otpItemCount = 0;
  let subscriptionItemCount = 0;

  for (const line of payload.line_items || []) {
    const purchaseTypeAttr = (line.properties || []).find(
      (p) => p.name === "purchase_type"
    );

    const purchaseType = purchaseTypeAttr?.value;

    if (purchaseType === "one-time-purchase") {
      otpItemCount += line.quantity;
    }

    if (purchaseType === "subscription") {
      subscriptionItemCount += line.quantity;
    }
  }

  console.log("💰 ORDERS PAID WEBHOOK");
  console.log({
    shop,
    orderId,
    paymentMethod,
    otpItemCount,
    subscriptionItemCount,
    paymentStatus,
  });

  return new Response("OK", { status: 200 });
};
