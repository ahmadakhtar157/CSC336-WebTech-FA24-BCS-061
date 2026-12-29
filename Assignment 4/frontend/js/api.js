// Shared API client, JWT auth state, cart state, and navbar helpers
const CART_KEY = "faster_a4_cart_v1";
const TOKEN_KEY = "faster_a4_token";
const USER_KEY = "faster_a4_user";
const FREE_SHIPPING_THRESHOLD = 5000;
const SHIPPING_FEE = 250;

export const API_BASE =
  window.location.protocol === "file:" ? "http://localhost:5000" : "";

export function formatPKR(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || `Request failed (HTTP ${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export async function fetchProducts(params = {}) {
  const qs = new URLSearchParams();
  if (params.category && params.category !== "All") qs.set("category", params.category);
  if (params.q) qs.set("q", params.q);
  const query = qs.toString() ? `?${qs.toString()}` : "";
  return apiFetch(`/api/products${query}`);
}

export async function fetchProductById(id) {
  return apiFetch(`/api/products/${encodeURIComponent(id)}`);
}

export function getCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

export function addToCart(product, quantity = 1) {
  const id = product._id || product.id || product.slug;
  const qty = Math.max(1, Number(quantity) || 1);
  const cart = getCart();
  const exists = cart.some((item) => item.id === id);

  const updated = exists
    ? cart.map((item) => (item.id === id ? { ...item, qty: item.qty + qty } : item))
    : [
        ...cart,
        {
          id,
          slug: product.slug || id,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category,
          qty,
        },
      ];

  saveCart(updated);
  showToast(`${product.name} added to cart (${qty})`);
  return updated;
}

export function updateCartQuantity(productId, delta) {
  const updated = getCart()
    .map((item) => (item.id === productId ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
  saveCart(updated);
  return updated;
}

export function removeFromCart(productId) {
  const updated = getCart().filter((item) => item.id !== productId);
  saveCart(updated);
  return updated;
}

export function clearCart() {
  saveCart([]);
}

export function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

export function getCartTotals() {
  const subtotal = getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
}

export function updateCartBadge() {
  const count = getCartCount();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = String(count);
  });
}

let toastTimer;
export function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

export function initNavbar() {
  updateCartBadge();

  const authSlot = document.getElementById("auth-actions");
  if (authSlot) {
    const user = getUser();
    if (user) {
      authSlot.innerHTML = `
        <span class="user-pill">Hi, ${user.name}</span>
        <button type="button" id="logout-btn" class="btn btn-outline btn-sm">Logout</button>
      `;
      document.getElementById("logout-btn").addEventListener("click", async () => {
        try {
          await apiFetch("/api/auth/logout", { method: "POST" });
        } catch {
          // ignore network error during logout
        }
        clearAuth();
        window.location.href = "index.html";
      });
    } else {
      authSlot.innerHTML = `
        <a class="btn btn-outline btn-sm" href="login.html">Login</a>
        <a class="btn btn-outline btn-sm" href="register.html">Register</a>
      `;
    }
  }

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
}
