import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import { connectDB } from "./db/connectDB.js";
import authRoutes from "./routes/auth.route.js";
import productRoutes from "./routes/products.route.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Basic CORS headers so frontend/index.html can fetch even if opened directly
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Silence browser favicon 404 in console
app.get("/favicon.ico", (req, res) => res.sendStatus(204));

// Serve static HTML client
app.use(express.static(path.join(__dirname, "../frontend")));

// API Routers
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "FASTER API is running" });
});

app.listen(PORT, async () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  if (process.env.MONGO_URI) {
    try {
      await connectDB();
    } catch (err) {
      console.warn("MongoDB unavailable; /api/products remains active:", err.message);
    }
  }
});