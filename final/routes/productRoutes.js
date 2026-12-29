const express = require('express');
const router = express.Router();

// GET / - Home page
router.get('/', (req, res) => {
  res.render('index');
});

// GET /products/:id - Product detail page
router.get('/products/:id', (req, res) => {
  res.render('product');
});

module.exports = router;
