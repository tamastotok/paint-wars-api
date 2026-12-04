const { SERVICE_KEY } = require('../config');

// The game server sends the shared key in a header:  X-Service-Key: <key>
// Players do not know this key, so they can not save fake match results.
function requireService(req, res, next) {
  if (req.headers['x-service-key'] !== SERVICE_KEY) {
    return res
      .status(403)
      .json({ error: 'Ezt a végpontot csak a játékszerver hívhatja.' });
  }
  next();
}

module.exports = requireService;
