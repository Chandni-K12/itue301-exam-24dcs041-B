const { Router } = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');

const router = Router();

function publicUser({ id, name, email, phone, role }) {
  return { id, name, email, phone, role };
}

router.post('/register', async (request, response) => {
  const { name, email, password, phone } = request.body ?? {};
  if (typeof name !== 'string' || !name.trim()
    || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    || typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Enter a name, a valid email, and a password up to 72 bytes.');
  }
  if (phone !== undefined && (typeof phone !== 'string' || !/^\d{10}$/.test(phone))) {
    throw new HttpError(400, 'Enter a 10-digit phone number as text.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: passwordHash, phone, role: 'patient' });

  response.status(201).json({ success: true, data: publicUser(user) });
});

router.post('/login', async (request, response) => {
  const { email, password } = request.body ?? {};
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    throw new HttpError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  const validPassword = user && Buffer.byteLength(password) <= 72
    && await bcrypt.compare(password, user.password);
  if (!validPassword) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '1h' },
  );
  response.json({ success: true, data: { user: publicUser(user), token } });
});

module.exports = router;
