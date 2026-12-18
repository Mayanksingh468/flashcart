const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function registerUser({ email, password }) {
  const normalized = email?.toLowerCase().trim();
  if (!normalized || !password || password.length < 6) {
    const err = new Error('Email and 6+ char password required');
    err.status = 400;
    throw err;
  }
  const exists = await User.findOne({ email: normalized });
  if (exists) {
    const err = new Error('Email already registered');
    err.status = 409;
    throw err;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email: normalized, passwordHash });
  return { id: user._id, email: user.email };
}

async function loginUser({ email, password }) {
  const normalized = email?.toLowerCase().trim();
  const user = await User.findOne({ email: normalized });
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }
  const token = jwt.sign(
    { sub: user._id.toString(), email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '2h' }
  );
  return { token };
}

module.exports = { registerUser, loginUser };