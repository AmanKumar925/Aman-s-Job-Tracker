import jwt from 'jsonwebtoken';
import db from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Protects a route: reads "Authorization: Bearer <token>", verifies it,
// loads the user and puts it on req.user.
// A bad token throws a JWT error (-> 401 in errorHandler).
// A database failure is NOT hidden as a 401 any more; it becomes a 500.
export const checkLogin = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Please log in first.');
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });

  const [users] = await db.execute(
    'SELECT id, name, email FROM users WHERE id = ?',
    [decoded.userId]
  );

  if (users.length === 0) {
    throw new HttpError(401, 'User account not found.');
  }

  req.user = users[0];
  next();
});
