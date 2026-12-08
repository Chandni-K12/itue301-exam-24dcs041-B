const HttpError = require('../utils/HttpError');

module.exports = function authorize(...roles) {
  return function checkRole(request, _response, next) {
    if (!roles.includes(request.user.role)) {
      return next(new HttpError(403, 'Your role cannot perform this action.'));
    }

    return next();
  };
};
