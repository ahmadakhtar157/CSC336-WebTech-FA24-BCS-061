const { MAX_QTY_PER_ITEM } = require('../config/constants');

// Exposes cart count badge, flash messages, and config to all EJS views
function cartLocals(req, res, next) {
  const cart = Array.isArray(req.session && req.session.cart) ? req.session.cart : [];

  res.locals.cartCount = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  res.locals.flash = {
    success: req.flash('success'),
    error: req.flash('error')
  };
  res.locals.maxQty = MAX_QTY_PER_ITEM;

  next();
}

module.exports = cartLocals;
