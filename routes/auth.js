const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const requireAuth = require('../middleware/requireAuth');
const {
  JWT_SECRET,
  TOKEN_EXPIRES_IN,
  USERNAME_MIN,
  USERNAME_MAX,
  PASSWORD_MIN,
} = require('../config');

const router = express.Router();

// Creates a login token that contains the user's id and name
function createToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), username: user.username },
    JWT_SECRET,
    {
      expiresIn: TOKEN_EXPIRES_IN,
    },
  );
}

// Checks the username and password, returns an error message or null
function validate(username, password) {
  if (username.length < USERNAME_MIN || username.length > USERNAME_MAX) {
    return `A név ${USERNAME_MIN}–${USERNAME_MAX} karakter hosszú lehet.`;
  }
  // only letters (+ Hungarian), digits and underscore
  if (!/^[a-zA-Z0-9_áéíóöőúüűÁÉÍÓÖŐÚÜŰ]+$/.test(username)) {
    return 'A név csak betűket, számokat és _ jelet tartalmazhat.';
  }
  if (password.length < PASSWORD_MIN) {
    return `A jelszó legalább ${PASSWORD_MIN} karakter legyen.`;
  }
  return null;
}

// POST /api/register
router.post('/register', async (req, res) => {
  const username = String((req.body && req.body.username) || '').trim();
  const password = String((req.body && req.body.password) || '');

  const error = validate(username, password);
  if (error) {
    return res.status(400).json({ error: error });
  }

  // case insensitive name
  const existing = await User.findOne({ username: username }).collation({
    locale: 'hu',
    strength: 2,
  });
  if (existing) {
    return res.status(409).json({ error: 'Ez a név már foglalt.' });
  }

  // hash password
  const passwordHash = await bcrypt.hash(password, 10);

  let user;
  try {
    user = await User.create({
      username: username,
      passwordHash: passwordHash,
    });
  } catch (err) {
    // 11000 = duplicate key error
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Ez a név már foglalt.' });
    }
    throw err;
  }

  res.status(201).json({
    token: createToken(user),
    user: { id: user._id, username: user.username },
  });
});

// POST /api/login
router.post('/login', async (req, res) => {
  const username = String((req.body && req.body.username) || '').trim();
  const password = String((req.body && req.body.password) || '');

  const user = await User.findOne({ username: username }).collation({
    locale: 'hu',
    strength: 2,
  });

  // compare the typed password with the stored hash
  const passwordOk = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;

  // same message for 'wrong name' and 'wrong password'
  if (!passwordOk) {
    return res.status(401).json({ error: 'Hibás név vagy jelszó.' });
  }

  res.json({
    token: createToken(user),
    user: { id: user._id, username: user.username },
  });
});

// GET /api/me
// Only works with a valid token (requireAuth checks it first)
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'A felhasználó nem található.' });
  }
  res.json({
    id: user._id,
    username: user.username,
    createdAt: user.createdAt,
  });
});

module.exports = router;
