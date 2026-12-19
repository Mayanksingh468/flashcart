const Product = require('../models/Product');

async function createProduct(data) {
  return Product.create(data);
}

async function findAllProducts() {
  return Product.find().lean();
}

async function findProductById(id) {
  return Product.findById(id).lean();
}

// Atomic decrement: succeeds ONLY if stock >= quantity in one indivisible DB step
async function decrementStockAtomic(productId, quantity) {
  return Product.findOneAndUpdate(
    { _id: productId, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
    { returnDocument: 'after' }
  );
}

// Used later to compensate if payment permanently fails
async function incrementStock(productId, quantity) {
  return Product.findByIdAndUpdate(
    productId,
    { $inc: { stock: quantity } },
    { returnDocument: 'after' }
  );
}

module.exports = {
  createProduct,
  findAllProducts,
  findProductById,
  decrementStockAtomic,
  incrementStock,
};