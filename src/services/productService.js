const redis = require('../config/redis');
const productRepository = require('../repositories/productRepository');

const PRODUCT_TTL_SECONDS = 30;

async function createProduct(data) {
  return productRepository.createProduct(data);
}

async function listProducts() {
  return productRepository.listProducts();
}

async function getProductById(id) {
  const cacheKey = `product:${id}`;
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const product = await productRepository.findProductById(id);
  if (product) {
    await redis.set(cacheKey, JSON.stringify(product), 'EX', PRODUCT_TTL_SECONDS);
  }
  return product;
}

async function invalidateProductCache(id) {
  await redis.del(`product:${id}`);
}

module.exports = {
  createProduct,
  listProducts,
  getProductById,
  invalidateProductCache,
};