// Express 4 does not catch rejected promises from async handlers.
// This wrapper forwards them to next() so the error middleware sees them.
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
