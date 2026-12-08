const { performance } = require('node:perf_hooks');

module.exports = function requestLogger(request, response, next) {
  const { method, path } = request;
  const started = performance.now();

  response.on('finish', () => {
    const elapsed = (performance.now() - started).toFixed(2);
    console.log(`[${method}] [${path}] [${response.statusCode}] [${elapsed} ms]`);
  });

  next();
};
