// Homepage: dynamically fetch products.json, filter/search, and handle Add to Cart
import { addToCart, fetchProducts, formatPKR, initNavbar } from "./store.js";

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
    const visible = allProducts.filter((product) => {
      const matchesCat = activeCategory === "All" || product.category === activeCategory;
      const matchesText =
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCat && matchesText;
    });

    statusEl.textContent = `Showing ${visible.length} of ${allProducts.length} products (loaded via Fetch API)`;
    gridEl.innerHTML = "";

    if (visible.length === 0) {
      gridEl.innerHTML = `<p class="status-note">No products match your search or category filter.</p>`;
      return;
    }

    visible.forEach((product) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <a href="product.html?id=${encodeURIComponent(product.id)}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
        <div class="card-details">
          <span class="product-category">${product.category}</span>
          <h3 class="product-name">
            <a href="product.html?id=${encodeURIComponent(product.id)}">${product.name}</a>
          </h3>
          <p class="product-price">${formatPKR(product.price)}</p>
          <button type="button" class="btn btn-cart">Add to Cart</button>
        </div>
      `;

      card.querySelector(".btn-cart").addEventListener("click", () => {
        addToCart(product, 1);
      });

      gridEl.appendChild(card);
    });
  }

  searchEl.addEventListener("input", renderGrid);

  try {
    allProducts = await fetchProducts();
    renderChips(allProducts);
    renderGrid();
  } catch (err) {
    statusEl.textContent = "Could not load products.";
    gridEl.innerHTML = `<div class="alert alert-error">${err.message}. Serve this folder over HTTP (e.g. Live Server or <code>npx serve</code>) so <code>fetch("products.json")</code> succeeds.</div>`;
  }
});
