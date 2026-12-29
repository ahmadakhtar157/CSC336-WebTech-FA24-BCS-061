import { addToCart, fetchProducts, formatPKR, initNavbar } from "./api.js";

document.addEventListener("DOMContentLoaded", async () => {
  initNavbar();

  const gridEl = document.getElementById("product-grid");
  const statusEl = document.getElementById("catalog-status");
  const filtersEl = document.getElementById("filter-chips");
  const searchEl = document.getElementById("search-input");

  let allProducts = [];
  let activeCategory = "All";

  function renderChips(products) {
    const categories = ["All", ...new Set(products.map((p) => p.category))];
    filtersEl.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = cat === activeCategory ? "chip active" : "chip";
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        filtersEl.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
        renderGrid();
      });
      filtersEl.appendChild(btn);
    });
  }

  function renderGrid() {
    const query = searchEl.value.trim().toLowerCase();
    const visible = allProducts.filter((p) => {
      const catOk = activeCategory === "All" || p.category === activeCategory;
      const textOk =
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query);
      return catOk && textOk;
    });

    statusEl.textContent = `Showing ${visible.length} of ${allProducts.length} products from GET /api/products`;
    gridEl.innerHTML = "";

    if (visible.length === 0) {
      gridEl.innerHTML = `<p class="status-note">No matching products found.</p>`;
      return;
    }

    visible.forEach((product) => {
      const pid = product._id || product.slug;
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <a href="product.html?id=${encodeURIComponent(pid)}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
        <div class="card-details">
          <span class="product-category">${product.category}</span>
          <h3 class="product-name">
            <a href="product.html?id=${encodeURIComponent(pid)}">${product.name}</a>
          </h3>
          <p class="product-price">${formatPKR(product.price)}</p>
          <button type="button" class="btn btn-cart">Add to Cart</button>
        </div>
      `;
      card.querySelector(".btn-cart").addEventListener("click", () => addToCart(product, 1));
      gridEl.appendChild(card);
    });
  }

  searchEl.addEventListener("input", renderGrid);

  try {
    allProducts = await fetchProducts();
    renderChips(allProducts);
    renderGrid();
  } catch (err) {
    statusEl.textContent = "Failed to load products from API.";
    gridEl.innerHTML = `<div class="alert alert-error">${err.message}. Start the backend server in <code>Assignment 4/server</code>.</div>`;
  }
});
