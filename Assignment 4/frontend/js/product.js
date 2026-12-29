import { addToCart, fetchProductById, formatPKR, initNavbar } from "./api.js";

document.addEventListener("DOMContentLoaded", async () => {
  initNavbar();

  const container = document.getElementById("detail-container");
  const breadcrumbName = document.getElementById("breadcrumb-name");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || "p1";

  try {
    const product = await fetchProductById(id);
    document.title = `${product.name} | FASTER`;
    breadcrumbName.textContent = product.name;

    const specsMarkup = (product.specs || []).map((s) => `<li>${s}</li>`).join("");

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
              <input type="number" id="qty" min="1" max="${product.stock || 10}" value="1">
            </div>
            <button type="button" id="add-detail-btn" class="btn btn-cart">Add to Cart</button>
          </div>
        </div>
      </article>
    `;

    const qtyInput = document.getElementById("qty");
    document.getElementById("add-detail-btn").addEventListener("click", () => {
      const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
      addToCart(product, qty);
    });
  } catch (err) {
    container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
});
