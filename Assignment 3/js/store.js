// Shared store helpers: products fetch, localStorage cart (map/filter/reduce), header badge & toast
const CART_KEY = "faster_cart_v1";
const FREE_SHIPPING_THRESHOLD = 5000;
const SHIPPING_FEE = 250;

export function formatPKR(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
}

export async function fetchProducts() {
  const response = await fetch("products.json");
  if (!response.ok) {
    throw new Error(`Failed to load products (HTTP ${response.status})`);
  }
  return response.json();
}

export function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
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
  const qty = Math.max(1, Number(quantity) || 1);
  const cart = getCart();
  const exists = cart.some((item) => item.id === product.id);

  const updated = exists
    ? cart.map((item) =>
        item.id === product.id
          ? { ...item, qty: item.qty + qty }
          : item
      )
    : [
        ...cart,
        {
          id: product.id,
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
  const cart = getCart();
  const updated = cart
    .map((item) =>
      item.id === productId ? { ...item, qty: item.qty + delta } : item
    )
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
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  return { subtotal, shipping, total };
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
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

export function initNavbar() {
  updateCartBadge();
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}
