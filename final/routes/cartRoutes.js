const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { MAX_QTY_PER_ITEM } = require('../config/constants');

const router = express.Router();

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
