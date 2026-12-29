// Cart page: render items with map/filter/reduce, update qty, remove item, and regex checkout validation
import {
  clearCart,
  formatPKR,
  getCart,
  getCartTotals,
  initNavbar,
  removeFromCart,
  updateCartQuantity,
} from "./store.js";

const PATTERNS = {
  name: /^[A-Za-z][A-Za-z\s.'-]{2,59}$/,
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  phone: /^(?:\+92|0)3[0-9]{2}[-\s]?[0-9]{7}$/,
  address: /^.{10,200}$/,
};

const ERROR_MESSAGES = {
  name: "Enter a valid full name (at least 3 letters, no digits).",
  email: "Enter a valid email address (e.g. ahmad@example.com).",
  phone: "Enter a valid Pakistani mobile number (e.g. 0300-1234567 or +923001234567).",
  address: "Enter a complete delivery address (at least 10 characters).",
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();

  const itemsEl = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("summary-subtotal");
  const shippingEl = document.getElementById("summary-shipping");
  const totalEl = document.getElementById("summary-total");
  const form = document.getElementById("checkout-form");
  const checkoutMsg = document.getElementById("checkout-msg");
  const submitBtn = document.getElementById("place-order-btn");

  function renderCart() {
    const cart = getCart();
    const { subtotal, shipping, total } = getCartTotals();

    subtotalEl.textContent = formatPKR(subtotal);
    shippingEl.textContent = shipping === 0 ? "Free" : formatPKR(shipping);
    totalEl.textContent = formatPKR(total);
    submitBtn.disabled = cart.length === 0;

    if (cart.length === 0) {
      itemsEl.innerHTML = `
        <div class="empty-cart">
          <p>Your cart is currently empty.</p>
          <a href="index.html" class="btn btn-outline">Browse Products</a>
        </div>
      `;
      return;
    }

    itemsEl.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item" data-id="${item.id}">
          <img src="${item.image}" alt="${item.name}">
          <div>
            <h3>${item.name}</h3>
            <p class="cart-item-meta">${formatPKR(item.price)} each</p>
            <p class="cart-item-meta"><strong>Line total: ${formatPKR(item.price * item.qty)}</strong></p>
          </div>
          <div class="cart-item-controls">
            <div class="qty-stepper" aria-label="Change quantity for ${item.name}">
              <button type="button" data-action="dec" aria-label="Decrease quantity">&minus;</button>
              <span>${item.qty}</span>
              <button type="button" data-action="inc" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="btn btn-danger" data-action="remove">Remove</button>
          </div>
        </div>
      `
      )
      .join("");

    itemsEl.querySelectorAll(".cart-item").forEach((row) => {
      const id = row.dataset.id;
      row.querySelector('[data-action="dec"]').addEventListener("click", () => {
        updateCartQuantity(id, -1);
        renderCart();
      });
      row.querySelector('[data-action="inc"]').addEventListener("click", () => {
        updateCartQuantity(id, 1);
        renderCart();
      });
      row.querySelector('[data-action="remove"]').addEventListener("click", () => {
        removeFromCart(id);
        renderCart();
      });
    });
  }

  function validateField(name) {
    const input = form.elements[name];
    const errorEl = document.getElementById(`err-${name}`);
    const value = input.value.trim();
    const isValid = PATTERNS[name].test(value);

    input.classList.toggle("valid", isValid);
    input.classList.toggle("invalid", !isValid);
    errorEl.textContent = isValid ? "" : ERROR_MESSAGES[name];
    return isValid;
  }

  Object.keys(PATTERNS).forEach((field) => {
    form.elements[field].addEventListener("input", () => validateField(field));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    checkoutMsg.innerHTML = "";

    const cart = getCart();
    if (cart.length === 0) {
      checkoutMsg.innerHTML = `<div class="alert alert-error">Add at least one item to your cart before checking out.</div>`;
      return;
    }

    const results = Object.keys(PATTERNS).map((field) => validateField(field));
    if (results.some((ok) => !ok)) {
      checkoutMsg.innerHTML = `<div class="alert alert-error">Please fix the highlighted fields before placing your order.</div>`;
      return;
    }

    const { total } = getCartTotals();
    const customerName = form.elements.name.value.trim();
    const orderId = `FST-${Math.floor(100000 + Math.random() * 900000)}`;

    clearCart();
    form.reset();
    Object.keys(PATTERNS).forEach((field) => {
      form.elements[field].classList.remove("valid", "invalid");
    });
    renderCart();

    checkoutMsg.innerHTML = `
      <div class="alert alert-success">
        <strong>Order confirmed! (${orderId})</strong><br>
        Thank you, ${customerName}. Your order total of <strong>${formatPKR(total)}</strong> has been received.
      </div>
    `;
  });

  renderCart();
});
