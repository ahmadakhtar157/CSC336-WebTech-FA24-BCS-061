import express from "express";
import { products } from "../data/products.js";

const router = express.Router();

// GET /api/products — returns the array of products with HTTP 200
router.get("/", (req, res) => {
  res.status(200).json(products);
});

export default router;
