const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token expired.' : 'Invalid token.';
    return res.status(401).json({ error: msg });
  }

  const rawLocId = req.headers['x-location-id'];
  if (!rawLocId) {
    return res.status(403).json({ error: 'Missing X-Location-ID header.' });
  }

  const locationId = parseInt(rawLocId, 10);
  if (isNaN(locationId)) {
    return res.status(403).json({ error: 'X-Location-ID must be an integer.' });
  }

  if (!Array.isArray(payload.locationIds) || !payload.locationIds.includes(locationId)) {
    return res.status(403).json({ error: 'Access denied for this location.' });
  }

  req.user       = { userId: payload.userId, name: payload.name, email: payload.email, nic: payload.nic, locationIds: payload.locationIds };
  req.locationId = locationId;

  next();
}

function jwtOnly(req, res, next) {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token expired.' : 'Invalid token.';
    return res.status(401).json({ error: msg });
  }
}

module.exports = authMiddleware;
module.exports.jwtOnly = jwtOnly;
