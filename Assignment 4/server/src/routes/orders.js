import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const FREE_SHIPPING_THRESHOLD = 5000;
const SHIPPING_FEE = 250;
const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_RE = /^(?:\+92|0)3[0-9]{2}[-\s]?[0-9]{7}$/;

// POST /api/orders — protected route; computes authoritative totals from DB products
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    const shipping = req.body.shipping || {};

    if (rawItems.length === 0) {
      return res.status(400).json({ success: false, message: "Cart cannot be empty." });
    }

    const name = String(shipping.name || "").trim();
    const email = String(shipping.email || "").trim();
    const phone = String(shipping.phone || "").trim();
    const address = String(shipping.address || "").trim();

    if (name.length < 3 || !EMAIL_RE.test(email) || !PHONE_RE.test(phone) || address.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid shipping name, email, phone, and address.",
      });
    }

    const verifiedItems = [];
    for (const item of rawItems) {
      const qty = parseInt(item.qty, 10);
      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ success: false, message: "Invalid item quantity." });
      }

      const idOrSlug = String(item.productId || item.id || "");
      const product = mongoose.Types.ObjectId.isValid(idOrSlug)
        ? await Product.findById(idOrSlug)
        : await Product.findOne({ slug: idOrSlug });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${idOrSlug}`,
        });
      }

      verifiedItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        qty,
      });
    }

    const subtotal = verifiedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = subtotal + shippingFee;
    const orderNumber = `FST-${Date.now().toString().slice(-6)}`;

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      items: verifiedItems,
      shipping: { name, email, phone, address },
      subtotal,
      shippingFee,
      total,
      status: "confirmed",
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my — protected route returning logged-in user's order history
router.get("/my", requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (err) {
    next(err);
  }
});

export default router;
