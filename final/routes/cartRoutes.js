const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const {
  MAX_QTY_PER_ITEM,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE
} = require('../config/constants');

const router = express.Router();

// Find a product by stubId first, falling back to MongoDB ObjectId
async function findProductByParam(id) {
  let product = await Product.findOne({ stubId: String(id).toLowerCase() });
  if (!product && mongoose.Types.ObjectId.isValid(id)) {
    product = await Product.findById(id);
  }
  return product;
}

// Match a cart entry by stubId or MongoDB productId
function matchesCartEntry(entry, id) {
  const normalized = String(id).toLowerCase();
  return (
    (entry.stubId && entry.stubId.toLowerCase() === normalized) ||
    entry.productId === id
  );
}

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

    // Drop any cart entries whose products were deleted from MongoDB
    const validCart = cart.filter((entry) => productMap.has(entry.productId));
    const removedCount = cart.length - validCart.length;

    if (removedCount > 0) {
      req.session.cart = validCart;
      const msg =
        removedCount === 1
          ? '1 item was removed from your cart because it is no longer available.'
          : `${removedCount} items were removed from your cart because they are no longer available.`;
      if (res.locals.flash && Array.isArray(res.locals.flash.error)) {
        res.locals.flash.error.push(msg);
      }
      if (typeof res.locals.cartCount !== 'undefined') {
        res.locals.cartCount = validCart.reduce((sum, entry) => sum + entry.qty, 0);
      }
    }

    const items = validCart.map((entry) => {
      const product = productMap.get(entry.productId);
      const lineTotal = product.price * entry.qty;
      return {
        productId: String(product._id),
        stubId: product.stubId,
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

// POST /cart/add/:id - Add product to session cart (uses stubId, supports ObjectId fallback)
router.post('/add/:id', async (req, res, next) => {
  try {
    const product = await findProductByParam(req.params.id);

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
      existingItem.stubId = product.stubId;
    } else {
      req.session.cart.push({
        productId: String(product._id),
        stubId: product.stubId,
        qty: qtyToAdd
      });
    }

    req.flash('success', `${product.name} added to cart`);
    return redirectBack(req, res);
  } catch (err) {
    next(err);
  }
});

// POST /cart/update/:id - Update item quantity in session cart
router.post('/update/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const cart = Array.isArray(req.session.cart) ? req.session.cart : [];
    const existingItem = cart.find((item) => matchesCartEntry(item, id));

    if (!existingItem) {
      req.flash('error', 'Item is not in your cart.');
      return res.redirect('/cart');
    }

    const newQty = parseInt(req.body.qty, 10);
    if (Number.isNaN(newQty)) {
      req.flash('error', 'Please enter a valid quantity.');
      return res.redirect('/cart');
    }

    // Quantity of 0 or less removes the item
    if (newQty <= 0) {
      req.session.cart = cart.filter((item) => !matchesCartEntry(item, id));
      req.flash('success', 'Item removed from cart.');
      return res.redirect('/cart');
    }

    const product = await findProductByParam(id);
    if (!product) {
      req.session.cart = cart.filter((item) => !matchesCartEntry(item, id));
      req.flash('error', 'Item was removed because it is no longer available.');
      return res.redirect('/cart');
    }

    if (product.stock <= 0) {
      req.session.cart = cart.filter((item) => !matchesCartEntry(item, id));
      req.flash('error', `${product.name} is out of stock and was removed from your cart.`);
      return res.redirect('/cart');
    }

    if (newQty > product.stock && product.stock < MAX_QTY_PER_ITEM) {
      req.flash(
        'error',
        `Cannot update ${product.name} to ${newQty}. Only ${product.stock} left in stock.`
      );
      return res.redirect('/cart');
    }

    if (newQty > MAX_QTY_PER_ITEM) {
      req.flash(
        'error',
        `Cannot update ${product.name} to ${newQty}. Maximum limit is ${MAX_QTY_PER_ITEM} per product in cart.`
      );
      return res.redirect('/cart');
    }

    if (newQty > product.stock) {
      req.flash(
        'error',
        `Cannot update ${product.name} to ${newQty}. Only ${product.stock} left in stock.`
      );
      return res.redirect('/cart');
    }

    existingItem.qty = newQty;
    existingItem.stubId = product.stubId;
    req.flash('success', `${product.name} quantity updated to ${newQty}.`);
    return res.redirect('/cart');
  } catch (err) {
    next(err);
  }
});

// POST /cart/remove/:id - Remove item from session cart
router.post('/remove/:id', (req, res) => {
  const { id } = req.params;
  const cart = Array.isArray(req.session.cart) ? req.session.cart : [];
  req.session.cart = cart.filter((item) => !matchesCartEntry(item, id));
  req.flash('success', 'Item removed from cart.');
  return res.redirect('/cart');
});

// POST /cart/clear - Empty the entire session cart
router.post('/clear', (req, res) => {
  req.session.cart = [];
  req.flash('success', 'Cart cleared.');
  return res.redirect('/cart');
});

module.exports = router;
