const HttpError = require('../utils/HttpError');

module.exports = function errorHandler(error, _request, response, next) {
  if (response.headersSent) return next(error);

  if (error instanceof HttpError) {
    return response.status(error.status).json({ success: false, message: error.message });
  }
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ success: false, message: 'Request body must be valid JSON.' });
  }
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ success: false, message: 'Request body is too large.' });
  }
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((issue) => issue.message);
    return response.status(400).json({ success: false, message: 'Validation failed.', errors });
  }
  if (error.code === 11000) {
    const message = error.keyPattern?.email
      ? 'An account with that email already exists.'
      : 'This record conflicts with an existing record.';
    return response.status(409).json({ success: false, message });
  }
  if (error.name === 'CastError') {
    return response.status(400).json({ success: false, message: 'Invalid record identifier.' });
  }

  console.error('[API]', error);
  return response.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
};
