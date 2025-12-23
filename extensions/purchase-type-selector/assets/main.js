let selectedPurchaseType = "otp";

// Restore on reload
document.addEventListener("DOMContentLoaded", () => {
  const saved = localStorage.getItem("purchase_type");
  if (saved) {
    selectedPurchaseType = saved;
    const radio = document.querySelector(
      `input[name="purchase_type"][value="${saved}"]`
    );
    if (radio) radio.checked = true;
  }
});

// Update when changed
document.querySelectorAll('input[name="purchase_type"]').forEach(radio => {
  radio.addEventListener("change", (e) => {
    selectedPurchaseType = e.target.value;
    localStorage.setItem("purchase_type", selectedPurchaseType);
  });
});

// ✅ Attach property to product form (works with selling plans)
document.addEventListener("submit", function (e) {
  const form = e.target;
  if (form.matches('form[action*="/cart/add"]')) {
    let input = form.querySelector('input[name="properties[purchase_type]"]');

    if (!input) {
      input = document.createElement("input");
      input.type = "hidden";
      input.name = "properties[purchase_type]";
      form.appendChild(input);
    }

    input.value = selectedPurchaseType;
  }
});
