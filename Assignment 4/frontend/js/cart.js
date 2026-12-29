import {
  apiFetch,
  clearCart,
  formatPKR,
  getCart,
  getCartTotals,
  getUser,
  initNavbar,
  removeFromCart,
  updateCartQuantity,
} from "./api.js";

const PATTERNS = {
  name: /^[A-Za-z][A-Za-z\s.'-]{2,59}$/,
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  phone: /^(?:\+92|0)3[0-9]{2}[-\s]?[0-9]{7}$/,
  address: /^.{10,200}$/,
};

const ERROR_MESSAGES = {
  name: "Enter a valid full name (at least 3 letters).",
  email: "Enter a valid email address.",
  phone: "Enter a valid Pakistani mobile number (e.g. 0300-1234567).",
  address: "Enter a full delivery address (at least 10 characters).",
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();

  const itemsEl = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("summary-subtotal");
  const shippingEl = document.getElementById("summary-shipping");
  const totalEl = document.getElementById("summary-total");
  const form = document.getElementById("checkout-form");
  const checkoutMsg = document.getElementById("checkout-msg");
  const authBanner = document.getElementById("auth-banner");
  const submitBtn = document.getElementById("place-order-btn");
  const ordersSection = document.getElementById("orders-history");

  const user = getUser();
  if (user) {
    form.elements.name.value = user.name || "";
    form.elements.email.value = user.email || "";
    authBanner.innerHTML = `<div class="alert alert-info">Signed in as <strong>${user.email}</strong>. Orders will be linked to your account.</div>`;
    loadMyOrders();
  } else {
    authBanner.innerHTML = `<div class="alert alert-error">You must <a href="login.html?next=cart.html">log in</a> or <a href="register.html">register</a> before placing an order (<code>POST /api/orders</code> is protected).</div>`;
  }

  async function loadMyOrders() {
    try {
      const data = await apiFetch("/api/orders/my");
      if (!data.orders || data.orders.length === 0) {
        ordersSection.innerHTML = `<p class="status-note">You have not placed any orders yet.</p>`;
        return;
      }
      ordersSection.innerHTML = data.orders
        .map(
          (o) => `
          <div class="order-card">
            <div class="order-card-head">
              <span>${o.orderNumber}</span>
              <span class="badge-ok">${o.status}</span>
            </div>
            <p class="cart-item-meta">${o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
            <p class="cart-item-meta"><strong>Total: ${formatPKR(o.total)}</strong></p>
          </div>
        `
        )
        .join("");
    } catch {
      ordersSection.innerHTML = `<p class="status-note">Log in again to view your saved orders.</p>`;
    }
  }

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
          <p>Your cart is empty.</p>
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
            <p class="cart-item-meta"><strong>${formatPKR(item.price * item.qty)}</strong></p>
          </div>
          <div class="cart-item-controls">
            <div class="qty-stepper">
              <button type="button" data-action="dec">&minus;</button>
              <span>${item.qty}</span>
              <button type="button" data-action="inc">+</button>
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
    const ok = PATTERNS[name].test(input.value.trim());
    input.classList.toggle("valid", ok);
    input.classList.toggle("invalid", !ok);
    errorEl.textContent = ok ? "" : ERROR_MESSAGES[name];
    return ok;
  }

  Object.keys(PATTERNS).forEach((f) =>
    form.elements[f].addEventListener("input", () => validateField(f))
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    checkoutMsg.innerHTML = "";

    const cart = getCart();
    if (cart.length === 0) return;

    const results = Object.keys(PATTERNS).map(validateField);
    if (results.some((ok) => !ok)) {
      checkoutMsg.innerHTML = `<div class="alert alert-error">Please fix the highlighted fields.</div>`;
      return;
    }

    if (!getUser()) {
      checkoutMsg.innerHTML = `<div class="alert alert-error">Please <a href="login.html?next=cart.html">log in</a> to place your order.</div>`;
      return;
    }

    submitBtn.disabled = true;
    try {
      const res = await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map((item) => ({ productId: item.id, qty: item.qty })),
          shipping: {
            name: form.elements.name.value.trim(),
            email: form.elements.email.value.trim(),
            phone: form.elements.phone.value.trim(),
            address: form.elements.address.value.trim(),
          },
        }),
      });

      clearCart();
      renderCart();
      loadMyOrders();
      checkoutMsg.innerHTML = `
        <div class="alert alert-success">
          <strong>Order placed! (${res.order.orderNumber})</strong><br>
          Total saved on server: <strong>${formatPKR(res.order.total)}</strong>
        </div>
      `;
    } catch (err) {
      checkoutMsg.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    } finally {
      submitBtn.disabled = getCart().length === 0;
    }
  });

  renderCart();
});
