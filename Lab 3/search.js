// Drill 2: Live Search filtering a hardcoded list of 10 product names
document.addEventListener("DOMContentLoaded", () => {
  const products = [
    "Headphone Gen 2",
    "Headphone Gen 1",
    "Smart Watch",
    "Smart Watch Gen 2",
    "Wireless Mouse",
    "Mechanical Keyboard",
    "Fast Powerbank 20000mAh",
    "USB-C GaN Charger 65W",
    "Bluetooth Portable Speaker",
    "Studio Monitor Stand",
  ];

  const searchInput = document.getElementById("search-input");
  const statusEl = document.getElementById("search-status");
  const listEl = document.getElementById("product-list");
  const emptyEl = document.getElementById("empty-state");

  function renderList(items, query) {
    listEl.innerHTML = "";

    if (items.length === 0) {
      emptyEl.hidden = false;
      statusEl.textContent = `Showing 0 of ${products.length} products for "${query}"`;
      return;
    }

    emptyEl.hidden = true;
    statusEl.textContent = query
      ? `Showing ${items.length} of ${products.length} products matching "${query}"`
      : `Showing all ${items.length} products`;

    items.forEach((name) => {
      const li = document.createElement("li");
      li.textContent = name;
      listEl.appendChild(li);
    });
  }

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim();
    const lower = query.toLowerCase();
    const filtered = products.filter((item) => item.toLowerCase().includes(lower));
    renderList(filtered, query);
  });

  renderList(products, "");
});
