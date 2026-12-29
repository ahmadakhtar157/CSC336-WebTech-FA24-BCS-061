# Lab 4 — Your First API Endpoint

**Name:** Ahmad Akhtar  
**Roll No.:** FA24-BCS-061

## What I Built
- **Backend (`backend/index.js` + `backend/routes/products.route.js` + `backend/data/products.js`):** Express server exposing `GET /api/products`, returning a JSON array of 8 FASTER products with HTTP `200 OK` status (plus `GET /api/health` and the existing `/api/auth` routes).
- **Bug Fix:** Fixed route ordering in `backend/index.js` where `app.use("/", ...)` previously intercepted API routes. Also added CORS headers and graceful DB connection handling so `GET /api/products` runs immediately even when MongoDB is not connected.
- **Frontend (`frontend/index.html`):** Plain HTML/CSS/JS page that calls `fetch("/api/products")` and renders all products dynamically with loading, error, and reload support.

## How to Run
```bash
cd "Lab 4"
npm install
npm start
```

- Frontend client: `http://localhost:5000/`
- Raw JSON API: `http://localhost:5000/api/products`

## Deliverables
- `backend/`, `frontend/index.html`, `package.json`
- `Lab4_Ahmad_Akhtar_FA24-BCS-061.pdf`
