# Assignment 4 — Full-Stack E-commerce (REST API, MongoDB & Authentication)

**Name:** Ahmad Akhtar  
**Roll No.:** FA24-BCS-061  
**Reference Site:** Same reference site as Assignment 2 — FASTER (https://pk.hellofaster.com/)

## Architecture
- **`server/`** — Node.js + Express 5 + MongoDB (Mongoose) REST API with `bcryptjs` password hashing, JWT authentication, custom request logger middleware, and centralized error handling.
- **`frontend/`** — Updated FASTER storefront calling the real REST API via `fetch()`, plus `login.html`, `register.html`, auth-aware navbar, protected checkout, and order history.

## REST API Endpoints
| Method | Route | Auth | Status Codes | Description |
|--------|-------|------|--------------|-------------|
| `GET` | `/api/health` | Public | `200` | API health check |
| `GET` | `/api/products` | Public | `200` | List all products from MongoDB (supports `?category=&q=`) |
| `GET` | `/api/products/:id` | Public | `200`, `404` | Single product by `_id` or `slug` |
| `POST` | `/api/auth/register` | Public | `201`, `400`, `409` | Register user with bcrypt-hashed password |
| `POST` | `/api/auth/login` | Public | `200`, `400`, `401` | Login and issue JWT token + HttpOnly cookie |
| `POST` | `/api/auth/logout` | Public | `200` | Clear auth cookie |
| `GET` | `/api/auth/me` | Protected | `200`, `401` | Return authenticated user profile |
| `POST` | `/api/orders` | Protected | `201`, `400`, `401`, `404` | Create order tied to logged-in user (server computes totals from DB) |
| `GET` | `/api/orders/my` | Protected | `200`, `401` | List authenticated user's orders |

## Custom Middleware
- `server/src/middleware/logger.js` — Logs HTTP method, URL, status code, and response duration for every request.
- `server/src/middleware/auth.js` — Verifies JWT from `Authorization: Bearer <token>` or `token` cookie and attaches `req.user`.

## Database Expected
MongoDB (local `mongodb://127.0.0.1:27017/faster_store` or MongoDB Atlas cluster URI).

## How to Run
```bash
cd "Assignment 4/server"
npm install
cp .env.example .env   # then set MONGO_URI and JWT_SECRET
npm run seed           # inserts the 8 FASTER products idempotently
npm start              # starts API + serves frontend at http://localhost:5000
```

## Deliverables
- `server/` (backend API, Mongoose models, middleware, seed script, `.env.example`)
- `frontend/` (`index.html`, `product.html`, `cart.html`, `login.html`, `register.html`, `css/`, `js/`, `images/`)
- `Assignment4_Ahmad_Akhtar_FA24-BCS-061.pdf`
