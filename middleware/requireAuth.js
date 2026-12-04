const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');

// The client sends Authorization: Bearer <token>
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Nincs bejelentkezve.' });
  }

  try {
    // checks the signature and the expiry date, then gives back the stored data
    const data = jwt.verify(token, JWT_SECRET);
    req.user = { id: data.userId, username: data.username };
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ error: 'Érvénytelen vagy lejárt bejelentkezés.' });
  }
}

module.exports = requireAuth;
