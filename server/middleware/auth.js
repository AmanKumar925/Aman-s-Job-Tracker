import jwt from 'jsonwebtoken';
import db from '../db.js';

// Protects a route: reads "Authorization: Bearer <token>", verifies it,
// loads the user and puts it on req.user.
export async function checkLogin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: 'Please log in first.' });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Please log in first.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const [users] = await db.execute(
      'SELECT id, name, email FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'User account not found.' });
    }

    req.user = users[0];
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Your login has expired. Please log in again.'
    });
  }
}
