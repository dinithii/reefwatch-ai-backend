const jwt = require('jsonwebtoken');

module.exports = function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const locId = parseInt(req.headers['x-location-id'], 10);
    req.locationId = isNaN(locId) ? 1 : locId;
    req.user = null;
    return next();
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const locId   = parseInt(req.headers['x-location-id'], 10);
    if (isNaN(locId)) {
      req.locationId = 1;
      req.user = null;
      return next();
    }
    if (!payload.locationIds || !payload.locationIds.includes(locId)) {
      req.locationId = locId;
      req.user = null;
      return next();
    }
    req.user       = payload;
    req.locationId = locId;
    next();
  } catch {
    const locId    = parseInt(req.headers['x-location-id'], 10);
    req.locationId = isNaN(locId) ? 1 : locId;
    req.user       = null;
    return next();
  }
};
