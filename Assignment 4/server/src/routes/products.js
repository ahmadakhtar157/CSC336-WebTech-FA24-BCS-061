import express from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const router = express.Router();

// GET /api/products — list all products from MongoDB (supports ?category= and ?q=)
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "All") {
      filter.category = String(req.query.category);
    }
    if (req.query.q) {
      const q = String(req.query.q).trim();
      if (q) {
        filter.$or = [
          { name: { $regex: q, $options: "i" } },
          { category: { $regex: q, $options: "i" } },
        ];
      }
    }

    const products = await Product.find(filter).sort({ slug: 1 });
    res.status(200).json(products);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id — single product by MongoDB _id or slug
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(id);

    const product = isObjectId
      ? await Product.findById(id)
      : await Product.findOne({ slug: id });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.status(200).json(product);
  } catch (err) {
    next(err);
  }
});

export default router;
