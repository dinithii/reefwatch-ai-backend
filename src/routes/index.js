const authRouter   = require('./auth');
const growthRouter = require('./growth');
const optionalAuth = require('../middleware/optionalAuth');

module.exports = function mountRoutes(app) {
  // Public — no JWT required
  app.use('/api/auth', authRouter);

  // Optional auth — works with or without JWT; X-Location-ID defaults to 1
  app.use('/api/growth', optionalAuth, growthRouter);
};
