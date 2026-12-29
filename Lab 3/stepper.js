// Drill 1: Quantity Stepper (+ / - buttons, never going below 1)
document.addEventListener("DOMContentLoaded", () => {
  const UNIT_PRICE = 3499;
  const MIN_QTY = 1;

  const decBtn = document.getElementById("dec-btn");
  const incBtn = document.getElementById("inc-btn");
  const qtyValue = document.getElementById("qty-value");
  const subtotalEl = document.getElementById("subtotal");
  const noteEl = document.getElementById("stepper-note");

  let quantity = MIN_QTY;

  function render() {
    qtyValue.textContent = quantity;
    subtotalEl.textContent = `Rs. ${(quantity * UNIT_PRICE).toLocaleString("en-PK")}`;
    decBtn.disabled = quantity <= MIN_QTY;
    noteEl.textContent =
      quantity === MIN_QTY
        ? "Minimum quantity reached (1)."
        : `Selected ${quantity} items.`;
  }

  incBtn.addEventListener("click", () => {
    quantity += 1;
    render();
  });

  decBtn.addEventListener("click", () => {
    if (quantity > MIN_QTY) {
      quantity -= 1;
      render();
    }
  });

  render();
});
