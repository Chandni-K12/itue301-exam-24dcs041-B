const jwt = require('jsonwebtoken');
const { isObjectIdOrHexString } = require('mongoose');
const HttpError = require('../utils/HttpError');

module.exports = function authGuard(request, _response, next) {
  const authorization = request.get('Authorization') ?? '';
  const [, token] = /^Bearer\s+(\S+)$/i.exec(authorization) ?? [];
  if (!token) return next(new HttpError(401, 'A Bearer token is required.'));

  try {
    const { id, role, exp } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!isObjectIdOrHexString(id) || !['patient', 'doctor', 'admin'].includes(role) || !Number.isFinite(exp)) {
      return next(new HttpError(401, 'Your session is invalid or has expired.'));
    }
    request.user = { id, role };
    return next();
  } catch {
    return next(new HttpError(401, 'Your session is invalid or has expired.'));
  }
};
