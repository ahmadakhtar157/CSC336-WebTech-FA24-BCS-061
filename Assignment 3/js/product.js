// Product detail page: reads ?id= query param, loads product from products.json
import { addToCart, fetchProducts, formatPKR, initNavbar } from "./store.js";

document.addEventListener("DOMContentLoaded", async () => {
  initNavbar();

  const container = document.getElementById("detail-container");
  const breadcrumbName = document.getElementById("breadcrumb-name");
  const params = new URLSearchParams(window.location.search);
  const targetId = params.get("id") || "p1";

  try {
    const products = await fetchProducts();
    const product = products.find((p) => p.id === targetId) || products[0];

    document.title = `${product.name} | FASTER`;
    breadcrumbName.textContent = product.name;

    const specsMarkup = product.specs.map((spec) => `<li>${spec}</li>`).join("");

    container.innerHTML = `
      <article class="product-detail">
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h1>${product.name}</h1>
          <p class="detail-price">${formatPKR(product.price)}</p>
          <p>${product.description}</p>
          <ul class="spec-list">${specsMarkup}</ul>
          <p class="status-note">${product.stock} units in stock</p>
          <div class="qty-row">
            <div class="qty-group">
              <label for="qty">Quantity</label>
              <input type="number" id="qty" name="qty" min="1" max="${product.stock}" value="1">
            </div>
            <button type="button" id="add-detail-btn" class="btn btn-cart">Add to Cart</button>
          </div>
        </div>
      </article>
    `;

    const qtyInput = document.getElementById("qty");
    document.getElementById("add-detail-btn").addEventListener("click", () => {
      const qty = Math.min(product.stock, Math.max(1, parseInt(qtyInput.value, 10) || 1));
      qtyInput.value = String(qty);
      addToCart(product, qty);
    });
  } catch (err) {
    container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
});
