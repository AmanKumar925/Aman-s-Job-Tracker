import jwt from 'jsonwebtoken';

// Create the login token that the client stores and sends back on every request.
export function createToken(userId) {
  return jwt.sign(
    { userId: userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}
