import express from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { createToken } from '../utils/token.js';
import { checkLogin } from '../middleware/auth.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { LIMITS, readText, readEmail, readPassword } from '../utils/validators.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const name = readText(req.body.name, 'Name', { required: true, min: 2, max: LIMITS.name });
  const email = readEmail(req.body.email);
  const password = readPassword(req.body.password);

  const [oldUsers] = await db.execute(
    'SELECT id FROM users WHERE email = ?',
    [email]
  );

  if (oldUsers.length > 0) {
    throw new HttpError(409, 'This email is already registered.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const [result] = await db.execute(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash]
  );

  const user = {
    id: result.insertId,
    name: name,
    email: email
  };

  const token = createToken(user.id);

  res.status(201).json({
    success: true,
    token: token,
    user: user
  });
}));

// POST /api/auth/login
router.post('/login', asyncHandler(async (req, res) => {
  const email = readText(req.body.email, 'Email', { required: true, max: LIMITS.email }).toLowerCase();
  const password = req.body.password;

  if (typeof password !== 'string' || password.length === 0) {
    throw new HttpError(400, 'Enter your email and password.');
  }

  const [users] = await db.execute(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );

  if (users.length === 0) {
    throw new HttpError(401, 'Incorrect email or password.');
  }

  const user = users[0];
  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    throw new HttpError(401, 'Incorrect email or password.');
  }

  const token = createToken(user.id);

  res.json({
    success: true,
    token: token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
}));

// GET /api/auth/me
router.get('/me', checkLogin, (req, res) => {
  res.json({ success: true, user: req.user });
});

export default router;
