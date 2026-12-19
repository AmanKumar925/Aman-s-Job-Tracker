import { HttpError } from '../utils/HttpError.js';

// Runs when no route matched. Always JSON, never Express's default HTML page.
export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

// The one place where every error becomes a JSON response.
// Must keep all four arguments so Express treats it as an error handler.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Errors we throw on purpose (validation, not found, ...)
  if (err instanceof HttpError) {
    return res.status(err.status).json({ success: false, message: err.message });
  }

  // Bad or expired login token
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError' || err.name === 'NotBeforeError') {
    return res.status(401).json({
      success: false,
      message: 'Your login has expired. Please log in again.'
    });
  }

  // express.json(): malformed JSON or body too large
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Request body must be valid JSON.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Request body is too large.' });
  }

  // Two people registering the same email at the same moment
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ success: false, message: 'This email is already registered.' });
  }

  // Anything else is a real bug or an outage: log it, hide the details.
  console.error(err);
  res.status(500).json({
    success: false,
    message: 'Something went wrong. Please try again.'
  });
}
