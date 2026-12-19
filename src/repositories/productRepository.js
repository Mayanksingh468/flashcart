const Product = require('../models/Product');

async function createProduct(data) {
  return Product.create(data);
}

async function listProducts() {
  return Product.find().lean();
}

async function getProductById(id) {
  return Product.findById(id).lean();
}

module.exports = {
  createProduct,
  listProducts,
  getProductById,
};