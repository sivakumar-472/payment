import { useEffect, useState } from "react";
import { authenticate } from "../shopify.server";

/* =====================================================
   LOADER → Read settings from Shop Metafield
===================================================== */
export async function loader({ request }) {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`
    query {
      shop {
        metafield(namespace: "payment_rules", key: "settings") {
          value
        }
      }
    }
  `);

  const result = await response.json();

  const settings = result.data.shop.metafield?.value
    ? JSON.parse(result.data.shop.metafield.value)
    : {
        hide_cod_for_subscription: false,
        rename_bogus_for_otp: false,
      };

  return new Response(JSON.stringify(settings), {
    headers: { "Content-Type": "application/json" },
  });
}

/* =====================================================
   ACTION → Save settings into Shop Metafield
===================================================== */
export async function action({ request }) {
  const { admin } = await authenticate.admin(request);
  const body = await request.json();

  // Fetch Shop ID
  const shopResponse = await admin.graphql(`
    query {
      shop {
        id
      }
    }
  `);

  const shopResult = await shopResponse.json();
  const shopId = shopResult.data.shop.id;

  // Save metafield
  await admin.graphql(
    `
    mutation SavePaymentSettings($value: String!, $ownerId: ID!) {
      metafieldsSet(
        metafields: [
          {
            namespace: "payment_rules"
            key: "settings"
            type: "json"
            value: $value
            ownerId: $ownerId
          }
        ]
      ) {
        userErrors {
          message
        }
      }
    }
    `,
    {
      variables: {
        value: JSON.stringify(body),
        ownerId: shopId,
      },
    }
  );

  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json" },
  });
}

/* =====================================================
   UI → Settings Page
===================================================== */
export default function Settings() {
  const [hideCod, setHideCod] = useState(false);
  const [renameBogus, setRenameBogus] = useState(false);

  // Load existing settings
  useEffect(() => {
    fetch("/app/settings")
      .then((res) => res.json())
      .then((data) => {
        setHideCod(Boolean(data.hide_cod_for_subscription));
        setRenameBogus(Boolean(data.rename_bogus_for_otp));
      });
  }, []);

  // Save settings
  const saveSettings = async () => {
    await fetch(window.location.pathname, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hide_cod_for_subscription: hideCod,
        rename_bogus_for_otp: renameBogus,
      }),
    });

    alert("Settings saved successfully");
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Payment Settings</h1>

        <label style={styles.option}>
          <input
            type="checkbox"
            checked={hideCod}
            onChange={(e) => setHideCod(e.target.checked)}
          />
          <span>Hide Cash on Delivery for Subscription items</span>
        </label>

        <label style={styles.option}>
          <input
            type="checkbox"
            checked={renameBogus}
            onChange={(e) => setRenameBogus(e.target.checked)}
          />
          <span>Rename Bogus Gateway for OTP items</span>
        </label>

        <button style={styles.button} onClick={saveSettings}>
          Save Settings
        </button>
      </div>
    </div>
  );
}

/* =====================================================
   Simple Inline CSS (Clean & Light)
===================================================== */
const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f4f6f8, #eef1f5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "Inter, system-ui, sans-serif",
  },

  card: {
    background: "#ffffff",
    padding: "28px 30px",
    borderRadius: "10px",
    width: "440px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
    border: "1px solid #e5e7eb",
  },

  title: {
    marginBottom: "22px",
    fontSize: "20px",
    fontWeight: "600",
    color: "#111827",
  },

  option: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 14px",
    marginBottom: "12px",
    background: "#f9fafb",
    borderRadius: "8px",
    fontSize: "14px",
    color: "#374151",
    cursor: "pointer",
  },

  button: {
    marginTop: "18px",
    width: "100%",
    padding: "11px",
    background: "#1c0080ff",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    transition: "background 0.2s ease",
  },
};

