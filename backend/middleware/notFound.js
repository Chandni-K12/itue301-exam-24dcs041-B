module.exports = function notFound(_request, response) {
  response.status(404).json({ success: false, message: 'API route not found.' });
};
