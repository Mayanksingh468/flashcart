// src/server.js
require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

const port = process.env.PORT || 4000;

connectDB(process.env.MONGO_URI)
  .then(() => app.listen(port, () => console.log(`FlashCart API running on :${port}`)))
  .catch((err) => {
    console.error('Startup failed:', err);
    process.exit(1);
  });