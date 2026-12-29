const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const {
  MAX_QTY_PER_ITEM,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE
} = require('../config/constants');

const router = express.Router();

// GET /cart - Display shopping cart with products loaded in one $in query
router.get('/', async (req, res, next) => {
  try {
    const cart = Array.isArray(req.session.cart) ? req.session.cart : [];

    if (cart.length === 0) {
      return res.render('cart', {
        items: [],
        subtotal: 0,
        shipping: 0,
        grandTotal: 0,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        amountForFreeShipping: FREE_SHIPPING_THRESHOLD
      });
    }

    const validIds = cart
      .map((item) => item.productId)
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    const products = await Product.find({ _id: { $in: validIds } });
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    const items = cart
      .filter((entry) => productMap.has(entry.productId))
      .map((entry) => {
        const product = productMap.get(entry.productId);
        const lineTotal = product.price * entry.qty;
        return {
          productId: String(product._id),
          name: product.name,
          image: product.image || '/images/1.jpg',
          price: product.price,
          stock: product.stock,
          qty: entry.qty,
          lineTotal
        };
      });

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const grandTotal = subtotal + shipping;
    const amountForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

    res.render('cart', {
      items,
      subtotal,
      shipping,
      grandTotal,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountForFreeShipping
    });
  } catch (err) {
    next(err);
  }
});

// Safe redirect back to the referring page on the same host
function redirectBack(req, res) {
  const referrer = req.get('Referrer');
  if (referrer) {
    try {
      const parsed = new URL(referrer, `http://${req.headers.host}`);
      if (parsed.host === req.headers.host) {
        return res.redirect(parsed.pathname + parsed.search);
      }
    } catch (_) {
      // Fallback to home page
    }
  }
  return res.redirect('/');
}

// POST /cart/add/:id - Add product to session cart
router.post('/add/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('error', 'Product not found.');
      return redirectBack(req, res);
    }

    const product = await Product.findById(id);
    if (!product) {
      req.flash('error', 'Product not found.');
      return redirectBack(req, res);
    }

    if (product.stock <= 0) {
      req.flash('error', `${product.name} is currently out of stock.`);
      return redirectBack(req, res);
    }

    const requestedQty = parseInt(req.body.qty, 10);
    const qtyToAdd = req.body.qty === undefined ? 1 : requestedQty;

    if (!Number.isInteger(qtyToAdd) || qtyToAdd < 1) {
      req.flash('error', 'Please enter a valid quantity of at least 1.');
      return redirectBack(req, res);
    }

    if (!Array.isArray(req.session.cart)) {
      req.session.cart = [];
    }

    const existingItem = req.session.cart.find(
      (item) => item.productId === String(product._id)
    );
    const currentQty = existingItem ? existingItem.qty : 0;
    const newQty = currentQty + qtyToAdd;

    if (newQty > product.stock && product.stock < MAX_QTY_PER_ITEM) {
      req.flash(
        'error',
        `Cannot add ${qtyToAdd} more of ${product.name}. Only ${product.stock} left in stock.`
      );
      return redirectBack(req, res);
    }

    if (newQty > MAX_QTY_PER_ITEM) {
      req.flash(
        'error',
        `Cannot add ${qtyToAdd} more of ${product.name}. Maximum limit is ${MAX_QTY_PER_ITEM} per product in cart.`
      );
      return redirectBack(req, res);
    }

    if (newQty > product.stock) {
      req.flash(
        'error',
        `Cannot add ${qtyToAdd} more of ${product.name}. Only ${product.stock} left in stock.`
      );
      return redirectBack(req, res);
    }

    if (existingItem) {
      existingItem.qty = newQty;
    } else {
      req.session.cart.push({ productId: String(product._id), qty: qtyToAdd });
    }

    req.flash('success', `${product.name} added to cart`);
    return redirectBack(req, res);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
