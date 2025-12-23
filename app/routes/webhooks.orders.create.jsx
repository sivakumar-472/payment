import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  const { payload, shop } = await authenticate.webhook(request);

  const orderId = payload.id;
  const paymentMethod = payload.payment_gateway_names;
  const paymentStatus = payload.financial_status;

  const lineItems = payload.line_items || [];

  const subscriptionItemCount = lineItems.filter(
    (item) => item.selling_plan_allocation
  ).length;

  const otpItemCount = lineItems.filter(
    (item) => !item.selling_plan_allocation
  ).length;

  console.log("📦 ORDERS CREATE WEBHOOK");
  console.log({
    shop,
    orderId,
    paymentMethod,
    otpItemCount,
    subscriptionItemCount,
    paymentStatus,
  });

  return new Response("OK");
};
