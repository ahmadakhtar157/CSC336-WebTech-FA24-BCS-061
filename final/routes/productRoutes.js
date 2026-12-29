const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// GET / - Home page showing all products from MongoDB
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find();
    res.render('index', { products });
  } catch (err) {
    next(err);
  }
});

// GET /products/:id - Product detail page (supports stubId and ObjectId fallback)
router.get('/products/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    let product = await Product.findOne({ stubId: id.toLowerCase() });

    if (!product && mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    }

    if (!product) {
      return res.status(404).render('404', {
        heading: 'Product not found',
        message: 'We could not find a product matching that ID.'
      });
    }

    res.render('product', { product });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
