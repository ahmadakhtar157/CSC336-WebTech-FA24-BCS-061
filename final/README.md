# FASTER E-commerce Web Application (Lab Final)

**Name:** Muhammad Ahmad Akhtar  
**Roll No.:** FA24-BCS-061

## Personal Numbers
- **N** (last two digits of roll number) = **61**
- **P** = (N mod 5) + 8 = (61 mod 5) + 8 = **9** (number of products seeded into MongoDB)
- **Q** = (N mod 5) + 3 = (61 mod 5) + 3 = **4** (maximum quantity of one product allowed in cart)
- **T** = N × 100 = 61 × 100 = **6100** (order subtotal in Rs. from which shipping is free)

## How to Run
1. Move into the `final/` folder:
   ```bash
   cd final
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (copy `.env.example` and fill in your values):
   - `PORT` — server port (defaults to `3000` if omitted)
   - `MONGO_URI` — MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/faster_shop`)
   - `SESSION_SECRET` — secret string used to sign session cookies
4. Seed the database (safe to run multiple times; replaces existing products with exactly **9** products):
   ```bash
   npm run seed
   ```
5. Start the server:
   ```bash
   npm start
   ```
   Open `http://localhost:3000` in your browser.

## Routes
- `GET /` — Reads all products from MongoDB with `Product.find()` and renders the home page (`views/index.ejs`), or `"No products available"` if empty.
- `GET /products/:id` — Loads the product by `stubId` (with `Product.findById()` fallback for MongoDB ObjectIds) and renders its detail page (`views/product.ejs`) or a styled 404 `"Product not found"` page.
- `GET /cart` — Loads all cart products in a single `$in` query, drops any deleted products with a flash notice, calculates subtotal/shipping/grand total on the server, and renders `views/cart.ejs`.
- `POST /cart/add/:id` — Accepts `stubId` (or ObjectId), validates stock and quantity limits (max `Q = 4` and stock), updates `req.session.cart`, sets a flash message, and redirects back (PRG).
- `POST /cart/update/:id` — Updates an item's cart quantity by `stubId` (or ObjectId) within limits (`Q = 4` and stock), or removes the item when quantity is `0` or less, then redirects to `/cart`.
- `POST /cart/remove/:id` — Removes the specified item by `stubId` (or ObjectId) from `req.session.cart` and redirects to `/cart`.
- `POST /cart/clear` — Empties `req.session.cart` and redirects to `/cart`.
- Catch-all `404` handler — Renders the styled `views/404.ejs` page for unknown routes.
- Global `500` error handler — Logs errors server-side and renders the generic styled `views/500.ejs` page without technical details.

## Files Changed / Added (inside `final/`)
- `.gitignore` — Added to ignore `node_modules/` and `.env`.
- `.env.example` — Added placeholder environment variable template (`PORT`, `MONGO_URI`, `SESSION_SECRET`).
- `package.json`, `package-lock.json` — Added dependencies (`express`, `ejs`, `mongoose`, `dotenv`, `express-session`, `connect-flash`) and `start`/`seed` scripts.
- `app.js` — Express server entry point, MongoDB connection, session/flash setup, middleware, routes, 404, and 500 error handlers.
- `config/constants.js` — Centralized roll-number constants (`P = 9`, `Q = 4`, `T = 6100`, `SHIPPING_FEE = 200`).
- `models/Product.js` — Mongoose schema/model for `Product` with unique `stubId`, validation, and timestamps.
- `seed.js` — Idempotent seed script that clears existing products and inserts exactly `9` FASTER products with readable `stubId` values.
- `routes/productRoutes.js` — Express Router for `GET /` and `GET /products/:id`.
- `routes/cartRoutes.js` — Express Router for `GET /cart`, `POST /cart/add/:id`, `POST /cart/update/:id`, `POST /cart/remove/:id`, and `POST /cart/clear`.
- `middleware/requestLogger.js` — Custom request logger printing method, URL, status code, and response time in ms after response finishes.
- `middleware/cartLocals.js` — Custom middleware exposing `res.locals.cartCount`, `res.locals.flash`, and `res.locals.maxQty` before routes.
- `views/partials/header.ejs` — Shared header partial with navigation, cart count badge, and flash message rendering.
- `views/partials/footer.ejs` — Shared footer partial matching the baseline FASTER layout.
- `views/index.ejs` — Converted from `index.html`; loops over DB products with Add to Cart forms.
- `views/product.ejs` — Converted from `product.html`; shows DB product details, stock status, and Add to Cart form with quantity input.
- `views/cart.ejs` — Shopping cart page with update/remove/clear forms, server-calculated totals, and free-shipping message.
- `views/404.ejs` — Styled 404 error page (used for both unknown URLs and product not found).
- `views/500.ejs` — Generic styled 500 error page without technical details.
- `public/css/header.css` — Extended existing header styles with `.cart-badge`.
- `public/css/pages.css` — Added styles for empty states, category/stock badges, flash messages, and error pages.
- `public/css/cart.css` — Added styles for cart items, action forms, order summary, and free-shipping notice.
- `public/css/*`, `public/images/*`, `public/style.css` — Moved from `final/` root into `final/public/` and served via `express.static`.
- `index.html`, `product.html` — Removed after converting to `views/index.ejs` and `views/product.ejs`.
- `README.md` — Renamed from `Readme.md` and documented personal numbers, setup, routes, files, and AI tools.

## AI Tools Used
- Antigravity (Gemini)
