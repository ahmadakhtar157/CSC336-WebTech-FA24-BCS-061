# Assignment 3 — Interactive E-commerce (Cart, Validation, Live Data)

**Name:** Ahmad Akhtar  
**Roll No.:** FA24-BCS-061  
**Reference Site:** Same reference site as Assignment 2 — FASTER (https://pk.hellofaster.com/)

## What I Built
- **Dynamic Product Catalog (`products.json` + Fetch API):** `index.html` loads all 8 FASTER products dynamically from `products.json` via `fetch()` with category filter chips and live search.
- **Product Detail Page (`product.html`):** Reads `?id=` from the URL, fetches the matching product from `products.json`, displays specs and stock, and adds the selected quantity to the cart.
- **Working Cart & Header Badge (`js/store.js`):** Persistent `localStorage` cart with live header item count updated on every add/update/remove action. Uses array methods `map`, `filter`, and `reduce` throughout.
- **Cart & Checkout Page (`cart.html` + `js/cart.js`):** Change item quantities, remove items, view calculated subtotal/shipping/total, and validate the checkout form (name, email, Pakistani mobile number, address) using regular expressions before allowing submission.

## How to Run
Because `fetch("products.json")` requires HTTP (not `file://`), serve this folder with any local static server:

```bash
npx serve .
```

Then open `http://localhost:3000`.

## Deliverables
- `index.html`, `product.html`, `cart.html`
- `products.json`
- `css/style.css`, `js/store.js`, `js/app.js`, `js/product.js`, `js/cart.js`, `images/`
- `Assignment3_Ahmad_Akhtar_FA24-BCS-061.pdf`
