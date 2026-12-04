const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Match = require('../models/Match');
const requireService = require('../middleware/requireService');

const router = express.Router();

const RESULTS = ['win', 'loss', 'draw'];

// Checks one player of the request, returns true if it looks right
function isValidPlayer(p) {
  return (
    p &&
    typeof p.name === 'string' &&
    typeof p.percent === 'number' &&
    p.percent >= 0 &&
    p.percent <= 100 &&
    RESULTS.includes(p.result)
  );
}

// POST /api/matches
// Saves a finished match. Only the game server may call it (requireService).
router.post('/matches', requireService, async (req, res) => {
  const body = req.body || {};
  const players = body.players;

  if (
    !Array.isArray(players) ||
    players.length !== 2 ||
    !players.every(isValidPlayer)
  ) {
    return res.status(400).json({ error: 'Hibás meccsadatok.' });
  }
  if (body.reason !== 'time' && body.reason !== 'disconnect') {
    return res.status(400).json({ error: 'Hibás meccsadatok.' });
  }

  // a guest has no userId (unknown id is also count as guest
  const cleanPlayers = [];
  for (const p of players) {
    let userId = null;
    if (p.userId && mongoose.isValidObjectId(p.userId)) {
      const exists = await User.exists({ _id: p.userId });
      if (exists) userId = p.userId;
    }
    cleanPlayers.push({
      userId: userId,
      name: p.name.slice(0, 20),
      percent: p.percent,
      result: p.result,
    });
  }

  // a match between two guests is not saved
  if (cleanPlayers.every((p) => p.userId === null)) {
    return res
      .status(200)
      .json({ saved: false, message: 'Vendégek meccse, nincs mit menteni.' });
  }

  const match = await Match.create({
    players: cleanPlayers,
    reason: body.reason,
  });

  // increase the counters of the registered players
  for (const p of cleanPlayers) {
    if (p.userId === null) continue;
    const inc = { 'stats.gamesPlayed': 1, 'stats.percentSum': p.percent };
    if (p.result === 'win') inc['stats.wins'] = 1;
    if (p.result === 'loss') inc['stats.losses'] = 1;
    if (p.result === 'draw') inc['stats.draws'] = 1;
    await User.updateOne({ _id: p.userId }, { $inc: inc });
  }

  res.status(201).json({ saved: true, matchId: match._id });
});

module.exports = router;
