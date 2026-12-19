const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { createProduct, listProducts, getProductById } = require('../services/productService');

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const product = await createProduct(req.body);
    return res.status(201).json(product);
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const products = await listProducts();
    return res.json(products);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    return res.json(product);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;