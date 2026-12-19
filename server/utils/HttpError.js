// An error that carries the HTTP status the client should receive.
// Throw it anywhere in a route; the central error handler turns it into JSON.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}
