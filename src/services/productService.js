const productRepo = require('../repositories/productRepository');

async function createProduct(data) {
  const { name, sku, price, stock } = data || {};
  if (!name || !sku || price == null || stock == null) {
    const err = new Error('name, sku, price, and stock are required');
    err.status = 400;
    throw err;
  }
  return productRepo.createProduct({ name, sku, price, stock });
}

async function listProducts() {
  return productRepo.findAllProducts();
}

async function getProductById(id) {
  return productRepo.findProductById(id);
}

module.exports = {
  createProduct,
  listProducts,
  getProductById,
};