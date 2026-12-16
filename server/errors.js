// Every error response has the same shape: { error, message }.
// Throw an ApiError anywhere in a route and index.js turns it into a response.
class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const invalid = (message) => new ApiError(400, 'invalid_request', message);
const forbidden = (message) => new ApiError(403, 'forbidden', message);
const unauthorized = () => new ApiError(401, 'unauthorized', 'Invalid or expired token.');

module.exports = { ApiError, invalid, forbidden, unauthorized };
